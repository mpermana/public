// Bubble Shooter: a wall of rainbow bubbles, each color carrying one animal or
// fruit. Aim with the mouse, the arrow keys, a d-pad or a stick; shoot with a
// click, Space or A. Three or more of a kind pop, say their name and earn
// stars, and any bubbles left hanging fall down. 🌈 bubbles match anything.
//
// Nobody can lose: when the wall reaches the dashed line the animal clears it
// with a rainbow blast and a fresh wall appears.

const AIM_LIMIT = 1.35;      // radians either side of straight up (~77°)
const MISSES_PER_ROW = 5;    // shots that pop nothing before a new row arrives
const ANIMAL_SCALE = 0.7;    // the animal is a launcher here, not the star
const HUD_H = 100;           // the top bar, which is a fixed height in CSS
const DOCK_H = 90;           // the button dock along the bottom, likewise

Modes.push({
  id: 'shooter', emoji: '🎯', title: 'mode_shooter', inputs: '🖱️ ⌨️ 🎮', color: '#ff70a6',
  theme: 'fruit',

  start() {
    this.themeButtons = [
      UI.button('🍓 Fruits', () => this.setTheme('fruit'), { cls: 'text', title: 'Fruit bubbles' }),
      UI.button('🐾 Animals', () => this.setTheme('animal'), { cls: 'text', title: 'Animal bubbles' }),
    ];
    UI.setExtra(...this.themeButtons);
    this.angle = 0;
    this.shot = null;
    this.pending = 0;
    this.colorCount = 4;     // grows by one each time a wall is cleared
    this.lastShotAt = Stage.time;
    this.animal = new Animal(Settings.animal);
    this.animal.scale = this.animal.shown = ANIMAL_SCALE;
    this.setTheme(this.theme);
  },

  stop() {
    this.shot = null;
  },

  setTheme(name) {
    this.theme = name;
    this.items = SHOOTER_SETS[name];
    this.themeButtons.forEach((b, i) => b.classList.toggle('selected', (i === 1) === (name === 'animal')));
    this.newBoard();
  },

  // ---------------------------------------------------------------- layout

  // Bubble size follows the window; the column count is fixed while playing so
  // that resizing never invalidates the grid. The wall lives between the top
  // bar and the animal, who stands clear of the button dock.
  layout() {
    this.cols = this.cols || clamp(Math.round(Stage.w / (Stage.unit * 0.105)), 7, 16);
    this.r = Stage.w / (this.cols * 2);
    this.left = this.r;                    // center x of column 0 on unshifted rows
    this.top = HUD_H + this.r;             // center y of row 0, clear of the HUD
    this.rowH = this.r * Math.sqrt(3);     // hex rows sit √3·r apart
    const size = this.animalSize;
    this.animalY = Stage.h - DOCK_H - size * 0.4;
    this.launch = { x: Stage.w / 2, y: this.animalY - size * 0.62 };
    this.spare = { x: Stage.w / 2 - size * 0.95, y: this.animalY + size * 0.08 };
    this.danger = this.launch.y - this.r * 0.8;
    this.maxRows = Math.max(3, Math.floor((this.danger - this.top - this.r) / this.rowH) + 1);
  },

  get animalSize() { return Stage.unit * 0.17 * ANIMAL_SCALE; },

  // Rows alternate between `cols` bubbles and `cols - 1` shifted half a bubble
  // right. `parity` flips when a row is added on top, which keeps every
  // existing row's width correct without rebuilding it.
  shift(row) { return (row + this.parity) % 2; },
  colsInRow(row) { return this.cols - this.shift(row); },
  cellX(row, col) { return this.left + col * this.r * 2 + this.shift(row) * this.r; },
  cellY(row) { return this.top + row * this.rowH; },

  // The six neighbours of a cell. Rows above and below share the same column
  // mapping, because both have the opposite shift to this row.
  neighbors(row, col) {
    const [a, b] = this.shift(row) ? [col, col + 1] : [col - 1, col];
    return [[row, col - 1], [row, col + 1], [row - 1, a], [row - 1, b], [row + 1, a], [row + 1, b]]
      .filter(([r, c]) => this.grid[r] && c >= 0 && c < this.grid[r].length);
  },

  // ----------------------------------------------------------------- board

  newBoard() {
    this.cols = null;
    this.layout();
    this.parity = 0;
    this.misses = 0;
    this.pending = 0;
    this.shot = null;
    this.grid = [];
    // Start two rows clear of the line, so there is room for the wall to grow.
    const rows = clamp(this.maxRows - 2, 2, 5);
    for (let row = 0; row < rows; row++) this.grid.push(this.makeRow(row, true));
    this.tidy();
    this.queue = [this.nextIndex(), this.nextIndex()];
  },

  makeRow(row, fill) {
    return Array.from({ length: this.colsInRow(row) }, () => (fill ? { i: this.randomIndex(), t: rand(0, 6) } : null));
  },

  // Keep exactly one empty row below the wall, so a bubble always has
  // somewhere legal to land.
  tidy() {
    while (this.grid.length && this.grid[this.grid.length - 1].every(c => !c)) this.grid.pop();
    this.grid.push(this.makeRow(this.grid.length, false));
  },

  // The colors in play, spread across the rainbow rather than bunched at the
  // red end: 4 colors gives red, yellow, blue, pink.
  get active() {
    const n = this.colorCount, last = this.items.length - 1;
    return Array.from({ length: n }, (_, i) => Math.round(i * last / (n - 1)));
  },

  randomIndex() { return pick(this.active); },

  // What to load next: only a color still on the wall (so every shot can
  // match), with the occasional rainbow bubble. -1 is the rainbow.
  nextIndex() {
    const onWall = new Set();
    for (const row of this.grid) for (const c of row) if (c) onWall.add(c.i);
    if (!onWall.size) return this.randomIndex();
    return Math.random() < 0.08 ? -1 : pick([...onWall]);
  },

  empty() { return this.grid.every(row => row.every(c => !c)); },

  bottomY() {
    for (let r = this.grid.length - 1; r >= 0; r--) if (this.grid[r].some(c => c)) return this.cellY(r) + this.r;
    return 0;
  },

  addRow() {
    this.parity = 1 - this.parity;
    this.grid.unshift(this.makeRow(0, true));
    this.tidy();
    Sfx.soft();
    Stage.shake = 8;
  },

  // ------------------------------------------------------------- the shot

  aimAt(x, y) {
    this.angle = clamp(Math.atan2(x - this.launch.x, this.launch.y - y), -AIM_LIMIT, AIM_LIMIT);
  },

  canShoot() { return !this.shot && this.pending <= 0; },

  shoot() {
    if (!this.canShoot()) return;
    this.shot = { x: this.launch.x, y: this.launch.y, vx: Math.sin(this.angle), vy: -Math.cos(this.angle), i: this.queue.shift() };
    this.queue.push(this.nextIndex());
    this.lastShotAt = Stage.time;
    Sfx.whoosh();
  },

  // Swap the loaded bubble with the one waiting beside the animal.
  swap() {
    if (!this.canShoot()) return;
    [this.queue[0], this.queue[1]] = [this.queue[1], this.queue[0]];
    Sfx.click();
  },

  // Is a point overlapping a bubble already on the wall?
  hitTest(x, y) {
    const reach = (this.r * 1.85) ** 2, from = Math.max(0, Math.floor((y - this.top) / this.rowH) - 1);
    for (let row = from; row < Math.min(this.grid.length, from + 4); row++) {
      const cells = this.grid[row];
      for (let col = 0; col < cells.length; col++) {
        if (!cells[col]) continue;
        const dx = x - this.cellX(row, col), dy = y - this.cellY(row);
        if (dx * dx + dy * dy < reach) return true;
      }
    }
    return false;
  },

  // The nearest empty cell that touches the ceiling or another bubble.
  freeCellNear(x, y) {
    const guess = Math.round((y - this.top) / this.rowH);
    let best = null, bestD = Infinity;
    for (let row = Math.max(0, guess - 2); row <= Math.min(this.grid.length - 1, guess + 2); row++) {
      const cells = this.grid[row];
      for (let col = 0; col < cells.length; col++) {
        if (cells[col]) continue;
        if (row > 0 && !this.neighbors(row, col).some(([r, c]) => this.grid[r][c])) continue;
        const d = dist(x, y, this.cellX(row, col), this.cellY(row));
        if (d < bestD) { bestD = d; best = [row, col]; }
      }
    }
    return best;
  },

  land() {
    const s = this.shot;
    this.shot = null;
    const cell = this.freeCellNear(s.x, s.y);
    if (!cell) return;
    const [row, col] = cell;
    let i = s.i;
    if (i === -1) {
      // A rainbow bubble becomes whichever color it touches most.
      const counts = new Map();
      for (const [r, c] of this.neighbors(row, col)) {
        const n = this.grid[r][c];
        if (n) counts.set(n.i, (counts.get(n.i) || 0) + 1);
      }
      const top = [...counts].sort((a, b) => b[1] - a[1])[0];
      i = top ? top[0] : this.randomIndex();
      FX.burst(s.x, s.y, { n: 20, speed: 360, size: 9 });
    }
    this.grid[row][col] = { i, t: rand(0, 6) };
    this.tidy();
    const group = this.cluster(row, col, i);
    if (group.length >= 3) return this.popCluster(group);
    Sfx.soft();
    if (++this.misses >= MISSES_PER_ROW) {
      this.misses = 0;
      this.addRow();
    }
    this.checkDanger();
  },

  // Every bubble of the same kind connected to this one.
  cluster(row, col, i) {
    const seen = new Set([`${row},${col}`]), out = [[row, col]];
    for (let q = 0; q < out.length; q++) {
      for (const [r, c] of this.neighbors(out[q][0], out[q][1])) {
        const key = `${r},${c}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (this.grid[r][c]?.i === i) out.push([r, c]);
      }
    }
    return out;
  },

  popCluster(cells) {
    const item = this.items[this.grid[cells[0][0]][cells[0][1]].i], color = COLOR[item.color];
    let cx = 0, cy = 0;
    for (const [r, c] of cells) {
      const x = this.cellX(r, c), y = this.cellY(r);
      cx += x;
      cy += y;
      this.grid[r][c] = null;
      FX.burst(x, y, { colors: [color.hex, color.dark, '#fff'], n: 10, speed: 240, size: 9 });
    }
    cx /= cells.length;
    cy /= cells.length;
    FX.add({ kind: 'emoji', text: item.emoji, x: cx, y: cy, vy: -70 * Stage.k, life: 1.3, size: this.r * 2.4 });
    Sfx.pop();
    Progress.earn(cells.length, cx, cy);
    UI.say(item.id, item.emoji);
    this.animal.doAction();
    this.misses = 0;
    this.tidy();
    const dropped = this.dropFloating();
    if (cells.length + dropped >= 6) FX.text(cx, cy - this.r * 2, word('great').text, '#ffd60a', 54);
    if (this.empty()) this.clearedBoard();
    else this.checkDanger();
  },

  // Bubbles no longer hanging from the ceiling tumble away, and are worth more.
  dropFloating() {
    const held = new Set(), stack = [];
    this.grid[0].forEach((cell, c) => {
      if (cell) {
        held.add(`0,${c}`);
        stack.push([0, c]);
      }
    });
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [nr, nc] of this.neighbors(r, c)) {
        const key = `${nr},${nc}`;
        if (held.has(key) || !this.grid[nr][nc]) continue;
        held.add(key);
        stack.push([nr, nc]);
      }
    }
    let n = 0, cx = 0, cy = 0;
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[r].length; c++) {
        const cell = this.grid[r][c];
        if (!cell || held.has(`${r},${c}`)) continue;
        const x = this.cellX(r, c), y = this.cellY(r), k = Stage.k;
        this.grid[r][c] = null;
        cx += x;
        cy += y;
        n++;
        FX.add({
          kind: 'emoji', text: this.items[cell.i].emoji, x, y, size: this.r * 1.7, life: 1.8,
          vx: rand(-70, 70) * k, vy: rand(-180, -80) * k, g: 900 * k, spin: rand(-5, 5),
        });
      }
    }
    if (n) {
      Sfx.ding(Math.min(n, 10));
      Progress.earn(n * 2, cx / n, cy / n);
      this.tidy();
    }
    return n;
  },

  clearedBoard() {
    Sfx.tada();
    Speech.speak(word('great').text);
    for (let i = 0; i < 4; i++) FX.burst(rand(0.15, 0.85) * Stage.w, rand(0.2, 0.6) * Stage.h, { n: 20, speed: 480 });
    FX.burst(Stage.w / 2, Stage.h * 0.45, { emojis: ['🎉', '🌈', '⭐'], n: 8, speed: 420 });
    Progress.earn(5, Stage.w / 2, Stage.h * 0.45);
    this.colorCount = Math.min(this.colorCount + 1, this.items.length);
    this.animal.doAction();
    this.pending = 1.2;
  },

  // The wall reached the line: no losing, just a party and a clean start.
  checkDanger() {
    if (this.bottomY() <= this.danger) return;
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[r].length; c++) {
        if (!this.grid[r][c]) continue;
        FX.burst(this.cellX(r, c), this.cellY(r), { n: 6, speed: 300, size: 8 });
        this.grid[r][c] = null;
      }
    }
    Sfx.fanfare();
    Stage.shake = 16;
    this.animal.doAction();
    UI.toast('🌈 Rainbow blast! Here comes a new wall.');
    this.pending = 1.2;
  },

  // ----------------------------------------------------------------- frame

  update(dt) {
    this.layout();
    if (this.pending > 0 && (this.pending -= dt) <= 0) this.newBoard();

    // Arrow keys, d-pad and stick sweep the aim; the mouse sets it directly.
    const [dx] = Input.dir();
    if (dx) this.angle = clamp(this.angle + dx * 1.9 * dt, -AIM_LIMIT, AIM_LIMIT);

    for (const row of this.grid) for (const c of row) if (c) c.t += dt;

    if (this.shot) {
      const s = this.shot, step = this.r * 0.45;
      let left = Stage.unit * 2.6 * dt;
      while (left > 0 && this.shot) {
        const d = Math.min(step, left);
        left -= d;
        s.x += s.vx * d;
        s.y += s.vy * d;
        if (s.x < this.r) {
          s.x = this.r;
          s.vx = -s.vx;
          Sfx.click();
        } else if (s.x > Stage.w - this.r) {
          s.x = Stage.w - this.r;
          s.vx = -s.vx;
          Sfx.click();
        }
        if (s.y <= this.top || this.hitTest(s.x, s.y)) {
          this.land();
          break;
        }
      }
      if (this.shot) FX.add({ x: s.x, y: s.y, vx: rand(-20, 20), vy: rand(-20, 20), life: 0.4, size: this.r * 0.16, color: '#fff' });
    }

    this.animal.update(dt, 0, 0);
    this.animal.x = this.launch.x;
    this.animal.y = this.animalY;
  },

  // After a few quiet seconds, remind the child which button fires.
  hint() {
    if (!this.canShoot() || Stage.time - this.lastShotAt < 4) return null;
    return { x: this.launch.x, y: this.launch.y, r: this.r * 1.7, text: hintFor() };
  },

  draw(ctx) {
    if (this.canShoot()) this.drawGuide(ctx);

    for (let row = 0; row < this.grid.length; row++) {
      for (let col = 0; col < this.grid[row].length; col++) {
        const cell = this.grid[row][col];
        if (cell) this.drawBubble(ctx, this.cellX(row, col), this.cellY(row), cell.i, cell.t);
      }
    }

    ctx.save();
    ctx.setLineDash([14 * Stage.k, 12 * Stage.k]);
    ctx.lineWidth = 3 * Stage.k;
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath();
    ctx.moveTo(0, this.danger);
    ctx.lineTo(Stage.w, this.danger);
    ctx.stroke();
    ctx.restore();

    if (this.shot) this.drawBubble(ctx, this.shot.x, this.shot.y, this.shot.i, Stage.time);
    this.animal.draw(ctx);
    this.drawLauncher(ctx);
  },

  // Dotted path with wall bounces, plus a ring where the bubble will stick.
  drawGuide(ctx) {
    const r = this.r, step = r * 0.6;
    let x = this.launch.x, y = this.launch.y, vx = Math.sin(this.angle), vy = -Math.cos(this.angle), n = 0;
    ctx.save();
    ctx.fillStyle = '#fff';
    for (; n < 400; n++) {
      x += vx * step;
      y += vy * step;
      if (x < r) {
        x = r;
        vx = -vx;
      } else if (x > Stage.w - r) {
        x = Stage.w - r;
        vx = -vx;
      }
      ctx.globalAlpha = Math.max(0.14, 0.7 - n * 0.003);
      circle(ctx, x, y, r * 0.12);
      if (y <= this.top || this.hitTest(x, y)) break;
    }
    ctx.restore();
    const cell = this.freeCellNear(x, y);
    if (!cell) return;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 4 * Stage.k;
    ctx.setLineDash([10 * Stage.k, 8 * Stage.k]);
    ctx.lineDashOffset = -Stage.time * 40;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.cellX(cell[0], cell[1]), this.cellY(cell[0]), r * 0.9, 0, TAU);
    ctx.stroke();
    ctx.restore();
  },

  drawLauncher(ctx) {
    const L = this.launch, len = this.r * 2.3, tipX = L.x + Math.sin(this.angle) * len, tipY = L.y - Math.cos(this.angle) * len;
    ctx.save();
    ctx.translate(L.x, L.y);
    ctx.rotate(this.angle);
    ctx.lineCap = 'round';
    ctx.lineWidth = this.r * 0.95;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    ctx.stroke();
    ctx.lineWidth = this.r * 0.5;
    ctx.strokeStyle = `hsl(${(Stage.time * 90) % 360}, 90%, 62%)`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    ctx.stroke();
    ctx.restore();
    if (!this.canShoot()) return;
    this.drawBubble(ctx, tipX, tipY, this.queue[0], Stage.time);
    const sp = this.spare;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    circle(ctx, sp.x, sp.y, this.r * 0.74);
    this.drawBubble(ctx, sp.x, sp.y, this.queue[1], Stage.time, 0.62);
    ctx.restore();
  },

  drawBubble(ctx, x, y, i, t = 0, scale = 1) {
    const r = this.r * 0.92 * scale;
    if (i === -1) {
      const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
      RAINBOW.forEach((c, n) => g.addColorStop(n / (RAINBOW.length - 1), c.hex));
      ctx.fillStyle = g;
      circle(ctx, x, y, r);
      drawEmoji(ctx, '🌈', x, y, r * 1.3, { rot: Math.sin(t * 2) * 0.15 });
    } else {
      const item = this.items[i], color = COLOR[item.color];
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, color.hex);
      g.addColorStop(1, color.dark);
      ctx.fillStyle = g;
      circle(ctx, x, y, r);
      drawEmoji(ctx, item.emoji, x, y, r * 1.2, { rot: Math.sin(t) * 0.12 });
    }
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.38, y - r * 0.44, r * 0.2, r * 0.12, -0.7, 0, TAU);
    ctx.fill();
  },

  // ----------------------------------------------------------------- input

  onPointerMove(p) { this.aimAt(p.x, p.y); },

  onPointerDown(p) {
    this.aimAt(p.x, p.y);
    this.shoot();
  },

  onAction() { this.shoot(); },

  // X / Y swap the loaded bubble for the spare one.
  onPad(i) {
    if (i !== 2 && i !== 3) return false;
    this.swap();
    return true;
  },

  onKey(e) {
    if (e.code !== 'ArrowDown' && e.code !== 'KeyS') return false;
    this.swap();
    return true;
  },
});
