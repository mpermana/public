# Hammy Happy Resort — A table for Hammy

## Coding agent assignment

Implement and test a complete playable restaurant visit in the existing game. Inspect project instructions, scene navigation, character rigs, food use, needs, wallet, saves, audio, localization and tests first. Preserve established names, controls, characters and art conventions. Adapt the examples below to the resort. Deliver working interactions and finished art across existing restaurants. Start with one complete sit-down venue, then reuse the behavior with distinct menus, staff and decor.

A child should be able to point to pancakes behind glass, recognize them on the menu, ask for them, watch them arrive and match them to the bill. Let the child do each meaningful action. A grown-up should be able to play along by asking “Where do we go next?”

## Art direction and production

Use Hammy-Restaurant-Concept.png as a mood and staging reference if available. Keep the existing Hammy recognizable. Aim for a sunny seaside picture book with softly painted edges, warm honey wood, coral awnings, mint upholstery and cool blue water. Use darker colored outlines on interactive objects, subtle contact shadows under paws and plates, and quieter backgrounds. Carry a little acorn emblem from the awning to the pager, napkin and receipt.

- Compose three connected views at Hammy’s eye level. Outside, frame the glass display and inviting doorway together. Inside, lead the eye from the host’s brass bell along a clear aisle to an empty booth. At the table, bring the plate within reach and keep Hammy’s face, server and restroom sign visible. Let the camera follow Hammy through the doorway and into the seat. Keep a stable alternative for reduced motion.
- Build separate scenery, furniture, character, prop, foreground and interface layers. A booth front should hide seated feet. A paw should meet the menu. A plate should settle onto the tabletop. Never bake controls or animated characters into the scenery. Draw original assets in the project’s supported format. Avoid emoji, generic cards, placeholder rectangles and text embedded in illustrations.
- Give each signature dish an unmistakable silhouette and color. Try a pancake stack with a strawberry crown, bunny-shaped rice with a golden curry pool and a teal noodle bowl with a carrot flower. Prepare full, partly eaten and empty plate states. Reuse the dish identity across window, menu, order, kitchen pass, table, leftovers and receipt.
- Animate small responses to touch. Glass catches a glint as a dish turns, the host’s ears lift, the chair slides out, steam curls, cheeks puff during chewing and the receipt curls out of the printer. Give sound cues visible equivalents. Keep most scenery still while the child chooses.
- Give each venue a memorable ritual. A seaside café stamps a sun on the receipt. A noodle house lets Hammy lift a bowl lid. A garden bistro lets the child tuck a sprig into a vase while waiting. Keep navigation and payment consistent.

## Playable visit

1. **Window shopping.** Walk between storefronts freely. Tap a display dish to bring it close, hear its name, see ingredients as pictures and count coin dots. Swipe or use big arrows. Let the child remember a favorite with a heart. Carry it into the seated menu without ordering or spending anything.
2. **Reserve or walk in.** At the resort map or host stand offer “Table now” and “Book for later.” Choose a party using portraits and a sitting using sun or moon pictures tied to resort time. Issue a matching picture ticket. Allow change, cancellation and a quick jump to the sitting without advancing unrelated needs. No real-world waiting or missed-booking penalty.
3. **Check in and wait.** The host waves and says “Welcome! Do you have a booking?” Match the ticket to the book or ask for a walk-in table. If early or busy, give Hammy a pager and show a table being cleared and set. Allow browsing, a short matching activity or “Ready now.” After a few seconds the pager lights up. Hold the table until the child responds.
4. **Be seated.** “Your table is ready. Follow me!” The host walks at Hammy’s pace, offers a booth or window seat when available, pulls out a chair and hands over the menu. Tap the seat, unfold the napkin and pour water. Optional touches never block ordering.
5. **Order.** Turn illustrated pages with up to three large choices per spread. Tap for a close-up, then tap “This one, please.” The server repeats the order using pictures. Offer change and confirm. Show the running price and available play money before commitment. Always offer an affordable meal, including a complimentary house dish when needed.
6. **Wait and eat.** Let the child watch the cook prepare the chosen dish, color a placemat or skip ahead. The server brings the matching plate. Tap or drag the food to Hammy. Offer “More,” “All done” and “Box it up.” Let the child stop at any point. Save remaining portions once and include the original order on the bill once.
7. **Restroom break.** Make the restroom sign available from arrival through departure. Hammy can ask “Where’s the bathroom?” The host points. Follow footprints, close the stall door for privacy, use the toilet offscreen, flush, wet paws, soap, rub, rinse, dry and return. Use large illustrated cues with gentle assistance. No accidents or shame. Preserve the ticket, place in line, seat, dish, remaining bites, bill and payment stage. Queue arrivals until Hammy returns.
8. **Bill and tip.** Tap the server and ask “May I have the bill?” Match each ordered dish to a receipt picture. Count play coins together. Offer an optional thank-you tip of zero, one or two coins within the remaining budget. Show the updated total before payment. Give the same warm goodbye for every choice. Make tipping configurable by venue.
9. **Pay and leave.** Drag coins to the tray or tap a pretend card. Offer automatic counting. Show any change, stamp the receipt paid, collect leftovers, wave and hear “Thanks for visiting!” Allow a return to the resort. Leaving before ordering is free. After ordering, offer resume or a guided checkout. Never trap a child at an unpaid screen.

