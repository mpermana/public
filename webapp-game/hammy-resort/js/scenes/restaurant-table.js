// At the table: the napkin and the water, the illustrated menu, the order the
// server reads back in pictures, watching the cook, the meal itself, the bill
// with its coins and its thank-you tip, and paying — once.
//
// Every step has one obvious next thing to do, a tap alternative to every
// drag, no countdown anywhere, and a way out that never loses the meal.

// The seat the child is sitting in, and the room around it.
function drawTableRoom(ctx, v, scene) {
  const t = Game.time;
  // Wall, quieter than everything on the table.
  ctx.fillStyle = wallPattern(ctx, 'stripes', v.wall, shade(v.wall, -0.04));
  ctx.fillRect(0, 0, W, 640);
  const wg = ctx.createLinearGradient(0, 0, 0, 640);
  wg.addColorStop(0, 'rgba(255,255,255,.34)');
  wg.addColorStop(1, 'rgba(90,60,110,.08)');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, W, 640);
  box(ctx, -10, -14, W + 20, 48, 0, v.wood, { lw: 3 });
  // The bay through the window, with a little boat.
  Props.window(ctx, 1040, 96, 420, 250, { curtain: '#ffd6e5', seed: 3 });
  // A lamp over the table.
  box(ctx, 794, 34, 12, 96, 5, shade(v.wood, -0.2), { lw: 2 });
  ctx.beginPath();
  ctx.moveTo(706, 196);
  ctx.quadraticCurveTo(800, 108, 894, 196);
  ctx.closePath();
  paint(ctx, '#ffe9a8', 120, 200, { lw: 3.5, line: '#c9a24a' });
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 716 + i * 42, 198, 21, 9);
    paint(ctx, '#ffe9a8', 190, 208, { lw: 2.4, line: '#c9a24a' });
  }
  Sky.glow(ctx, 800, 210, 260, '#ffe9a8', 0.5);
  // The booth Hammy is sitting in.
  boothBack(ctx, 330, 300, 940, 240, v.seat);
  for (const px of [470, 1130]) Props.pillow(ctx, px, 520, 1.15, '#fff3c4');
  acornMark(ctx, 800, 286, 1.3, { leaves: true });
}

// The tabletop, drawn over the seated characters so that knees and feet are
// hidden the way a real booth front hides them: a cloth across the whole
// surface, a wooden lip at the near edge, and a scalloped house-color hem.
function drawTableTop(ctx, v) {
  // The cloth.
  rr(ctx, 20, 630, W - 40, 320, 40);
  const g = ctx.createLinearGradient(0, 630, 0, 900);
  g.addColorStop(0, '#fffdf4');
  g.addColorStop(1, '#f7ecd9');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#e4d2b4';
  ctx.stroke();
  // Soft checks, so the cloth reads as cloth and not as a blank wall.
  ctx.save();
  rr(ctx, 20, 630, W - 40, 320, 40);
  ctx.clip();
  ctx.fillStyle = hexA(shade(v.seat, 0.25), 0.3);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 20; c++) {
    if ((r + c) % 2) ctx.fillRect(20 + c * 80, 660 + r * 70, 80, 70);
  }
  ctx.restore();
  // The near edge: the scalloped hem with the house color.
  for (let i = 0; i < 19; i++) {
    ellipse(ctx, 50 + i * 84, 668, 44, 17);
    paint(ctx, i % 2 ? '#fffdf4' : shade(v.seat, 0.22), 652, 686, { lw: 2.2 });
  }
  rr(ctx, 10, 616, W - 20, 44, 22);
  paint(ctx, shade(v.wood, 0.12), 616, 660, { lw: 3.5, line: shade(v.wood, -0.25) });
}

