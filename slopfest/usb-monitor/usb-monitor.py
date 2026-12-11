"""
USB Monitor 2.1 - Windows 11
Uses raw Windows WMI COM through pywin32 (no third-party `wmi` wrapper),
and WMI inventory queries (no PowerShell / Get-PnpDevice dependency).

Install:
    py -m pip install pywin32

Run:
    py usb_monitor.py

Notes:
- WMI PnP creation/deletion events identify the affected PnP instance.
- Some physical devices expose multiple PnP interfaces, so one unplug can
  legitimately produce multiple rows.
- WMI's Win32_USBControllerDevice association provides controller-to-device
  relationships. Windows may not expose every downstream hub-port relation
  through this interface.
"""

import csv
import os
import queue
import re
import subprocess
import threading
import tkinter as tk
from tkinter import ttk, messagebox
from datetime import datetime
from collections import defaultdict

try:
    import pythoncom
    import win32com.client
except ImportError:
    raise SystemExit(
        "Missing pywin32. Install it with:\n"
        "py -m pip install pywin32"
    )

APP_DIR = os.path.dirname(os.path.abspath(__file__))
LOG_FILE = os.path.join(APP_DIR, "usb_events.csv")
event_queue = queue.Queue()
stop_event = threading.Event()


def timestamp():
    return datetime.now().astimezone().isoformat(timespec="milliseconds")


def com_value(obj, property_name, default=""):
    """Read a WMI object's property through SWbemPropertySet.Item()."""
    try:
        value = obj.Properties_.Item(property_name).Value
        return default if value is None else str(value)
    except Exception:
        return default


def extract_vid_pid(instance_id):
    text = (instance_id or "").upper()
    tokens = text.replace("\\", "&").split("&")
    vid = next((x for x in tokens if x.startswith("VID_")), "")
    pid = next((x for x in tokens if x.startswith("PID_")), "")
    return " ".join(x for x in (vid, pid) if x)


def relevant(instance_id):
    value = (instance_id or "").upper()
    return value.startswith(("USB\\", "USBSTOR\\", "HID\\", "USBPRINT\\"))


def watcher_worker(event_kind):
    """Subscribe to intrinsic WMI PnP events and read TargetInstance via COM."""
    pythoncom.CoInitialize()
    try:
        locator = win32com.client.Dispatch("WbemScripting.SWbemLocator")
        services = locator.ConnectServer(".", "root\\cimv2")
        query = (
            'SELECT * FROM __InstanceCreationEvent WITHIN 1 '
            'WHERE TargetInstance ISA "Win32_PnPEntity"'
            if event_kind == "Creation"
            else
            'SELECT * FROM __InstanceDeletionEvent WITHIN 1 '
            'WHERE TargetInstance ISA "Win32_PnPEntity"'
        )
        watcher = services.ExecNotificationQuery(query)

        while not stop_event.is_set():
            try:
                # NextEvent timeout is milliseconds. Timeout allows clean shutdown.
                event = watcher.NextEvent(1500)
                target = event.Properties_.Item("TargetInstance").Value

                instance_id = com_value(target, "PNPDeviceID")
                if not relevant(instance_id):
                    continue

                name = (
                    com_value(target, "Name")
                    or com_value(target, "Caption")
                    or "Unknown PnP device"
                )
                event_queue.put({
                    "time": timestamp(),
                    "event": "CONNECTED" if event_kind == "Creation" else "DISCONNECTED",
                    "name": name,
                    "manufacturer": com_value(target, "Manufacturer"),
                    "instance_id": instance_id,
                    "vid_pid": extract_vid_pid(instance_id),
                    "class_guid": com_value(target, "ClassGuid"),
                    "status": com_value(target, "Status"),
                    "details": ""
                })

            except Exception as exc:
                # WMI timeout is expected. Other errors are surfaced but don't
                # terminate the other watcher.
                message = str(exc)
                if "timed out" not in message.lower() and "0x80043001" not in message.lower():
                    event_queue.put({
                        "time": timestamp(), "event": "MONITOR WARNING",
                        "name": "", "manufacturer": "", "instance_id": "",
                        "vid_pid": "", "class_guid": "", "status": "",
                        "details": f"{event_kind} watcher: {message}"
                    })
                    if stop_event.wait(2):
                        break
    except Exception as exc:
        event_queue.put({
            "time": timestamp(), "event": "MONITOR ERROR",
            "name": "", "manufacturer": "", "instance_id": "",
            "vid_pid": "", "class_guid": "", "status": "",
            "details": f"Could not start {event_kind} watcher: {exc}"
        })
    finally:
        pythoncom.CoUninitialize()