## Fullness and Hammy’s appearance

Apply the same rule to every edible item everywhere in the game. Treat the existing hunger gauge as fullness, with 0 empty and 100 comfortably full. If internal hunger runs in reverse, adapt it at the boundary. Preserve old saves.

- On the first bite of a new serving, if fullness is below 100 set it to exactly 100. Otherwise add 20 percentage points up to a configurable default of 160. Examples are 12 → 100, 99 → 100, 100 → 120 and 155 → 160. Plain water stays separate. Further bites of that serving are visual only. Persist the applied flag on leftovers. A fresh second helping is a new serving.
- Show a full base bar and a distinct patterned extension with the actual percentage above 100. Keep the layout stable. Let ordinary hunger decay use up the excess first. At the cap suggest saving food for later. Never reward reaching the cap or require a clean plate.
- Blend Hammy’s torso smoothly from slightly leaner through usual to softly rounder as fullness changes. Use a small reversible belly change for the current meal. For a lasting silhouette use a bounded rolling average of fullness during active play across several meals. Keep head, paws, feet, clothing anchors and hit targets stable. Test sitting, walking and reaching at both extremes. Never grade body shape or change happiness, ability or rewards based on size.
- Let Hammy say “My tummy feels full. Let’s save some!” Make stopping as easy as continuing. Avoid weight labels, alarms and forced feeding.

## Engineering and acceptance

Use data-driven venue and dish definitions. Keep a single resumable visit record with reservation, party, phase, table, order lines, serving IDs, pending events and settlement status. Treat restroom visits as a temporary detour. Reserve funds on confirmation, release canceled holds, settle once at payment and guard against double taps, reloads and duplicate callbacks. Use only fictional currency.

Support play without reading. Pair spoken phrases with pictures, replay, captions and mute. Use generous spaced targets of at least 56 logical pixels where feasible, a tap alternative to dragging, one obvious next action and a gentle hint after inactivity. No countdown pressure. Let experienced players skip familiar transitions.

Run the project’s checks and add tests for fullness boundaries, decay, leftovers, old saves and single payment. Exercise these paths on supported small and large screens.

- Browse two venues, change a favorite, leave without purchase, then walk in and order the pictured dish.
- Book ahead, arrive early, check in, use the restroom while waiting and return to the ready table.
- Interrupt a meal and checkout separately. Reload and resume each without losing food or charging twice.
- Pay a three-coin bill with a one-coin tip from five coins. Verify one remains. Repeat with no tip and verify two remain. Test an empty wallet.
- Complete a visit muted using taps alone. Check every dish for visual consistency and both body extremes for clipping.

Capture before and after screenshots of storefront, welcome, seated menu, meal and checkout. Inspect them and fix overlap, confusing cues and artwork inconsistencies. Report changed files, tests run, screenshots and any remaining limitations. Do not stop at a plan.