const TableScene = defineScene('restaurant:table', {
  sim: true,
  back: 'map',

  enter() {
    const v = Visit.get();
    this.venue = VENUE[v?.venue || 'acorn'];
    this.view = null;
    this.pick = null;
    this.cookT = 0;
    this.lidOff = false;
    this.sprig = false;
    this.placemat = [];
    this.tray = 0;
    this.change = 0;
    this.stamped = false;
    this.tip = 0;
    this.idle = 0;
    this.drag = null;
    this.matchPick = null;
    this.matched = [];
    this.napkin = this.napkin || 0;
    this.water = this.water || 0;
    Music.play('home');
    S.scene = 'restaurant:table';
    if (!v) return Game.go('restaurant');
    // Coming back to an unpaid bill goes straight to settling up.
    if (v.settled && v.phase === 'paying') this.phaseTo('paying');
    else if (v.order.length && !v.settled && v.phase === 'bill') this.openReceipt();
    else if (v.phase === 'eating' || v.phase === 'cooking' || v.phase === 'ordering') this.resumeMeal();
    else this.seatedLine();
    this.rebuild();
  },

  seatedLine() {
    Visit.phase('seated');
    const names = GROUP[Visit.get().party]?.name || 'Just me';
    sayLine(this, `Here we are! Unfold the napkin, pour the water, then ask for the menu.`);
    setTimeout(() => Speech.say(`Welcome to ${this.venue.name}! I am ${this.venue.server.name}, I will look after your table.`, { interrupt: false, who: 'dad' }), 900);
  },

  // Back from the restroom, or back from the map, mid-meal.
  resumeMeal() {
    const v = Visit.get();
    if (v.phase === 'ordering') {
      this.view = 'menu';
      sayLine(this, 'What would you like to eat?');
    } else if (v.phase === 'cooking') {
      sayLine(this, 'Your food is being cooked!');
    } else {
      sayLine(this, 'Your food is waiting for you!');
    }
  },

  phaseTo(p) {
    Visit.phase(p);
    this.view = null;
    this.idle = 0;
    this.rebuild();
  },

  // ------------------------------------------------------------ buttons

  rebuild() {
    const v = Visit.get();
    if (!v) return;
    const bs = [];
    const restroom = { x: W - 128, y: 120, w: 104, h: 96, color: '#8bc9b3', draw: (c, b) => restroomSign(c, b.x + b.w / 2, b.y + b.h / 2, 1.05), onClick: () => this.goRestroom() };
    const glow = this.idle > 14;
    switch (v.phase) {
      case 'seated':
        bs.push({ x: 560, y: 790, w: 480, h: 96, color: '#ffd34d', emoji: '📖', label: 'Menu, please', size: 34, glow: true, onClick: () => this.openMenu() });
        break;
      case 'ordering':
        if (this.view === 'dish') {
          bs.push({ x: 880, y: 740, w: 420, h: 96, color: '#7ed99a', emoji: '🍽️', label: 'This one, please', size: 30, glow: true, onClick: () => this.confirmPick() });
          bs.push({ x: 300, y: 740, w: 230, h: 96, color: '#ffffff', emoji: '◀', label: 'Back', size: 28, onClick: () => { this.view = 'menu'; this.rebuild(); } });
          bs.push({ x: 560, y: 740, w: 120, h: 96, color: '#ffe9a8', emoji: '🔊', onClick: () => Speech.say(DISHES[this.pick].say) });
          bs.push({ x: 700, y: 740, w: 120, h: 96, color: Visit.isFavorite(this.pick) ? '#ff9ec4' : '#ffffff', emoji: Visit.isFavorite(this.pick) ? '💖' : '🤍', onClick: () => { Visit.favorite(this.pick); Snd.heart(); } });
        } else if (this.view === 'repeat') {
          bs.push({ x: 820, y: 760, w: 380, h: 96, color: '#7ed99a', emoji: '👍', label: 'Yes please', size: 30, glow: true, onClick: () => this.toKitchen() });
          bs.push({ x: 400, y: 760, w: 380, h: 96, color: '#ffffff', emoji: '🔄', label: 'Change it', size: 30, onClick: () => this.changeOrder() });
        }
        break;
      case 'cooking':
        bs.push({ x: 1180, y: 790, w: 300, h: 92, color: '#ffffff', emoji: '⏩', label: 'Skip ahead', size: 26, onClick: () => this.serveFood() });
        bs.push({ x: 120, y: 790, w: 340, h: 92, color: '#ffd6e5', emoji: '🖍️', label: 'Color the mat', size: 26, onClick: () => { this.view = this.view === 'placemat' ? null : 'placemat'; this.rebuild(); } });
        if (this.venue.ritual === 'sprig' && !this.sprig) {
          bs.push({ x: 520, y: 790, w: 340, h: 92, color: '#9ad97f', emoji: '🌿', label: 'Tuck in a sprig', size: 26, onClick: () => this.tuckSprig() });
        }
        break;
      case 'eating': {
        const line = Visit.current();
        const empty = this.plateState(line) === 'empty';
        bs.push({ x: 1150, y: 790, w: 300, h: 92, color: '#7ed99a', emoji: '✅', label: 'All done', size: 26, glow: empty, onClick: () => this.allDone() });
        bs.push({ x: 120, y: 790, w: 256, h: 92, color: '#ffd34d', emoji: '➕', label: 'More', size: 26, onClick: () => this.orderMore() });
        if (line && !empty && !line.serving.boxed) {
          bs.push({ x: 404, y: 790, w: 256, h: 92, color: '#ffe9a8', emoji: '🥡', label: 'Box it up', size: 26, onClick: () => this.boxUp() });
        }
        break;
      }
      case 'bill':
        if (this.view === 'receipt') {
          const tips = Visit.tipRange();
          if (this.matched.length >= Visit.get().order.length) {
            tips.forEach((tp, i) => bs.push({
              x: 260 + i * 124, y: 662, w: 112, h: 86, color: this.tip === tp ? '#ffd34d' : '#ffffff',
              label: tp === 0 ? 'No tip' : `+${tp}`, size: 24, selected: this.tip === tp,
              onClick: () => { this.tip = tp; Snd.tap(); this.rebuild(); },
            }));
            bs.push({ x: 1000, y: 668, w: 340, h: 92, color: '#7ed99a', emoji: '🪙', label: 'Pay the bill', size: 30, glow: true, onClick: () => this.openTray() });
          }
        } else {
          bs.push({ x: 560, y: 790, w: 480, h: 96, color: '#ffd34d', emoji: '🧾', label: 'May I have the bill?', size: 30, glow: true, onClick: () => this.openReceipt() });
        }
        break;
      case 'paying':
        if (Visit.get().settled) {
          bs.push({ x: 600, y: 762, w: 400, h: 96, color: '#7ed99a', emoji: '👋', label: 'Thank you, bye!', size: 30, glow: true, onClick: () => this.leave() });
        } else {
          bs.push({ x: 300, y: 720, w: 290, h: 92, color: '#ffffff', emoji: '🧮', label: 'Count for me', size: 24, onClick: () => this.countForMe() });
          bs.push({ x: 1010, y: 720, w: 290, h: 92, color: '#cdbdff', emoji: '💳', label: 'Pretend card', size: 24, onClick: () => this.payCard() });
          bs.push({ x: 620, y: 720, w: 360, h: 92, color: this.tray >= this.due() ? '#7ed99a' : '#e6dcc8', emoji: '🪙', label: 'Pay', size: 30, glow: this.tray >= this.due(), disabled: this.tray < this.due(), onClick: () => this.payCoins() });
        }
        break;
    }
    if (!['paying'].includes(v.phase) || !v.settled) bs.push(restroom);
    // After a long quiet moment the next thing to do lights up by itself.
    if (glow && bs.length) (bs.find(b => b.glow) || bs[0]).glow = true;
    this.buttons = bs;
  },

  // ------------------------------------------------------------- update

  update(dt) {
    this.idle += dt;
    const v = Visit.get();
    if (!v) return;
    if (v.phase === 'cooking') {
      this.cookT += dt;
      if (this.cookT > 9) this.serveFood();
    }
    // A gentle nudge if nothing has been touched for a while. No countdown,
    // no sound: the next step simply starts to glow.
    if (this.idle > 14 && !this.hinted) {
      this.hinted = true;
      this.rebuild();
    }
  },

  due() {
    const tips = Visit.tipRange();
    const tip = tips.includes(this.tip) ? this.tip : 0;
    return Visit.total() + tip;
  },

  plateState(line = Visit.current()) {
    if (!line) return 'full';
    const b = line.serving.bites;
    return b === 0 ? 'full' : b === 1 ? 'half' : 'empty';
  },

  // -------------------------------------------------------------- drawing

  draw(ctx) {
    const v = Visit.get(), ven = this.venue;
    if (!v) return;
    drawTableRoom(ctx, ven, this);
    // Hammy and the party, seated behind the table.
    const party = GROUP[v.party] || GROUP.family;
    party.who.forEach((who, i) => {
      const x = i === 0 ? 400 : 1200;
      drawHamster(ctx, x, 690, 150 * FAMILY[who].h * 1.55, { kind: who, pose: 'sit', mood: 'happy', facing: i === 0 ? 1 : -1, seed: i + 2, lookAt: { x: 800, y: 600 } });
    });
    const eating = v.phase === 'eating' && this.chew > 0;
    drawHamster(ctx, 800, 686, 290, {
      pose: eating ? 'eat' : 'sit', mood: Fullness.atCap() ? 'relaxed' : 'happy',
      holding: eating ? null : undefined, t: Game.time,
    });
    // The server, at the side of the table.
    staffHamster(ctx, { ...ven.server, id: 'server' }, 1450, 676, 250, {
      pose: v.phase === 'cooking' ? 'walk' : 'idle', facing: -1, t: Game.time + 2,
      lookAt: { x: 900, y: 620 },
    });
    drawTableTop(ctx, ven);
    this.drawTableThings(ctx, v, ven);
    // Interface on top: purse, tummy, captions, buttons.
    drawPurse(ctx, 180, 210);
    drawTummy(ctx, 180, 282);
    if (this.view === 'menu') this.drawMenu(ctx);
    if (this.view === 'dish') this.drawDish(ctx);
    if (this.view === 'repeat') this.drawRepeat(ctx);
    if (this.view === 'receipt') this.drawReceipt(ctx);
    if (this.view === 'placemat') this.drawPlacemat(ctx);
    if (v.phase === 'cooking' && this.view !== 'placemat') this.drawPass(ctx);
    Btn.drawAll(ctx, this.buttons || [], 1 / 60);
    drawCaption(ctx, this, 96);
  },

  // The napkin, the water, the posy and the plate.
  drawTableThings(ctx, v, ven) {
    // Napkin, with the acorn embroidered on it.
    const nx = 258, ny = 742;
    if (this.napkin) {
      ellipse(ctx, nx, ny, 86, 30);
      paint(ctx, '#fffdf4', ny - 30, ny + 30, { lw: 3, line: '#e4d2b4' });
      acornMark(ctx, nx, ny - 4, 0.6);
    } else {
      box(ctx, nx - 54, ny - 26, 108, 52, 10, '#fffdf4', { lw: 3, line: '#e4d2b4' });
      acornMark(ctx, nx, ny, 0.45);
    }
    this.napkinAt = { x: nx, y: ny };
    // Water jug and glass.
    const gx = 1252, gy = 700;
    box(ctx, gx - 30, gy, 60, 86, 12, 'rgba(210,240,255,.65)', { lw: 3, line: '#a9cfe4' });
    if (this.water) {
      box(ctx, gx - 23, gy + 34, 46, 46, 8, '#9fdcff', { lw: 0 });
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ellipse(ctx, gx - 9, gy + 56, 4, 10);
      ctx.fill();
    }
    this.waterAt = { x: gx, y: gy + 44 };
    // The posy, with the bistro's sprig if it was tucked in.
    ellipse(ctx, 470, 744, 28, 11);
    paint(ctx, '#ffd6e5', 733, 755, { lw: 2.6 });
    box(ctx, 455, 700, 30, 46, 8, '#fff7e8', { lw: 2.5, line: '#e4d2b4' });
    Art.flower(ctx, 470, 690, 0.7, '#ff8fb8', 'rose', 5);
    if (this.sprig) ING.leaf(ctx, 496, 688, 1.1);
    // The plate, within reach.
    const line = Visit.current();
    if (line && (v.phase === 'eating' || (v.phase === 'bill' && !this.view))) {
      const state = this.plateState(line);
      if (state !== 'empty' && this.chew <= 0) {
        // A soft ring that says "you can touch this".
        ctx.save();
        ctx.globalAlpha = 0.5 + Math.sin(Game.time * 3) * 0.2;
        ellipse(ctx, 800, 740, 136, 46);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#ffd34d';
        ctx.stroke();
        ctx.restore();
      }
      dishPicture(ctx, line.dish, 800, 720, 250, state);
      if (!this.lidOff && this.venue.ritual === 'lid' && line.serving.bites === 0) this.drawLid(ctx);
      if (line.serving.boxed) {
        box(ctx, 1000, 700, 116, 80, 14, '#ffe9a8', { lw: 3, line: '#c9a24a' });
        acornMark(ctx, 1058, 738, 0.52);
      }
      if (this.steamT > 0) dishSteam(ctx, 800, 660, 1);
    }
    this.plateAt = { x: 800, y: 720 };
  },

  // The Noodle Nook's own ritual: a lid to lift.
  drawLid(ctx) {
    ctx.save();
    ctx.translate(800, 712);
    ctx.beginPath();
    ctx.arc(0, 28, 118, Math.PI, 0);
    paint(ctx, '#d9e9e6', -92, 28, { lw: 4, line: '#7fa8a0' });
    circle(ctx, 0, -84, 14);
    paint(ctx, '#ffd34d', -98, -70, { lw: 3, line: '#c9a24a' });
    ctx.restore();
    drawText(ctx, 'Lift the lid!', 800, 598, 28, { color: '#2f6f5e', stroke: '#fff', sw: 0.32 });
  },

  // The kitchen pass, with the cook and the dish on its way.
  drawPass(ctx) {
    const ven = this.venue, p = clamp(this.cookT / 9, 0, 1), line = Visit.current() || Visit.get().order.at(-1);
    box(ctx, 120, 300, 360, 250, 20, shade(ven.wood, -0.05), { lw: 4 });
    box(ctx, 140, 320, 320, 190, 14, '#ffe9c4', { lw: 3, line: shade(ven.wood, -0.2) });
    awning(ctx, 116, 268, 368, 48, ven.awning);
    ctx.save();
    rr(ctx, 140, 320, 320, 190, 14);
    ctx.clip();
    // The cook, stirring behind the pass.
    staffHamster(ctx, { ...ven.host, id: 'cook' }, 230, 500, 180, { pose: 'cook', facing: 1, t: Game.time * 1.4 });
    if (line) {
      const y = lerp(470, 420, Ease.out(p));
      dishPicture(ctx, line.dish, 380, y, 120, 'full');
      if (p > 0.5) dishSteam(ctx, 380, y - 50, 0.5);
    }
    ctx.restore();
    // How far along it is, as a filling acorn rather than a countdown.
    box(ctx, 160, 524, 280, 18, 9, '#efe4d2', { lw: 0 });
    box(ctx, 160, 524, 280 * p, 18, 9, '#7ed99a', { lw: 0 });
    acornMark(ctx, 160 + 280 * p, 533, 0.4);
  },

  // A placemat to color in while the food cooks.
  drawPlacemat(ctx) {
    ctx.fillStyle = 'rgba(60,48,40,.3)';
    ctx.fillRect(0, 0, W, H);
    card(ctx, 300, 200, 1000, 520, { color: '#fffdf4', r: 32 });
    drawText(ctx, 'Color the placemat', 800, 252, 30, { color: '#7b6a8f' });
    const cells = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = 400 + c * 200, y = 310 + r * 180, i = r * 4 + c;
      const col = this.placemat[i];
      circle(ctx, x + 70, y + 70, 62);
      paint(ctx, col || '#f3ecf8', y, y + 140, { lw: 3, line: '#d9cfe6' });
      if (!col) {
        acornMark(ctx, x + 70, y + 76, 0.8, { cap: '#e3d8ea', nut: '#f3ecf8' });
      } else acornMark(ctx, x + 70, y + 76, 0.8);
      cells.push({ i, x: x + 70, y: y + 70 });
    }
    this.matCells = cells;
    drawText(ctx, 'Tap an acorn to paint it', 800, 666, 24, { color: '#7b6a8f' });
  },

  // ------------------------------------------------------------- the menu

  // Up to three big choices on a spread, each one a picture.
  spread() {
    const ven = this.venue;
    return ven.dishes.slice(0, 3);
  },

  drawMenu(ctx) {
    const ven = this.venue;
    ctx.fillStyle = 'rgba(60,48,40,.32)';
    ctx.fillRect(0, 0, W, H);
    // An open book, two pages, a ribbon down the spine.
    card(ctx, 150, 180, 1300, 600, { color: '#fffdf4', r: 34 });
    box(ctx, 790, 190, 20, 580, 10, shade(ven.wood, 0.1), { lw: 2 });
    box(ctx, 150, 180, 1300, 78, 34, ven.awning, { lw: 0 });
    drawText(ctx, `${ven.name} — what would you like?`, 800, 221, 30, { color: '#ffffff', stroke: shade(ven.awning, -0.3), sw: 0.12 });
    const ids = this.spread(), cards = [];
    ids.forEach((id, i) => {
      const d = DISHES[id], x = 220 + i * 400, y = 300, price = Visit.price(id);
      const afford = Visit.affordable(id);
      card(ctx, x, y, 360, 400, { color: afford ? '#ffffff' : '#f3ecf8', r: 26, alpha: afford ? 1 : 0.75 });
      dishPicture(ctx, id, x + 180, y + 150, 250, 'full');
      drawText(ctx, d.name, x + 180, y + 258, 30, { color: PAL.ink, maxW: 330 });
      // What is in it, as little pictures.
      d.ings.forEach((ing, k) => {
        const ix = x + 90 + k * 60;
        circle(ctx, ix, y + 312, 26);
        paint(ctx, '#fff7e8', y + 286, y + 338, { lw: 2.2, line: '#e8d9bd' });
        ING[ing]?.(ctx, ix, y + 312, 0.8);
      });
      if (price === 0) drawText(ctx, 'Free today!', x + 180, y + 368, 26, { color: '#3f9e6a' });
      else coinDots(ctx, x + 180, y + 368, price, { size: 30, gap: 8, dim: !afford });
      if (Visit.isFavorite(id)) {
        heartPath(ctx, x + 322, y + 40, 20);
        paint(ctx, '#ff6f9c', y + 20, y + 60, { lw: 2.4 });
      }
      cards.push({ id, x, y, w: 360, h: 400 });
    });
    this.menuCards = cards;
    drawText(ctx, `In my purse: ${Purse.available()} coin${Purse.available() === 1 ? '' : 's'}`, 800, 744, 24, { color: '#7b6a8f' });
  },

  openMenu() {
    Visit.phase('ordering');
    this.view = 'menu';
    this.rebuild();
    Snd.page();
    sayLine(this, 'What would you like to eat?');
  },

  openDish(id) {
    this.pick = id;
    this.view = 'dish';
    this.rebuild();
    Snd.tap();
    sayLine(this, `${DISHES[id].name}. ${DISHES[id].say}`);
  },

  drawDish(ctx) {
    const d = DISHES[this.pick], price = Visit.price(d.id);
    ctx.fillStyle = 'rgba(60,48,40,.34)';
    ctx.fillRect(0, 0, W, H);
    card(ctx, 260, 190, 1080, 520, { color: '#fffdf4', r: 36 });
    dishPicture(ctx, d.id, 560, 450, 330, 'full');
    drawText(ctx, d.name, 1010, 300, 40, { color: PAL.ink });
    d.ings.forEach((ing, i) => {
      const ix = 880 + i * 90;
      circle(ctx, ix, 390, 36);
      paint(ctx, '#fff7e8', 354, 426, { lw: 2.4, line: '#e8d9bd' });
      ING[ing]?.(ctx, ix, 390, 1.05);
    });
    if (price === 0) drawText(ctx, 'The house dish — free today!', 1010, 490, 26, { color: '#3f9e6a' });
    else {
      coinDots(ctx, 1010, 486, price, { size: 34, gap: 10 });
      drawText(ctx, `My purse: ${Purse.available()}  →  after: ${Purse.available() - price}`, 1010, 548, 24, { color: '#7b6a8f' });
    }
  },

  confirmPick() {
    const id = this.pick;
    if (!id || !Visit.affordable(id)) {
      Snd.hmm();
      sayLine(this, 'That one costs more coins than we have — the house dish is free today!');
      return;
    }
    const line = Visit.order(id);
    if (!line) return;
    this.view = 'repeat';
    this.rebuild();
    Snd.ding(2);
    sayLine(this, `${this.venue.server.name} says: one ${DISHES[id].name}. Is that right?`);
  },

  // The server reads the order back as pictures.
  drawRepeat(ctx) {
    const v = Visit.get();
    ctx.fillStyle = 'rgba(60,48,40,.3)';
    ctx.fillRect(0, 0, W, H);
    card(ctx, 360, 230, 880, 460, { color: '#fffdf4', r: 36 });
    drawText(ctx, 'Your order', 800, 288, 30, { color: '#7b6a8f' });
    const lines = v.order.filter(l => !l.arrived);
    lines.forEach((l, i) => {
      const x = 800 + (i - (lines.length - 1) / 2) * 300;
      dishPicture(ctx, l.dish, x, 470, 230, 'full');
      coinDots(ctx, x, 560, l.price, { size: 26, gap: 7 });
    });
    drawText(ctx, `Altogether: ${Visit.total()} coin${Visit.total() === 1 ? '' : 's'} · my purse: ${Purse.coins()}`, 800, 640, 26, { color: PAL.ink });
  },

  changeOrder() {
    const v = Visit.get();
    // Take the unserved lines back off the bill, then open the menu again.
    v.order = v.order.filter(l => l.arrived);
    Purse.reserve(Visit.total());
    Save.mark();
    Snd.soft();
    this.openMenu();
  },

  toKitchen() {
    this.phaseTo('cooking');
    this.cookT = 0;
    Snd.whoosh();
    sayLine(this, `${this.venue.server.name} takes the order to the kitchen. You can watch the cook!`);
  },

  tuckSprig() {
    this.sprig = true;
    Snd.sparkle();
    FX.sparkle(496, 688, 6);
    this.rebuild();
    sayLine(this, 'A sprig for the vase — that is how the bistro says hello.');
  },

  // The dish arrives — and only once Hammy is at the table to receive it.
  serveFood() {
    const v = Visit.get();
    const line = v.order.find(l => !l.arrived);
    if (!line) return this.phaseTo('eating');
    line.arrived = true;
    Save.mark();
    this.phaseTo('eating');
    this.steamT = 6;
    this.lidOff = this.venue.ritual !== 'lid';
    Snd.ding(1);
    FX.sparkle(800, 680, 8);
    sayLine(this, this.venue.ritual === 'lid'
      ? 'Here it comes! Lift the lid and see.'
      : `One ${DISHES[line.dish].name}! Tap the food to take a bite.`);
  },

  // ------------------------------------------------------------- eating

  takeBite() {
    const v = Visit.get(), line = Visit.current();
    if (!line) return;
    if (!this.lidOff) {
      this.lidOff = true;
      Snd.pop();
      this.steamT = 5;
      FX.sparkle(800, 650, 10);
      sayLine(this, `A ${DISHES[line.dish].name}! Tap the food to take a bite.`);
      return;
    }
    if (this.plateState(line) === 'empty') {
      sayLine(this, 'All gone! Would you like more, or shall we ask for the bill?');
      return;
    }
    const counted = Visit.bite(line);
    this.chew = 1.1;
    Snd.munch();
    FX.add({ kind: 'dot', x: 800 + rand(-20, 20), y: 650, vy: rand(-120, -40), vx: rand(-80, 80), g: 400, life: 0.6, size: 5, color: DISHES[line.dish].color });
    UI.updateHud(true);
    if (counted) {
      Speech.say(pick(['Yummy!', 'Mmm, so good!', 'Delicious!']));
      if (Fullness.atCap()) setTimeout(() => sayLine(this, Fullness.capLine()), 900);
    } else Speech.say(pick(['Nom nom nom!', 'Tasty!', 'Mmm!']), { interrupt: false });
    this.rebuild();
  },

  orderMore() {
    // A fresh helping is a new serving — and a new line on the bill.
    this.openMenu();
    sayLine(this, 'Another helping? Choose what you would like.');
  },

  boxUp() {
    const line = Visit.current();
    if (!line || !Visit.boxUp(line)) return;
    Snd.soft();
    FX.sparkle(1058, 720, 6);
    this.rebuild();
    sayLine(this, 'Boxed up to take home — nothing wasted!');
  },

  allDone() {
    this.phaseTo('bill');
    sayLine(this, 'All done! Ask the server for the bill when you are ready.');
  },

  // --------------------------------------------------------------- bill

  openReceipt() {
    const v = Visit.get();
    if (!v.order.length) return this.leave();
    Visit.phase('bill');
    this.view = 'receipt';
    // A tip only ever within this venue's rules and this purse's means.
    const tips = Visit.tipRange();
    this.tip = tips.includes(this.tip) ? this.tip : 0;
    this.matched = [];
    this.matchPick = null;
    this.receiptLines = shuffle(v.order.map((l, i) => ({ i, dish: l.dish, price: l.price })));
    this.rebuild();
    Snd.page();
    sayLine(this, 'Here is the bill. Can you match each dish to its picture?');
  },

  drawReceipt(ctx) {
    const v = Visit.get(), ven = this.venue;
    ctx.fillStyle = 'rgba(60,48,40,.34)';
    ctx.fillRect(0, 0, W, H);
    card(ctx, 180, 192, 1240, 586, { color: '#fffdf4', r: 36 });
    drawText(ctx, 'What we ate', 420, 234, 28, { color: '#7b6a8f' });
    drawText(ctx, 'The bill', 1060, 234, 28, { color: '#7b6a8f' });
    // The dishes eaten, on the left.
    const picks = [];
    v.order.forEach((l, i) => {
      const y = 276 + i * 152, done = this.matched.includes(i);
      card(ctx, 300, y, 240, 130, { color: done ? '#d9f8e1' : this.matchPick === i ? '#fff3b8' : '#ffffff', glow: this.matchPick === i, r: 20 });
      dishPicture(ctx, l.dish, 420, y + 80, 170, done ? 'empty' : 'full');
      picks.push({ i, x: 300, y, w: 240, h: 130 });
    });
    this.receiptPicks = picks;
    // The receipt itself, with its torn edge and the acorn watermark.
    const rx = 860, ry = 256;
    box(ctx, rx, ry, 400, 390, 10, '#ffffff', { lw: 2.6, line: '#e4d2b4' });
    ctx.save();
    ctx.globalAlpha = 0.16;
    acornMark(ctx, rx + 200, ry + 214, 2.6, { cap: '#e8dccb', nut: '#f3ead9' });
    ctx.restore();
    const slots = [];
    this.receiptLines.forEach((rl, k) => {
      const y = ry + 30 + k * 78, done = this.matched.includes(rl.i);
      box(ctx, rx + 16, y, 368, 66, 10, done ? '#eafbf0' : '#fffdf4', { lw: 2, line: done ? '#9ad9b4' : '#eadfc8' });
      dishPicture(ctx, rl.dish, rx + 70, y + 40, 86, 'full');
      coinDots(ctx, rx + 250, y + 33, rl.price, { size: 22, gap: 6 });
      slots.push({ i: rl.i, x: rx + 16, y, w: 368, h: 66 });
    });
    this.receiptSlots = slots;
    const total = Visit.total(), tip = this.tip || 0;
    ctx.strokeStyle = '#e4d2b4';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(rx + 16, ry + 258);
    ctx.lineTo(rx + 384, ry + 258);
    ctx.stroke();
    ctx.setLineDash([]);
    drawText(ctx, 'Food', rx + 30, ry + 286, 24, { align: 'left', color: PAL.ink });
    drawText(ctx, `${total}`, rx + 370, ry + 286, 24, { align: 'right', color: PAL.ink });
    if (ven.tipping) {
      drawText(ctx, 'Thank you', rx + 30, ry + 318, 24, { align: 'left', color: PAL.ink });
      drawText(ctx, `${tip}`, rx + 370, ry + 318, 24, { align: 'right', color: PAL.ink });
    }
    drawText(ctx, 'Altogether', rx + 30, ry + 356, 28, { align: 'left', color: '#b5493f' });
    drawText(ctx, `${total + tip}`, rx + 370, ry + 356, 28, { align: 'right', color: '#b5493f' });
    if (this.matched.length < v.order.length) {
      drawText(ctx, 'Tap a dish, then find it on the bill', 800, 742, 26, { color: '#7b6a8f' });
    } else if (ven.tipping) {
      drawText(ctx, 'A thank-you for the server?', 620, 684, 24, { color: '#7b6a8f' });
    }
  },

  tapReceipt(p) {
    const pick = (this.receiptPicks || []).find(c => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h);
    if (pick && !this.matched.includes(pick.i)) {
      this.matchPick = pick.i;
      Snd.tap();
      Speech.say(DISHES[Visit.get().order[pick.i].dish].name);
      return true;
    }
    const slot = (this.receiptSlots || []).find(c => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h);
    if (slot) {
      if (this.matchPick === null || this.matchPick === undefined) {
        Speech.say('Tap a dish first, then find it on the bill.');
        return true;
      }
      if (slot.i === this.matchPick) {
        this.matched.push(slot.i);
        this.matchPick = null;
        Snd.ding(this.matched.length);
        FX.stars(slot.x + 180, slot.y + 30, 6);
        if (this.matched.length >= Visit.get().order.length) {
          sayLine(this, this.venue.tipping
            ? 'All matched! Would you like to add a thank-you coin?'
            : 'All matched! Shall we pay?');
        }
        this.rebuild();
      } else {
        Snd.hmm();
        FX.text(slot.x + 180, slot.y, 'Not that one!', '#7cc6ff', 30);
      }
      return true;
    }
    return false;
  },

  // -------------------------------------------------------------- paying

  openTray() {
    this.view = null;
    Visit.phase('paying');
    this.tray = 0;
    this.change = 0;
    this.rebuild();
    Snd.soft();
    sayLine(this, `${this.due()} coin${this.due() === 1 ? '' : 's'}, please. Pop them on the tray — or let me count.`);
  },

  // The coins in the purse and the tray they go onto. Tapping a coin sends
  // it to the tray, dragging does the same thing more slowly, and the
  // counting can always be done for you.
  drawTray(ctx) {
    const due = this.due(), enough = this.tray >= due;
    ctx.fillStyle = 'rgba(60,48,40,.34)';
    ctx.fillRect(0, 0, W, H);
    card(ctx, 300, 192, 1000, 500, { color: '#fffdf4', r: 36 });
    drawText(ctx, 'Paying the bill', 800, 246, 32, { color: '#7b6a8f' });
    // The tray itself.
    ellipse(ctx, 800, 390, 230, 74);
    paint(ctx, '#e8c98a', 316, 464, { lw: 4, line: '#a8723f' });
    ellipse(ctx, 800, 382, 198, 58);
    paint(ctx, '#fff3e0', 324, 440, { lw: 2.6, line: '#d7b98a' });
    acornMark(ctx, 800, 384, 0.8, { cap: '#f1e2c9', nut: '#fdf6ea' });
    for (let i = 0; i < this.tray; i++) {
      const a = i / Math.max(1, this.tray) * TAU;
      drawCoin(ctx, 800 + Math.cos(a) * Math.min(72, 18 * this.tray), 380 + Math.sin(a) * 24, 28);
    }
    drawText(ctx, `${this.tray} of ${due}`, 800, 482, 30, { color: enough ? '#3f9e6a' : PAL.ink });
    // The purse, with coins to pick up.
    const left = Purse.coins() - this.tray;
    drawText(ctx, 'My coins', 800, 548, 24, { color: '#7b6a8f' });
    this.coinSpots = [];
    const x0 = 800 - (Math.max(left, 1) - 1) * 36;
    for (let i = 0; i < left; i++) {
      const x = x0 + i * 72, y = 612;
      drawCoin(ctx, x, y, 30, { lifted: this.drag?.i === i });
      this.coinSpots.push({ i, x, y });
    }
    if (!left) drawText(ctx, 'The purse is empty', 800, 612, 24, { color: '#a89bb8' });
    if (this.drag) drawCoin(ctx, this.drag.x, this.drag.y, 32, { lifted: true });
    if (this.change > 0) drawText(ctx, `Change: ${this.change}`, 800, 664, 26, { color: '#3f9e6a' });
    this.trayAt = { x: 800, y: 386, r: 230 };
  },

  countForMe() {
    const due = this.due();
    this.tray = Math.min(Purse.coins(), due);
    Snd.sparkle();
    this.rebuild();
    sayLine(this, `${this.tray} coin${this.tray === 1 ? '' : 's'} counted out. Tap Pay when you are ready.`);
  },

  payCoins() {
    if (this.tray < this.due()) return;
    this.change = this.tray - this.due();
    this.settleUp();
  },

  payCard() {
    this.tray = this.due();
    this.change = 0;
    Snd.ding(3);
    this.settleUp();
  },

  // The one place money changes hands. A second tap lands here too and is
  // turned away, so nothing is ever paid twice.
  settleUp() {
    const r = Visit.settle(this.tip || 0);
    if (!r.ok) {
      if (r.already) sayLine(this, 'This bill is already paid. Thank you!');
      this.rebuild();
      return;
    }
    this.stamped = true;
    Snd.fanfare();
    FX.confetti(40);
    UI.updateHud(true);
    this.rebuild();
    sayLine(this, `Paid, thank you! ${r.left} coin${r.left === 1 ? '' : 's'} left in the purse.`);
    Speech.say('Thanks for visiting!', { interrupt: false, who: 'dad' });
  },

  // The receipt, stamped paid with the venue's own mark.
  drawPaidReceipt(ctx) {
    const v = Visit.get(), ven = this.venue;
    const boxed = S.restaurant.leftovers.length;
    const h = 300 + v.order.length * 86 + (boxed ? 96 : 0);
    const y0 = 220;
    ctx.fillStyle = 'rgba(60,48,40,.28)';
    ctx.fillRect(0, 0, W, H);
    card(ctx, 520, y0, 560, h, { color: '#ffffff', r: 18 });
    drawText(ctx, ven.name, 800, y0 + 52, 30, { color: PAL.ink });
    drawText(ctx, 'Thanks for visiting!', 800, y0 + 92, 24, { color: '#7b6a8f' });
    ctx.strokeStyle = '#e4d2b4';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(556, y0 + 118);
    ctx.lineTo(1044, y0 + 118);
    ctx.stroke();
    ctx.setLineDash([]);
    v.order.forEach((l, i) => {
      const y = y0 + 150 + i * 86;
      dishPicture(ctx, l.dish, 640, y, 110, 'empty');
      coinDots(ctx, 900, y - 10, l.price, { size: 22, gap: 6 });
    });
    const ly = y0 + 150 + v.order.length * 86;
    if (boxed) {
      box(ctx, 580, ly - 32, 120, 72, 14, '#ffe9a8', { lw: 3, line: '#c9a24a' });
      acornMark(ctx, 640, ly + 2, 0.5);
      drawText(ctx, `${boxed} box to take home`, 880, ly + 4, 24, { color: '#7b6a8f' });
    }
    drawText(ctx, `Paid: ${v.paid} coin${v.paid === 1 ? '' : 's'}`, 800, y0 + h - 54, 30, { color: '#3f9e6a' });
    // The stamp: a sun for the café, a leaf for the bistro, an acorn for noodles.
    ctx.save();
    ctx.translate(980, y0 + h - 96);
    ctx.rotate(-0.25);
    ctx.globalAlpha = 0.85;
    circle(ctx, 0, 0, 58);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#e06a7a';
    ctx.stroke();
    if (ven.ritual === 'sun') Art.sun(ctx, 0, 0, 28);
    else if (ven.ritual === 'sprig') ING.leaf(ctx, 0, 0, 1.9);
    else acornMark(ctx, 0, 6, 1.5);
    ctx.restore();
  },

  leave() {
    const v = Visit.get();
    const ven = this.venue;
    if (v && Visit.owing()) return this.openReceipt();
    Visit.finish();
    Snd.whoosh();
    const text = `Thanks for visiting ${ven.name}!`;
    if (Activity.current) Activity.complete({ text, bonus: 1, mood: 'proud' });
    else {
      // The visit ran on its own (the activity was stopped): the same
      // rewards still land, so nothing depends on how it was started.
      const act = ACTS.restaurant;
      Needs.apply(act.effects);
      S.counts.restaurant = (S.counts.restaurant || 0) + 1;
      if (!S.today.done.includes('restaurant')) S.today.done.push('restaurant');
      Rewards.addStars(act.stars, { x: 800, y: 400 });
      Rewards.check(act);
      UI.flushRewards();
    }
    // Back out to the promenade, however the visit was started.
    Game.go('restaurant', { from: 'restaurant:table' });
  },

  goRestroom() {
    Game.go('restaurant:restroom', { from: 'restaurant:table' });
  },

  // --------------------------------------------------------------- input

  pointerDown(p) {
    this.wake();
    const v = Visit.get();
    if (!v) return;
    if (Btn.press(this.buttons || [], p)) return;
    if (tappedReplay(this, p)) return;
    if (this.view === 'menu') {
      const c = (this.menuCards || []).find(c => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h);
      if (c) return this.openDish(c.id);
      return;
    }
    if (this.view === 'dish') {
      if (dist(p.x, p.y, 560, 450) < 180) Speech.say(DISHES[this.pick].say);
      return;
    }
    if (this.view === 'receipt') return void this.tapReceipt(p);
    if (this.view === 'placemat') {
      const cell = (this.matCells || []).find(c => dist(p.x, p.y, c.x, c.y) < 64);
      if (cell) {
        this.placemat[cell.i] = pick(Object.values(COLORS));
        Snd.tap();
        FX.sparkle(cell.x, cell.y, 4);
      }
      return;
    }
    if (v.phase === 'paying' && !v.settled) {
      const c = (this.coinSpots || []).find(c => dist(p.x, p.y, c.x, c.y) < 36);
      if (c) {
        // A tap is the same as a drag: the coin hops onto the tray.
        this.drag = { i: c.i, x: c.x, y: c.y, from: c };
        return;
      }
    }
    // Things on the table: the plate, the napkin, the water.
    if (v.phase === 'eating' && dist(p.x, p.y, 800, 720) < 170) return this.takeBite();
    if (this.napkinAt && dist(p.x, p.y, this.napkinAt.x, this.napkinAt.y) < 80 && !this.napkin) {
      this.napkin = 1;
      Snd.soft();
      FX.sparkle(this.napkinAt.x, this.napkinAt.y, 4);
      sayLine(this, 'Napkin on your lap — ready to eat!');
      return;
    }
    if (this.waterAt && dist(p.x, p.y, this.waterAt.x, this.waterAt.y) < 80 && !this.water) {
      this.water = 1;
      Snd.splash();
      sayLine(this, 'Cool water, poured just for you. Water never fills your tummy!');
      return;
    }
    // Tapping the server asks for whatever comes next.
    if (p.x > 1320 && p.y > 480) {
      if (v.phase === 'eating') return this.allDone();
      if (v.phase === 'bill') return this.openReceipt();
      if (v.phase === 'seated') return this.openMenu();
    }
  },

  pointerMove(p) {
    if (this.drag) {
      this.drag.x = p.x;
      this.drag.y = p.y;
    }
    Game.canvasCursor(Btn.hit(this.buttons || [], p) ? 'pointer' : '');
  },

  pointerUp(p) {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    const t = this.trayAt || { x: 800, y: 386, r: 230 };
    const onTray = dist(p.x, p.y, t.x, t.y) < t.r || dist(d.x, d.y, t.x, t.y) < t.r;
    if (onTray || Math.abs(d.y - d.from.y) < 6) {
      if (this.tray < Purse.coins()) {
        this.tray++;
        Snd.ding(this.tray);
        this.rebuild();
        if (this.tray >= this.due()) sayLine(this, 'That is enough — tap Pay!');
      }
    }
  },

  wake() {
    this.idle = 0;
    if (this.hinted) {
      this.hinted = false;
      this.rebuild();
    }
  },

  key(e) {
    this.wake();
    if (e.code === 'Enter' || e.code === 'Space') {
      const b = (this.buttons || []).find(x => x.glow && !x.disabled) || (this.buttons || [])[0];
      if (b) {
        b.pressT = 0.12;
        Snd.click();
        b.onClick?.(b);
      }
      return true;
    }
    return false;
  },

  hammyPos() { return { x: 800, y: 420 }; },
});