def wmi_inventory():
    """Return PnP entities and controller association edges using WMI COM."""
    pythoncom.CoInitialize()
    try:
        locator = win32com.client.Dispatch("WbemScripting.SWbemLocator")
        services = locator.ConnectServer(".", "root\\cimv2")

        entities = {}
        query = (
            "SELECT Name, Manufacturer, PNPDeviceID, PNPClass, Status "
            "FROM Win32_PnPEntity"
        )
        for obj in services.ExecQuery(query):
            instance_id = com_value(obj, "PNPDeviceID")
            if not instance_id:
                continue
            if relevant(instance_id) or "USB" in com_value(obj, "PNPClass").upper():
                entities[instance_id] = {
                    "id": instance_id,
                    "name": com_value(obj, "Name") or instance_id,
                    "manufacturer": com_value(obj, "Manufacturer"),
                    "class": com_value(obj, "PNPClass"),
                    "status": com_value(obj, "Status"),
                    "parent": ""
                }

        # Win32_USBControllerDevice exposes the USB controller's connected
        # devices. It is not guaranteed to expose every downstream hub port.
        edges = []
        assoc_query = "SELECT Antecedent, Dependent FROM Win32_USBControllerDevice"
        for assoc in services.ExecQuery(assoc_query):
            antecedent = com_value(assoc, "Antecedent")
            dependent = com_value(assoc, "Dependent")
            controller_id = extract_object_path_device_id(antecedent)
            child_id = extract_object_path_device_id(dependent)
            if child_id in entities:
                edges.append((controller_id or "USB controller", child_id))

        return entities, edges
    finally:
        pythoncom.CoUninitialize()


def extract_object_path_device_id(path):
    """Extract DeviceID from a WMI object path, handling escaped backslashes."""
    if not path:
        return ""
    match = re.search(r'DeviceID="(.*)"', path, re.IGNORECASE)
    if not match:
        return ""
    value = match.group(1)
    return value.replace("\\\\", "\\")