// The plate and the tray are drawn after the buttons in one place, so the
// paying view can sit over the table without the table drawing over it.
const tableDraw = TableScene.draw;
TableScene.draw = function (ctx) {
  tableDraw.call(this, ctx);
  const v = Visit.get();
  if (!v) return;
  if (v.phase === 'paying' && !v.settled) this.drawTray(ctx);
  if (v.phase === 'paying' && v.settled) this.drawPaidReceipt(ctx);
  Btn.drawAll(ctx, this.buttons || [], 1 / 60);
  drawCaption(ctx, this, 96);
};

const tableUpdate = TableScene.update;
TableScene.update = function (dt) {
  if (this.chew > 0) this.chew -= dt;
  if (this.steamT > 0) this.steamT -= dt;
  tableUpdate.call(this, dt);
};

// ------------------------------------------------------------- restroom

// The restroom: available from arrival to departure, with big illustrated
// cues, nothing to read, no accidents and no fuss. The visit waits outside.
const WASH_STEPS = [
  { id: 'walk', label: 'Follow the paw prints', say: 'Follow the paw prints to the restroom.' },
  { id: 'door', label: 'Close the door', say: 'Close the stall door — privacy, please!' },
  { id: 'flush', label: 'Flush', say: 'All finished? Give it a flush!' },
  { id: 'wet', label: 'Wet your paws', say: 'Turn on the tap and wet your paws.' },
  { id: 'soap', label: 'Soap', say: 'One pump of soap.' },
  { id: 'rub', label: 'Rub, rub, rub', say: 'Rub, rub, rub — in between your fingers too!' },
  { id: 'rinse', label: 'Rinse', say: 'Rinse the bubbles away.' },
  { id: 'dry', label: 'Dry', say: 'Dry your paws on the towel.' },
  { id: 'back', label: 'Back to the table', say: 'All clean! Back to the table.' },
];

defineScene('restaurant:restroom', {
  sim: true,
  back: null,

  enter(params = {}) {
    this.from = params.from || 'restaurant:table';
    this.step = 0;
    this.t = 0;
    this.idle = 0;
    this.rub = 0;
    this.closed = false;
    Music.play('home');
    sayLine(this, WASH_STEPS[0].say);
  },

  cur() { return WASH_STEPS[this.step]; },

  update(dt) {
    this.t += dt;
    this.idle += dt;
  },

  draw(ctx) {
    const s = this.cur();
    // A clean, bright little room.
    ctx.fillStyle = tilePattern(ctx, '#f2fbff', '#dff1fb', 80);
    ctx.fillRect(0, 0, W, 640);
    ctx.fillStyle = tilePattern(ctx, '#ffffff', '#d9eef8', 60);
    ctx.fillRect(0, 630, W, H - 630);
    box(ctx, -10, 618, W + 20, 24, 0, '#ffffff', { lw: 3 });
    // The stall on the left: two panels, a gap under the door, and a door
    // that really closes.
    const sx = 110, sw = 400;
    box(ctx, sx - 14, 200, sw + 28, 26, 10, '#9ed4f0', { lw: 3, line: '#5fa6c8' });
    for (const px of [sx - 14, sx + sw - 14]) {
      box(ctx, px, 226, 28, 394, 8, '#bfe6ff', { lw: 3, line: '#5fa6c8' });
      box(ctx, px + 6, 600, 16, 40, 6, '#cfd8e0', { lw: 2 });
    }
    if (!this.closed) Props.toilet(ctx, sx + sw / 2, 600, 1.1, { lid: this.step > 2 });
    if (this.step >= 1) {
      const swing = this.closed ? 0 : 0.5;
      ctx.save();
      ctx.translate(sx + 8, 240);
      ctx.transform(1 - swing * 0.75, 0, 0, 1, 0, 0);
      box(ctx, 0, 0, sw - 16, 350, 12, this.closed ? '#8bc9b3' : '#d9f0ea', { lw: 3.5, line: '#5d9e95' });
      circle(ctx, sw - 56, 180, 9);
      paint(ctx, '#ffd34d', 171, 189, { lw: 2.4, line: '#c9a24a' });
      if (this.closed) {
        drawText(ctx, 'Privacy, please!', (sw - 16) / 2, 120, 28, { color: '#ffffff', stroke: '#4a7f6d', sw: 0.25 });
        acornMark(ctx, (sw - 16) / 2, 200, 1.2);
      }
      ctx.restore();
    }
    // The basin, the mirror and the towels.
    Props.bathSink(ctx, 1020, 560, 1.25);
    Props.mirror(ctx, 1020, 270, 250, 180);
    Props.towels(ctx, 1330, 330);
    restroomSign(ctx, 1470, 170, 1.1);
    // Paw prints leading in.
    for (let i = 0; i < 5; i++) {
      pawPrint(ctx, 640 + i * 80, 878 - (i % 2) * 22, 1.1, this.step === 0 ? 0.35 + 0.4 * Math.abs(Math.sin(Game.time * 2 - i * 0.5)) : 0.18);
    }
    // Hammy, at the stall or the basin.
    const atSink = this.step >= 3;
    const hx = this.closed && !atSink ? -300 : atSink ? 1150 : 620;
    drawHamster(ctx, hx, atSink ? 848 : 856, 224, {
      pose: atSink ? 'wash' : 'walk', mood: 'happy', facing: atSink ? -1 : 1, t: Game.time,
    });
    // Water, soap and bubbles at the basin.
    if (this.step === 3 || this.step === 6) {
      ctx.strokeStyle = 'rgba(140,205,245,.85)';
      ctx.lineWidth = 7;
      for (let i = 0; i < 6; i++) {
        const y = 500 + ((Game.time * 300 + i * 40) % 80);
        ctx.beginPath();
        ctx.moveTo(1020, y);
        ctx.lineTo(1018, y + 22);
        ctx.stroke();
      }
    }
    if (this.step === 4 || this.step === 5) {
      for (let i = 0; i < 8; i++) {
        const a = Game.time * 2 + i;
        circle(ctx, 1070 + Math.cos(a) * 64, 700 + Math.sin(a * 1.3) * 26, 9 + (i % 3) * 3);
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(160,210,255,.9)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    // One big step at a time, with its picture.
    const b = {
      x: W / 2 - 260, y: 760, w: 520, h: 104, color: '#7ed99a',
      emoji: ['🐾', '🚪', '🚽', '🚰', '🧼', '🫧', '🚿', '🧻', '🍽️'][this.step],
      label: s.label, size: 32, glow: this.idle > 8,
    };
    this.btn = b;
    Btn.draw(ctx, b);
    // How far along, as paw prints rather than a bar.
    for (let i = 0; i < WASH_STEPS.length; i++) {
      pawPrint(ctx, 176 + i * 62, 694, 1, i <= this.step ? 0.85 : 0.22);
    }
    drawCaption(ctx, this, 96);
  },

  next() {
    const s = this.cur();
    this.idle = 0;
    if (s.id === 'door') this.closed = true;
    if (s.id === 'flush') Snd.flush();
    if (s.id === 'wet' || s.id === 'rinse') Snd.splash();
    if (s.id === 'soap') Snd.pop();
    if (s.id === 'rub') {
      Snd.noise(0.3, { freq: 2600, type: 'bandpass', vol: 0.12 });
      FX.bubbles(1070, 700, 6, 60);
    }
    if (s.id === 'dry') Snd.soft();
    if (s.id === 'back') {
      // Nothing about the visit changed while Hammy was away.
      Needs.apply({ bladder: 100, hygiene: 12 });
      UI.updateHud(true);
      Snd.sparkle();
      Game.go(this.from, { returnPos: null });
      return;
    }
    this.step++;
    if (this.step === 3) this.closed = false;
    sayLine(this, this.cur().say);
  },

  pointerDown(p) {
    this.idle = 0;
    if (tappedReplay(this, p)) return;
    const b = this.btn;
    if (b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h + 6) {
      b.pressT = 0.12;
      Snd.click();
      this.next();
    }
  },

  key(e) {
    if (e.code === 'Enter' || e.code === 'Space') {
      this.next();
      return true;
    }
    return false;
  },

  hammyPos() { return { x: 1000, y: 600 }; },
});