class USBMonitor:
    def __init__(self, root):
        self.root = root
        self.root.title("Windows 11 USB Event Monitor 2.1")
        self.root.geometry("1380x820")
        self.disconnect_counts = defaultdict(int)
        self.build_ui()
        self.ensure_log()

        for kind in ("Creation", "Deletion"):
            threading.Thread(target=watcher_worker, args=(kind,), daemon=True).start()

        self.status_var.set("Starting native Windows WMI Plug and Play watchers...")
        self.root.after(150, self.process_events)
        self.refresh_tree()
        self.root.protocol("WM_DELETE_WINDOW", self.close)

    def build_ui(self):
        header = ttk.Frame(self.root, padding=10)
        header.pack(fill="x")
        ttk.Label(header, text="USB EVENT MONITOR", font=("Segoe UI", 17, "bold")).pack(side="left")
        ttk.Button(header, text="Refresh device inventory", command=self.refresh_tree).pack(side="right")
        ttk.Button(header, text="Open CSV log", command=self.open_log).pack(side="right", padx=8)

        self.status_var = tk.StringVar(value="Initializing")
        ttk.Label(self.root, textvariable=self.status_var, padding=(10, 0)).pack(anchor="w")

        event_frame = ttk.LabelFrame(self.root, text="Live identified Plug and Play events", padding=8)
        event_frame.pack(fill="both", expand=True, padx=10, pady=8)

        event_cols = ("time", "event", "name", "vidpid", "manufacturer", "instance")
        self.event_tree = ttk.Treeview(event_frame, columns=event_cols, show="headings", height=13)
        headings = {
            "time": ("Timestamp", 190), "event": ("Event", 115),
            "name": ("Device name", 220), "vidpid": ("VID / PID", 115),
            "manufacturer": ("Manufacturer", 150), "instance": ("Device instance ID", 500)
        }
        for col, (heading, width) in headings.items():
            self.event_tree.heading(col, text=heading)
            self.event_tree.column(col, width=width, minwidth=80)
        self.event_tree.tag_configure("CONNECTED", foreground="#16803c")
        self.event_tree.tag_configure("DISCONNECTED", foreground="#c62828")
        self.event_tree.tag_configure("warning", foreground="#a56700")
        self.event_tree.tag_configure("info", foreground="#245b9e")
        e_y = ttk.Scrollbar(event_frame, orient="vertical", command=self.event_tree.yview)
        e_x = ttk.Scrollbar(event_frame, orient="horizontal", command=self.event_tree.xview)
        self.event_tree.configure(yscrollcommand=e_y.set, xscrollcommand=e_x.set)
        self.event_tree.grid(row=0, column=0, sticky="nsew")
        e_y.grid(row=0, column=1, sticky="ns")
        e_x.grid(row=1, column=0, sticky="ew")
        event_frame.rowconfigure(0, weight=1)
        event_frame.columnconfigure(0, weight=1)

        tree_frame = ttk.LabelFrame(
            self.root,
            text="USB device inventory (controller relationships where Windows exposes them)",
            padding=8
        )
        tree_frame.pack(fill="both", expand=True, padx=10, pady=(0, 10))
        cols = ("class", "status", "manufacturer", "instance")
        self.device_tree = ttk.Treeview(tree_frame, columns=cols, show="tree headings", height=12)
        self.device_tree.heading("#0", text="Device / controller")
        self.device_tree.column("#0", width=320)
        for col, width in (("class", 120), ("status", 90), ("manufacturer", 170), ("instance", 650)):
            self.device_tree.heading(col, text=col.upper())
            self.device_tree.column(col, width=width, minwidth=80)
        d_y = ttk.Scrollbar(tree_frame, orient="vertical", command=self.device_tree.yview)
        d_x = ttk.Scrollbar(tree_frame, orient="horizontal", command=self.device_tree.xview)
        self.device_tree.configure(yscrollcommand=d_y.set, xscrollcommand=d_x.set)
        self.device_tree.grid(row=0, column=0, sticky="nsew")
        d_y.grid(row=0, column=1, sticky="ns")
        d_x.grid(row=1, column=0, sticky="ew")
        tree_frame.rowconfigure(0, weight=1)
        tree_frame.columnconfigure(0, weight=1)

    def ensure_log(self):
        if not os.path.exists(LOG_FILE):
            with open(LOG_FILE, "w", newline="", encoding="utf-8-sig") as f:
                csv.writer(f).writerow([
                    "Timestamp", "Event", "Device name", "Manufacturer",
                    "VID/PID", "Device instance ID", "Class GUID", "Status", "Details"
                ])

    def log_event(self, item):
        with open(LOG_FILE, "a", newline="", encoding="utf-8-sig") as f:
            csv.writer(f).writerow([
                item["time"], item["event"], item["name"], item["manufacturer"],
                item["vid_pid"], item["instance_id"], item["class_guid"],
                item["status"], item["details"]
            ])

    def process_events(self):
        while True:
            try:
                item = event_queue.get_nowait()
            except queue.Empty:
                break

            event = item["event"]
            instance_id = item["instance_id"]
            if event == "DISCONNECTED" and instance_id:
                self.disconnect_counts[instance_id] += 1

            self.log_event(item)
            self.event_tree.insert(
                "", "end",
                values=(
                    item["time"], event, item["name"], item["vid_pid"],
                    item["manufacturer"], instance_id or item["details"]
                ),
                tags=(event if event in ("CONNECTED", "DISCONNECTED") else "warning",)
            )
            children = self.event_tree.get_children()
            if children:
                self.event_tree.see(children[-1])

        self.root.after(150, self.process_events)

    def refresh_tree(self):
        self.status_var.set("Querying Windows PnP inventory via WMI...")
        threading.Thread(target=self._inventory_worker, daemon=True).start()

    def _inventory_worker(self):
        try:
            entities, edges = wmi_inventory()
            self.root.after(0, lambda: self.populate_tree(entities, edges))
        except Exception as exc:
            msg = str(exc)
            self.root.after(0, lambda m=msg: self.status_var.set(f"Inventory query failed: {m}"))

    def populate_tree(self, entities, edges):
        for item in self.device_tree.get_children():
            self.device_tree.delete(item)

        children = defaultdict(list)
        linked = set()
        for controller, child_id in edges:
            children[controller].append(child_id)
            linked.add(child_id)

        # Add controller nodes and the devices WMI associates with them.
        for controller in sorted(children):
            parent = self.device_tree.insert("", "end", text=controller, values=("USB controller", "", "", ""), open=True)
            for child_id in sorted(set(children[controller])):
                d = entities.get(child_id)
                if d:
                    self.device_tree.insert(
                        parent, "end", text=d["name"],
                        values=(d["class"], d["status"], d["manufacturer"], d["id"])
                    )

        # Include USB/HID PnP entries not represented by controller associations.
        other = [d for key, d in entities.items() if key not in linked]
        if other:
            root_item = self.device_tree.insert(
                "", "end", text="Other USB / HID PnP devices",
                values=("", "", "", ""), open=True
            )
            for d in sorted(other, key=lambda x: x["name"].lower()):
                self.device_tree.insert(
                    root_item, "end", text=d["name"],
                    values=(d["class"], d["status"], d["manufacturer"], d["id"])
                )

        self.status_var.set(
            f"Monitoring device arrival/removal. Inventory: {len(entities)} USB/HID PnP entries; "
            f"{len(edges)} controller relationships. Log: {LOG_FILE}"
        )

    def open_log(self):
        try:
            os.startfile(LOG_FILE)
        except Exception as exc:
            messagebox.showerror("Cannot open log", str(exc))

    def close(self):
        stop_event.set()
        self.root.destroy()


if __name__ == "__main__":
    root = tk.Tk()
    app = USBMonitor(root)
    root.mainloop()
