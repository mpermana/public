// A restaurant visit, in three connected views at Hammy's eye level:
//
//   restaurant          the promenade outside, with the glass display cases
//   restaurant:inside   the host's stand, the aisle and the booths
//   restaurant:table    the table itself: menu, meal, bill and paying
//
// plus restaurant:restroom, a detour that can be taken from arrival through to
// departure without losing the ticket, the seat, the dish, the remaining
// bites, the bill or the payment stage.
//
// The rules of the visit live in js/restaurant.js and the pictures in
// js/restaurant-art.js; this file is the staging and the interactions.

// Some children (and grown-ups) would rather the camera did not fly about.
const reduceMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function goZoom(id, params, rect) {
  Game.go(id, params, { zoom: reduceMotion() ? null : rect });
}

// The line the room is saying right now, as both speech and a caption.
function sayLine(scene, text, { speak = true } = {}) {
  scene.line = text;
  scene.lineT = 0;
  if (speak) Speech.say(text);
}

// The caption band, with a button to hear the line again.
function drawCaption(ctx, scene, y = 96) {
  if (!scene.line) return;
  const lines = wrapLines(ctx, scene.line, 820, 30);
  const w = 900, h = lines.length * 38 + 30;
  ctx.save();
  ctx.shadowColor = 'rgba(74,58,92,.22)';
  ctx.shadowBlur = 12;
  rr(ctx, W / 2 - w / 2, y, w, h, 26);
  ctx.fillStyle = 'rgba(255,252,245,.96)';
  ctx.fill();
  ctx.restore();
  lines.forEach((l, i) => drawText(ctx, l, W / 2 + 24, y + 30 + i * 38, 30));
  circle(ctx, W / 2 - w / 2 + 44, y + h / 2, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  drawEmoji(ctx, '🔊', W / 2 - w / 2 + 44, y + h / 2, 32);
  scene.replayAt = { x: W / 2 - w / 2 + 44, y: y + h / 2 };
}

function tappedReplay(scene, p) {
  const r = scene.replayAt;
  if (r && dist(p.x, p.y, r.x, r.y) < 40 && scene.line) {
    Speech.say(scene.line);
    return true;
  }
  return false;
}

// What is in the purse, shown before anything is chosen. The row is sized
// for the label and five coins, so it never reflows as coins are spent.
function drawPurse(ctx, x, y, { label = 'My coins' } = {}) {
  const n = Math.min(Purse.available(), 5);
  box(ctx, x - 170, y - 34, 340, 68, 34, '#fffdf4', { lw: 3, line: '#e8d9bd' });
  drawText(ctx, label, x - 148, y, 22, { align: 'left', color: '#7b6a8f' });
  coinDots(ctx, x + 64, y, n, { size: 26, gap: 7, slots: 5 });
  return { x, y, w: 340, h: 68 };
}

// Hammy's tummy, in the same picture language as the HUD meter: a base bar
// that fills to comfortably full, then a separate striped extension whose
// slot is always reserved, so nothing on the row ever moves.
function drawTummy(ctx, x, y) {
  const v = Fullness.value(), over = Fullness.over(), room = Math.max(1, Fullness.cap() - 100);
  box(ctx, x - 170, y - 28, 340, 56, 28, '#fffdf4', { lw: 2.6, line: '#e8d9bd' });
  drawEmoji(ctx, '🍎', x - 142, y, 30);
  const bw = 146, bx = x - 118, ew = 52, ex = bx + bw + 8;
  box(ctx, bx, y - 12, bw, 24, 12, '#eee3f3', { lw: 0 });
  box(ctx, bx, y - 12, bw * Math.min(100, v) / 100, 24, 12, Needs.color(Math.min(100, v)), { lw: 0 });
  // The extension slot: an outline when empty, stripes as it fills.
  box(ctx, ex, y - 12, ew, 24, 12, '#fdf4e6', { lw: 2, line: '#e8d9bd' });
  if (over > 0) {
    ctx.save();
    rr(ctx, ex, y - 12, Math.max(10, ew * over / room), 24, 12);
    ctx.clip();
    for (let i = -2; i < 14; i++) {
      ctx.fillStyle = i % 2 ? '#ffe2b0' : '#ffb86b';
      ctx.save();
      ctx.translate(ex + i * 8, y);
      ctx.rotate(-0.4);
      ctx.fillRect(0, -22, 5, 44);
      ctx.restore();
    }
    ctx.restore();
  }
  drawText(ctx, over > 0 ? `${Math.round(v)}%` : '', x + 132, y, 20, { color: '#c9762a' });
}

// ------------------------------------------------------------- storefronts

// Where each venue stands along the promenade.
const STOREFRONTS = [
  { venue: 'acorn', x: 300 },
  { venue: 'noodle', x: 800 },
  { venue: 'garden', x: 1300 },
];

// One storefront: the glass case and the inviting doorway framed together.
function drawStorefront(g, venue, x) {
  const v = VENUE[venue], top = 286, base = 668;
  groundShadow(g, x, base + 8, 230, 22, 0.12);
  // The building
  box(g, x - 212, top + 54, 424, base - top - 54, 20, v.wall, { lw: 4, line: shade(v.wood, -0.2) });
  // Roof line and awning
  box(g, x - 224, top + 30, 448, 32, 14, v.wood, { lw: 3.5 });
  awning(g, x - 206, top - 10, 412, 58, v.awning);
  // The hanging emblem board
  box(g, x - 3, top - 66, 6, 60, 3, shade(v.wood, -0.25), { lw: 2 });
  circle(g, x, top - 96, 42);
  paint(g, '#fff7e8', top - 138, top - 54, { lw: 4, line: v.wood });
  acornMark(g, x, top - 96, 1.1, { leaves: true });

  // Glass display case on the left of the door, at a child's eye level.
  const cx = x - 108, cy = 470;
  box(g, cx - 96, cy + 64, 192, 72, 14, v.wood, { lw: 3.5 });
  acornMark(g, cx, cy + 100, 0.7);
  g.save();
  ctx_clipDome(g, cx, cy, 100, 108);
  g.fillStyle = '#fff9ee';
  g.fillRect(cx - 100, cy - 110, 200, 180);
  // Cake stands inside (the dishes themselves are drawn live).
  for (const dx of [-52, 0, 52]) {
    box(g, cx + dx - 4, cy + 14, 8, 30, 3, '#e8c98a', { lw: 1.6 });
    ellipse(g, cx + dx, cy + 46, 26, 7);
    paint(g, '#ffd6e5', cy + 39, cy + 53, { lw: 1.6 });
  }
  g.restore();
  // The glass itself
  ctx_domePath(g, cx, cy, 100, 108);
  g.lineWidth = 5;
  g.strokeStyle = 'rgba(160,190,205,.85)';
  g.stroke();
  g.fillStyle = 'rgba(214,240,255,.22)';
  g.fill();

  // Flower box under the case.
  box(g, cx - 104, cy + 130, 208, 46, 12, v.wood, { lw: 3 });
  for (let i = 0; i < 5; i++) {
    Art.flower(g, cx - 80 + i * 40, cy + 126, 0.85, ['#ff6b6b', '#ffffff', '#ff8fb8'][i % 3], ['tulip', 'daisy', 'rose'][i % 3], i);
  }

  // The doorway: open, warm and wide.
  const dx0 = x + 60;
  box(g, dx0 - 6, 372, 132, 300, 16, shade(v.wood, -0.1), { lw: 3.5 });
  box(g, dx0 + 2, 380, 116, 288, 12, '#9fd8d0', { lw: 3, line: '#5d9e95' });
  g.save();
  rr(g, dx0 + 10, 392, 100, 120, 10);
  g.clip();
  g.fillStyle = '#ffe9c4';
  g.fillRect(dx0, 380, 130, 140);
  g.fillStyle = 'rgba(255,200,120,.5)';
  g.fillRect(dx0, 460, 130, 60);
  g.restore();
  rr(g, dx0 + 10, 392, 100, 120, 10);
  g.lineWidth = 3;
  g.strokeStyle = '#5d9e95';
  g.stroke();
  circle(g, dx0 + 100, 530, 7);
  paint(g, '#ffd34d', 520, 540, { lw: 2 });
  // Lantern beside the door
  box(g, dx0 + 140, 368, 7, 40, 3, shade(v.wood, -0.3), { lw: 2 });
  box(g, dx0 + 128, 404, 32, 40, 8, '#ffe9a8', { lw: 2.5, line: '#c9a24a' });
  // Doormat with the emblem
  ellipse(g, dx0 + 60, 686, 92, 22);
  paint(g, '#9ad97f', 666, 706, { lw: 3 });
  acornMark(g, dx0 + 60, 682, 0.55);
  // Cobbles in front of the case
  for (let i = 0; i < 7; i++) {
    ellipse(g, cx - 90 + i * 30, 690 + (i % 2) * 10, 17, 9);
    paint(g, '#e9e2d6', 680, 700, { lw: 1.6 });
  }
}

// The rounded glass dome of a display case.
function ctx_domePath(g, x, y, rx, h) {
  g.beginPath();
  g.moveTo(x - rx, y + h * 0.6);
  g.lineTo(x - rx, y - h * 0.1);
  g.quadraticCurveTo(x - rx, y - h, x, y - h);
  g.quadraticCurveTo(x + rx, y - h, x + rx, y - h * 0.1);
  g.lineTo(x + rx, y + h * 0.6);
  g.closePath();
}
function ctx_clipDome(g, x, y, rx, h) {
  ctx_domePath(g, x, y, rx, h);
  g.clip();
}

// --------------------------------------------------------- the promenade

const Promenade = makeLocation({
  // The sun sits in the gap between two shopfronts, clear of their signs.
  id: 'restaurant', title: 'Restaurants', music: 'village', outdoor: true, hamSize: 150, sunX: 0.66,
  walk: [{ x: 40, y: 672, w: 1520, h: 200 }],
  blocks: [],
  start: { x: 800, y: 790 },
  acts: ['restaurant'],
  spots: Object.fromEntries(STOREFRONTS.flatMap(({ venue, x }) => {
    const v = VENUE[venue];
    return [
      [`case_${venue}`, {
        name: `${v.name} window`, venue, kind: 'case', x: x - 108, y: 740,
        hit: { x: x - 208, y: 360, w: 200, h: 300 }, badgeAt: { x: x - 108, y: 592 },
        fiddle: { icon: '🍰' },
      }],
      [`door_${venue}`, {
        name: v.name, venue, kind: 'door', x: x + 120, y: 740,
        hit: { x: x + 54, y: 366, w: 146, h: 300 }, badgeAt: { x: x + 120, y: 592 },
        acts: ['restaurant'], alwaysAsk: true,
      }],
    ];
  })),
  family: { mom: { x: 150, y: 800, facing: 1 }, dad: { x: 1480, y: 790, facing: -1 } },

  drawBack(g) {
    // Sunny seaside: sky and水 behind, promenade in front.
    g.fillStyle = '#c4ecaa';
    ellipse(g, 200, 300, 460, 90);
    g.fill();
    g.fillStyle = '#b4e49c';
    ellipse(g, 1400, 310, 520, 100);
    g.fill();
    // The sea along the back, with the lighthouse from the concept.
    g.fillStyle = '#8ad9f5';
    g.fillRect(0, 250, W, 70);
    for (let i = 0; i < 26; i++) {
      ellipse(g, (i * 71) % W, 262 + (i % 3) * 14, 26, 5);
      g.fillStyle = 'rgba(255,255,255,.6)';
      g.fill();
      g.fillStyle = '#8ad9f5';
    }
    // The lighthouse from the concept art, in from the edge.
    box(g, 1430, 120, 46, 140, 10, '#fff7e8', { lw: 3, line: '#d7a768' });
    for (const by of [150, 200]) {
      box(g, 1430, by, 46, 24, 0, '#ff9b8f', { lw: 0 });
    }
    box(g, 1424, 96, 58, 26, 8, '#ff9b8f', { lw: 3 });
    circle(g, 1453, 86, 9);
    paint(g, '#ffe9a8', 77, 95, { lw: 2.4, line: '#c9a24a' });
    // Promenade paving
    g.fillStyle = tilePattern(g, '#fdf1dc', '#f3e2c4', 56);
    g.fillRect(0, 656, W, H - 656);
    box(g, -10, 648, W + 20, 20, 0, '#ffffff', { lw: 3 });
    for (const { venue, x } of STOREFRONTS) drawStorefront(g, venue, x);
    // Palms and benches along the front.
    Art.tree(g, 560, 700, 0.75, { kind: 'pine', seed: 4 });
    Art.tree(g, 1060, 704, 0.7, { kind: 'pine', seed: 9 });
    // Benches to the sides, clear of the middle where Hammy arrives.
    Art.bench(g, 240, 856, 0.9);
    Art.bench(g, 1380, 856, 0.9);
  },

  drawDyn(ctx) {
    // The dishes behind the glass, turning slowly, each catching a glint.
    for (const { venue, x } of STOREFRONTS) {
      const v = VENUE[venue], cx = x - 108, cy = 470;
      v.dishes.forEach((id, i) => {
        const dx = [-52, 0, 52][i], t = Game.time * 0.6 + i * 2;
        ctx.save();
        ctx.translate(cx + dx, cy + 30);
        ctx.scale(0.92 + Math.sin(t) * 0.04, 1);
        dishPicture(ctx, id, 0, 0, 74, 'full');
        ctx.restore();
        if (Visit.isFavorite(id)) {
          heartPath(ctx, cx + dx + 22, cy + 4, 11);
          paint(ctx, '#ff6f9c', cy - 6, cy + 14, { lw: 2 });
        }
      });
      // A glint sliding across the glass.
      ctx.save();
      ctx_clipDome(ctx, cx, cy, 100, 108);
      const gx = cx - 110 + ((Game.time * 70 + x) % 320);
      const gg = ctx.createLinearGradient(gx - 40, 0, gx + 40, 0);
      gg.addColorStop(0, 'rgba(255,255,255,0)');
      gg.addColorStop(0.5, 'rgba(255,255,255,.5)');
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(cx - 110, cy - 120, 220, 200);
      ctx.restore();
    }
  },

  // Venue names sit in the interface layer, never painted into the scenery.
  drawFront(ctx) {
    for (const { venue, x } of STOREFRONTS) {
      const v = VENUE[venue];
      ctx.font = `700 26px ${FONT}`;
      const w = ctx.measureText(v.name).width + 56;
      box(ctx, x - w / 2, 626, w, 44, 22, '#fffdf4', { lw: 2.5, line: shade(v.awning, -0.1) });
      drawText(ctx, v.name, x, 648, 26);
      if (S.restaurant.stamps[venue]) {
        circle(ctx, x + w / 2 + 18, 648, 17);
        paint(ctx, '#ffe9a8', 631, 665, { lw: 2.4, line: '#d69614' });
        drawText(ctx, `${S.restaurant.stamps[venue]}`, x + w / 2 + 18, 649, 20, { color: '#9a6b1e' });
      }
    }
    if (this.win) this.drawWindow(ctx);
    if (this.booking) this.drawBooking(ctx);
  },
});

// Taps go to whatever overlay is open first.
const promenadeDown = Promenade.pointerDown;
Promenade.pointerDown = function (p) {
  this.idle = 0;
  this.hinted = false;
  if (this.win) return this.windowTap(p);
  if (this.booking) return this.bookingTap(p);
  promenadeDown.call(this, p);
};
const promenadeMove = Promenade.pointerMove;
Promenade.pointerMove = function (p) {
  if (this.win || this.booking) {
    Game.canvasCursor(Btn.hit(this.overlayBtns || [], p) ? 'pointer' : '');
    return;
  }
  promenadeMove.call(this, p);
};
const promenadeUpdate = Promenade.update;
Promenade.update = function (dt) {
  this.idle = (this.idle || 0) + dt;
  // A gentle reminder of what there is to do, once, with no pressure.
  if (this.idle > 16 && !this.hinted && !this.win && !this.booking) {
    this.hinted = true;
    sayLine(this, Visit.is('booked')
      ? 'Your table is booked! Tap a door when you would like to go in.'
      : 'Tap a window to look at the food, or tap a door to go inside.');
  }
  if (this.win || this.booking) return;   // the promenade holds still while choosing
  promenadeUpdate.call(this, dt);
};
const promenadeEnter = Promenade.enter;
Promenade.enter = function (params, prev) {
  this.win = null;
  this.booking = null;
  this.overlayBtns = [];
  this.idle = 0;
  this.hinted = false;
  promenadeEnter.call(this, params, prev);
  // Coming back with a bill still open: resume or settle up, never stuck.
  if (Visit.owing()) {
    setTimeout(() => this.offerResume(), 500);
  } else if (Visit.is('booked')) {
    const v = Visit.get();
    UI.toast(`🎟️ Your table at ${VENUE[v.venue].name} is booked for the ${SITTING[v.sitting]?.name.toLowerCase()}.`);
  }
};

Promenade.offerResume = function () {
  const v = Visit.get();
  if (!v) return;
  const ven = VENUE[v.venue];
  UI.popover(800, 420, `Your table at ${ven.name}`, [
    { icon: '🍽️', label: 'Back to my table', onClick: () => this.enterVenue(v.venue, 'resume') },
    { icon: '🧾', label: 'Pay and go home', onClick: () => this.enterVenue(v.venue, 'checkout') },
  ], { sub: 'Nothing is lost — your food and your bill are still there.' });
};

// Every storefront tap lands here.
Promenade.openSpot = function (s) {
  if (!s.venue) return;
  const v = VENUE[s.venue], b = s.badgeAt;
  if (s.kind === 'case') return this.openWindow(s.venue);
  const booking = Visit.is('booked') && Visit.get().venue === s.venue ? Visit.get() : null;
  const items = [];
  if (Visit.owing() && Visit.get().venue === s.venue) {
    items.push({ icon: '🍽️', label: 'Back to my table', onClick: () => this.enterVenue(s.venue, 'resume') });
    items.push({ icon: '🧾', label: 'Pay and go home', onClick: () => this.enterVenue(s.venue, 'checkout') });
  } else if (booking) {
    items.push({ icon: '🎟️', label: 'Check in', onClick: () => this.enterVenue(s.venue, 'booking') });
    items.push({ icon: '📅', label: 'Change the booking', onClick: () => this.openBooking(s.venue) });
  } else {
    items.push({ icon: '🍽️', label: 'Table now', onClick: () => this.enterVenue(s.venue, 'now') });
    items.push({ icon: '📅', label: 'Book for later', onClick: () => this.openBooking(s.venue) });
  }
  items.push({ icon: '🍰', label: 'Look in the window', onClick: () => this.openWindow(s.venue) });
  UI.popover(b.x, b.y - 20, v.name, items, { sub: v.tagline });
  Speech.say(`${v.name}. ${v.tagline}.`);
};

// Going in: the camera follows Hammy through the doorway.
Promenade.enterVenue = function (venueId, how) {
  const sf = STOREFRONTS.find(s => s.venue === venueId);
  const rect = { x: sf.x + 54, y: 366, w: 146, h: 302 };
  if (how === 'now') Visit.walkIn(venueId, 'family');
  else if (how === 'booking') Visit.checkIn();
  this.win = null;
  this.booking = null;
  Snd.whoosh();
  goZoom('restaurant:inside', { how }, rect);
};

// ---------------------------------------------- the glass display case

Promenade.openWindow = function (venueId, i = 0) {
  const v = VENUE[venueId];
  this.win = { venue: venueId, i, t: 0 };
  Snd.soft();
  this.winSay();
};

Promenade.winDish = function () {
  const w = this.win;
  return DISHES[VENUE[w.venue].dishes[w.i]];
};

Promenade.winSay = function () {
  const d = this.winDish();
  sayLine(this, `${d.name}. ${d.say}`);
};

Promenade.drawWindow = function (ctx) {
  const w = this.win, v = VENUE[w.venue], d = this.winDish(), hearted = Visit.isFavorite(d.id);
  ctx.fillStyle = 'rgba(60,48,40,.35)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, 180, 190, 1240, 540, { color: '#fffdf4', r: 40 });
  box(ctx, 180, 190, 1240, 86, 40, v.awning, { lw: 0 });
  drawText(ctx, v.name, 800, 233, 34, { color: '#ffffff', stroke: shade(v.awning, -0.3), sw: 0.12 });

  // The dish, close enough to point at.
  const dx = 540, dy = 470;
  ellipse(ctx, dx, dy + 96, 150, 28);
  ctx.fillStyle = 'rgba(120,90,40,.12)';
  ctx.fill();
  box(ctx, dx - 14, dy + 48, 28, 54, 8, '#e8c98a', { lw: 2.4 });
  ellipse(ctx, dx, dy + 100, 96, 20);
  paint(ctx, '#ffd6e5', dy + 80, dy + 120, { lw: 3 });
  ctx.save();
  ctx.translate(dx, dy);
  ctx.scale(0.96 + Math.sin(Game.time * 0.8) * 0.04, 1);
  dishPicture(ctx, d.id, 0, 0, 260, 'full');
  ctx.restore();

  // Its name, what is in it, and what it costs.
  drawText(ctx, d.name, 1030, 346, 40, { color: PAL.ink });
  drawText(ctx, 'What is in it:', 1030, 408, 24, { color: '#7b6a8f' });
  d.ings.forEach((ing, i) => {
    const ix = 900 + i * 90;
    circle(ctx, ix, 468, 38);
    paint(ctx, '#fff7e8', 430, 506, { lw: 2.6, line: '#e8d9bd' });
    ING[ing]?.(ctx, ix, 468, 1.1);
  });
  drawText(ctx, 'It costs:', 1030, 548, 24, { color: '#7b6a8f' });
  const price = Visit.price(d.id);
  if (price === 0) drawText(ctx, 'Free today!', 1030, 592, 30, { color: '#3f9e6a' });
  else coinDots(ctx, 1030, 592, price, { size: 38, gap: 12 });

  // Buttons: swipe left and right, keep a favorite, hear it again, close.
  const bs = [
    { x: 212, y: 430, w: 84, h: 100, color: '#ffffff', emoji: '◀', onClick: () => this.winStep(-1) },
    { x: 1304, y: 430, w: 84, h: 100, color: '#ffffff', emoji: '▶', onClick: () => this.winStep(1) },
    { x: 1248, y: 640, w: 140, h: 72, color: hearted ? '#ff9ec4' : '#ffffff', emoji: hearted ? '💖' : '🤍', label: '', onClick: () => this.winHeart() },
    { x: 212, y: 640, w: 140, h: 72, color: '#ffe9a8', emoji: '🔊', onClick: () => this.winSay() },
    { x: 700, y: 640, w: 200, h: 72, color: '#7ed99a', label: 'Close', size: 28, onClick: () => { this.win = null; this.line = null; Snd.soft(); } },
  ];
  // The dots that show which dish in the case this is.
  v.dishes.forEach((id, i) => {
    circle(ctx, 540 + (i - (v.dishes.length - 1) / 2) * 34, 664, 11);
    ctx.fillStyle = i === w.i ? '#ff8fb8' : '#e6dcc8';
    ctx.fill();
  });
  this.overlayBtns = bs;
  Btn.drawAll(ctx, bs, 1 / 60);
  if (hearted) drawText(ctx, 'A favorite!', 1318, 622, 20, { color: '#ff6f9c' });
  drawCaption(ctx, this, 760);
};

Promenade.winStep = function (d) {
  const w = this.win, list = VENUE[w.venue].dishes;
  w.i = (w.i + d + list.length) % list.length;
  Snd.page();
  this.winSay();
};

Promenade.winHeart = function () {
  const d = this.winDish(), on = Visit.favorite(d.id);
  Snd.heart();
  if (on) {
    FX.hearts(1318, 676, 5);
    Speech.say(`${d.name} is a favorite!`);
  } else Speech.say('Taken off the favorites.');
};

Promenade.windowTap = function (p) {
  if (Btn.press(this.overlayBtns || [], p)) return;
  if (tappedReplay(this, p)) return;
  if (dist(p.x, p.y, 540, 470) < 170) this.winSay();
};

// ----------------------------------------------------------- the booking

Promenade.openBooking = function (venueId) {
  const old = Visit.is('booked') ? Visit.get() : null;
  this.booking = {
    venue: venueId,
    party: old?.party || 'family',
    sitting: old?.sitting || (S.time.minute < 14 * 60 ? 'sun' : 'moon'),
    existing: old && old.venue === venueId ? old : null,
  };
  sayLine(this, 'Who is coming, and when shall we eat?');
};

Promenade.drawBooking = function (ctx) {
  const b = this.booking, v = VENUE[b.venue];
  ctx.fillStyle = 'rgba(60,48,40,.35)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, 220, 180, 1160, 560, { color: '#fffdf4', r: 40 });
  box(ctx, 220, 180, 1160, 86, 40, v.awning, { lw: 0 });
  drawText(ctx, `Book a table at ${v.name}`, 800, 223, 32, { color: '#ffffff', stroke: shade(v.awning, -0.3), sw: 0.12 });
  drawText(ctx, 'Who is coming?', 470, 310, 26, { color: '#7b6a8f' });
  drawText(ctx, 'When?', 1120, 310, 26, { color: '#7b6a8f' });

  const bs = [];
  // The party, as portraits.
  GROUPS.forEach((party, i) => {
    const x = 300 + i * 118, y = 340, on = b.party === party.id;
    card(ctx, x, y, 104, 150, { color: on ? '#fff3b8' : '#ffffff', glow: on, r: 22 });
    drawHamster(ctx, x + 36, y + 112, 96, { pose: 'idle', mood: 'happy', fx: false, shadow: false });
    party.who.forEach((who, k) => drawHamster(ctx, x + 68 + k * 10, y + 116, 96 * FAMILY[who].h * 0.8, { kind: who, pose: 'idle', mood: 'happy', facing: -1, fx: false, shadow: false, seed: k + 1 }));
    drawText(ctx, party.name, x + 52, y + 134, 17, { color: PAL.ink, maxW: 96 });
    bs.push({ x, y, w: 104, h: 150, color: 'rgba(0,0,0,0)', draw: () => {}, onClick: () => { b.party = party.id; Snd.tap(); } });
  });
  // The sitting, as a sun or a moon.
  SITTINGS.forEach((s, i) => {
    const x = 1000 + i * 180, y = 340, on = b.sitting === s.id;
    card(ctx, x, y, 150, 150, { color: on ? '#fff3b8' : '#ffffff', glow: on, r: 22 });
    sittingMark(ctx, s.id, x + 75, y + 60, 1.5);
    drawText(ctx, Clock.label(s.at), x + 75, y + 124, 22, { color: PAL.ink });
    bs.push({ x, y, w: 150, h: 150, color: 'rgba(0,0,0,0)', draw: () => {}, onClick: () => { b.sitting = s.id; Snd.tap(); } });
  });

  // The ticket this would make.
  drawText(ctx, 'Your picture ticket:', 470, 548, 24, { color: '#7b6a8f' });
  const seed = (Clock.total() + b.venue.length) % 4;
  ticketCard(ctx, { shape: TICKET_SHAPES[seed], color: TICKET_COLORS[(seed + b.venue.length) % 4], sitting: b.sitting }, 356, 570, 230, 130);

  bs.push({ x: 700, y: 596, w: 290, h: 86, color: '#7ed99a', emoji: '🎟️', label: b.existing ? 'Change it' : 'Book it', size: 28, glow: true, onClick: () => this.confirmBooking() });
  bs.push({ x: 1016, y: 596, w: 160, h: 86, color: '#ffffff', label: 'Not now', size: 26, onClick: () => { this.booking = null; this.line = null; Snd.soft(); } });
  if (b.existing) bs.push({ x: 1192, y: 596, w: 160, h: 86, color: '#ffd6e5', label: 'Cancel', size: 26, onClick: () => this.cancelBooking() });
  this.overlayBtns = bs;
  Btn.drawAll(ctx, bs, 1 / 60);
  drawCaption(ctx, this, 744);
};

Promenade.bookingTap = function (p) {
  if (Btn.press(this.overlayBtns || [], p)) return;
  tappedReplay(this, p);
};

Promenade.confirmBooking = function () {
  const b = this.booking;
  const v = Visit.book(b.venue, b.party, b.sitting);
  this.booking = null;
  Snd.fanfare();
  FX.stars(800, 400, 10);
  const ven = VENUE[b.venue], sit = SITTING[b.sitting];
  UI.toast(`🎟️ Table booked at ${ven.name} for the ${sit.name.toLowerCase()}!`);
  Speech.say(`Your table at ${ven.name} is booked for the ${sit.name.toLowerCase()}. Here is your ticket!`);
  // A quick jump straight to the sitting, if it is still to come.
  if (S.time.minute < sit.at) {
    setTimeout(() => UI.popover(800, 430, 'Go to the sitting?', [
      { icon: '⏩', label: `Yes, it's ${Clock.label(sit.at)}`, onClick: () => this.jumpToSitting() },
      { icon: '🐾', label: 'Play until then', onClick: () => {} },
    ], { sub: 'Nothing else changes — Hammy just waits in the sunshine.' }), 700);
  }
};

// Moving the clock on only moves the clock: needs drift with play, not with
// the hands of the clock, so nothing is lost by waiting for a table.
Promenade.jumpToSitting = function () {
  const v = Visit.get(), sit = SITTING[v?.sitting];
  if (!sit) return;
  const mins = (sit.at - S.time.minute + 1440) % 1440;
  Clock.advance(mins);
  Snd.sparkle();
  UI.updateHud(true);
  UI.toast(`⏩ ${Clock.label()} — time to eat!`);
};

Promenade.cancelBooking = function () {
  const v = Visit.get();
  if (v && !v.order.length) {
    Purse.release();
    S.restaurant.visit = null;
    Save.mark();
  }
  this.booking = null;
  Snd.soft();
  UI.toast('🎟️ Booking cancelled. Any time is fine!');
};

// -------------------------------------------------------------- inside

// Where the tables are, and where the host stands.
const TABLES = {
  booth: { name: 'Cosy booth', x: 980, y: 790, bx: 880, by: 540 },
  window: { name: 'Window seat', x: 1340, y: 790, bx: 1240, by: 540 },
};

const Inside = makeLocation({
  id: 'restaurant:inside', title: 'Restaurant', back: 'restaurant', music: 'home', outdoor: false,
  hamSize: 150,
  walk: [{ x: 120, y: 690, w: 1360, h: 190 }],
  blocks: [],
  start: { x: 700, y: 800 },
  acts: [],
  spots: {
    host: { name: 'Host stand', x: 430, y: 760, hit: { x: 300, y: 520, w: 260, h: 180 }, badgeAt: { x: 430, y: 500 }, fiddle: { icon: '🔔' } },
    booth: { name: 'Cosy booth', x: 980, y: 790, hit: { x: 860, y: 520, w: 240, h: 250 }, badgeAt: { x: 980, y: 404 }, fiddle: { icon: '🍽️' } },
    window: { name: 'Window seat', x: 1340, y: 790, hit: { x: 1220, y: 520, w: 240, h: 250 }, badgeAt: { x: 1340, y: 404 }, fiddle: { icon: '🪟' } },
    restroom: { name: 'Restroom', x: 180, y: 780, hit: { x: 96, y: 440, w: 150, h: 250 }, badgeAt: { x: 170, y: 410 }, fiddle: { icon: '🚻' } },
  },

  drawBack(g) {
    const v = VENUE[Visit.get()?.venue || 'acorn'];
    // Warm honey wood, a quieter wall, and the sea through the windows.
    g.fillStyle = wallPattern(g, 'stripes', v.wall, shade(v.wall, -0.04));
    g.fillRect(0, 0, W, 700);
    const wg = g.createLinearGradient(0, 0, 0, 700);
    wg.addColorStop(0, 'rgba(255,255,255,.3)');
    wg.addColorStop(1, 'rgba(90,60,110,.07)');
    g.fillStyle = wg;
    g.fillRect(0, 0, W, 700);
    g.fillStyle = woodPattern(g, '#e8b985');
    g.fillRect(0, 690, W, H - 690);
    box(g, -10, 678, W + 20, 24, 0, '#ffffff', { lw: 3 });
    // Beams across the ceiling.
    box(g, -10, -14, W + 20, 56, 0, v.wood, { lw: 3 });
    for (const bx of [260, 760, 1260]) box(g, bx, 42, 44, 120, 10, v.wood, { lw: 3 });
    // The window wall on the right, with the bay beyond it.
    Props.window(g, 1140, 150, 400, 250, { curtain: '#ffd6e5', seed: 7 });
    // The restroom door on the left.
    box(g, 96, 440, 150, 250, 16, shade(v.wood, -0.05), { lw: 3.5 });
    box(g, 110, 456, 122, 234, 10, '#9fd8d0', { lw: 3, line: '#5d9e95' });
    circle(g, 212, 580, 7);
    paint(g, '#ffd34d', 572, 588, { lw: 2 });
    // A quiet aisle rug leading from the door to the tables.
    Props.rug(g, 800, 800, 420, 70, '#ffeccd', { stripes: false });
    // Pictures and a plant, to make it a room rather than a corridor.
    Props.picture(g, 640, 300, 170, 120, { kind: 'landscape', frame: v.wood });
    Props.plant(g, 560, 690, 1, { pot: v.awning });
    // The booths along the back.
    for (const id of ['booth', 'window']) {
      const t = TABLES[id];
      boothBack(g, t.bx - 20, t.by - 120, 250, 170, v.seat);
    }
  },

  drawDyn(ctx) {
    const v = VENUE[Visit.get()?.venue || 'acorn'], t = Game.time;
    // Tables, set and waiting.
    for (const id of ['booth', 'window']) {
      const tb = TABLES[id], taken = Visit.get()?.table === id;
      ellipse(ctx, tb.bx + 104, tb.by + 60, 104, 30);
      paint(ctx, '#fff7e8', tb.by + 30, tb.by + 90, { lw: 3.5, line: '#d7a768' });
      box(ctx, tb.bx + 96, tb.by + 74, 18, 70, 6, v.wood, { lw: 3 });
      ellipse(ctx, tb.bx + 104, tb.by + 148, 44, 12);
      paint(ctx, v.wood, tb.by + 136, tb.by + 160, { lw: 3 });
      // A posy and a menu waiting on the cloth.
      Art.flower(ctx, tb.bx + 104, tb.by + 36, 0.7, '#ff8fb8', 'rose', 2);
      if (!taken) {
        box(ctx, tb.bx + 42, tb.by + 44, 54, 14, 6, '#fff3e0', { lw: 2, line: v.wood });
        acornMark(ctx, tb.bx + 69, tb.by + 50, 0.22);
      }
      // The chair, which slides out when the host seats Hammy.
      const out = this.chairOut === id ? Math.min(1, (this.chairT || 0) * 2) : 0;
      Props.chair(ctx, tb.bx + 104 + out * 56, tb.by + 190, 1, v.seat, -1);
    }
    // The host stand, with the brass bell and the open book. The host
    // walks out from behind it to lead the way, so they are drawn apart.
    const host = v.host, hx = 430, phx = this.hostX ?? hx;
    box(ctx, hx - 120, 540, 240, 150, 16, v.wood, { lw: 4 });
    box(ctx, hx - 104, 528, 208, 22, 10, shade(v.wood, 0.14), { lw: 3 });
    acornMark(ctx, hx, 610, 1.1, { leaves: true });
    staffHamster(ctx, { ...host, id: 'host' }, phx + 6, this.seating ? 790 : 528, 178, {
      pose: this.hostWave > 0 ? 'wave' : this.seating && this.ham.path.length ? 'walk' : 'idle',
      facing: this.seating ? 1 : 1, t: t + 1,
      lookAt: { x: this.ham.x, y: this.ham.y - 90 },
    });
    // Bell and book on the stand top.
    ellipse(ctx, hx - 72, 524, 26, 10);
    paint(ctx, '#ffd34d', 514, 534, { lw: 2.4, line: '#c9a24a' });
    ctx.beginPath();
    ctx.arc(hx - 72, 524, 24, Math.PI, 0);
    paint(ctx, '#ffd34d', 500, 526, { lw: 2.6, line: '#c9a24a' });
    circle(ctx, hx - 72, 496, 5);
    paint(ctx, '#e8c98a', 491, 501, { lw: 2 });
    box(ctx, hx + 18, 500, 88, 26, 5, '#fffdf4', { lw: 2.5, line: v.wood });
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = 'rgba(160,140,120,.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx + 28, 508 + i * 6);
      ctx.lineTo(hx + 96, 508 + i * 6);
      ctx.stroke();
    }
    // The pager, once it has been handed over.
    if (Visit.is('waiting')) this.drawPager(ctx);
    restroomSign(ctx, 170, 400, 1, { glow: this.hover === this.spots.restroom });
  },

  drawFront(ctx) {
    if (this.match) this.drawMatch(ctx);
    if (this.pagerGame) this.drawPagerGame(ctx);
    drawCaption(ctx, this, 96);
    if (!this.match && !this.pagerGame) {
      drawPurse(ctx, 200, 210);
      drawTummy(ctx, 200, 280);
    }
  },
});

Inside.enter = (function (base) {
  return function (params = {}, prev) {
    this.match = null;
    this.pagerGame = null;
    this.chairOut = null;
    this.chairT = 0;
    this.hostWave = 2.5;
    this.pagerT = 0;
    this.pagerReady = false;
    this.seating = null;
    this.hostX = 430;
    this.idle = 0;
    this.hinted = false;
    this.overlayBtns = [];
    base.call(this, params, prev);
    const v = Visit.get();
    const venue = VENUE[v?.venue || 'acorn'];
    Cache.drop(`scene:${this.id}`);   // the room is dressed in the venue's colors
    if (params.how === 'checkout') {
      // A guided checkout: straight back to the table to settle up.
      setTimeout(() => this.goToTable(v.table || 'booth'), 400);
      return;
    }
    if (params.how === 'resume' && v?.table) {
      setTimeout(() => this.goToTable(v.table), 400);
      return;
    }
    if (!v) {
      // Wandered in without a visit: the host still says hello.
      sayLine(this, `Welcome to ${venue.name}! Tap the host stand when you would like a table.`);
      return;
    }
    sayLine(this, `Welcome! Do you have a booking?`);
    Speech.say('Welcome! Do you have a booking?', { who: 'mom' });
  };
})(Inside.enter);

Inside.update = (function (base) {
  return function (dt) {
    this.idle += dt;
    if (this.idle > 16 && !this.hinted && !this.match && !this.pagerGame) {
      this.hinted = true;
      sayLine(this, Visit.is('waiting')
        ? 'The pager will light up when the table is ready — or tap it to say you are ready now.'
        : 'Tap the host stand when you would like a table.');
    }
    if (this.hostWave > 0) this.hostWave -= dt;
    if (this.chairOut) this.chairT += dt;
    // The pager lights up after a little while — and the table is held until
    // the child is ready, however long that takes.
    if (Visit.is('waiting') && !this.pagerReady) {
      this.pagerT += dt;
      if (this.pagerT > 6) {
        this.pagerReady = true;
        Snd.ding(3);
        FX.sparkle(this.ham.x, this.ham.y - 120, 8);
        sayLine(this, 'Your table is ready! Tap the pager when you are.');
      }
    }
    // The host walks at Hammy's pace, only while Hammy is walking.
    const s = this.seating;
    if (s) {
      const target = TABLES[s].x - 150;
      const moving = this.ham.path.length > 0;
      const dx = target - this.hostX;
      if (moving && Math.abs(dx) > 4) {
        this.hostX += Math.sign(dx) * Math.min(Math.abs(dx), 280 * dt);
      }
    }
    if (this.match || this.pagerGame) return;
    base.call(this, dt);
  };
})(Inside.update);

Inside.hostX = 430;

Inside.openSpot = function (s) {
  const id = Object.keys(this.spots).find(k => this.spots[k] === s);
  if (id === 'restroom') return this.goRestroom();
  if (id === 'host') return this.openHost();
  if (id === 'booth' || id === 'window') {
    if (Visit.is('seated', 'ordering', 'cooking', 'eating', 'bill', 'paying')) return this.goToTable(Visit.get().table || id);
    if (this.seating === id) return this.sitDown(id);
    return this.openHost();
  }
};

Inside.openHost = function () {
  const v = Visit.get(), venue = VENUE[v?.venue || 'acorn'];
  Snd.ding(2);
  if (!v) {
    const here = VENUES.map(x => ({ icon: '🍽️', label: x.name, onClick: () => { Visit.walkIn(x.id, 'family'); this.afterCheckIn(); } }));
    return UI.popover(430, 470, 'Would you like a table?', here);
  }
  if (Visit.is('waiting')) return this.readyNow();
  if (Visit.is('seated', 'ordering', 'cooking', 'eating', 'bill', 'paying')) return this.goToTable(v.table || 'booth');
  const items = [];
  if (v.ticket) items.push({ icon: '🎟️', label: 'Show my ticket', onClick: () => this.openMatch() });
  items.push({ icon: '🐹', label: 'A table for us, please', onClick: () => this.afterCheckIn() });
  UI.popover(430, 470, `${venue.host.name} the host`, items, { sub: 'Welcome! Do you have a booking?' });
};

// Matching the ticket to the right page of the host's book.
Inside.openMatch = function () {
  const v = Visit.get();
  if (!v?.ticket) return this.afterCheckIn();
  const right = v.ticket;
  const others = [];
  for (const shape of TICKET_SHAPES) {
    for (const color of TICKET_COLORS) {
      if (shape === right.shape && color === right.color) continue;
      others.push({ shape, color });
    }
  }
  const pages = shuffle([right, ...shuffle(others).slice(0, 2)]);
  this.match = { pages, right, done: false, t: 0 };
  sayLine(this, 'Can you find your ticket in the book?');
};

Inside.drawMatch = function (ctx) {
  const m = this.match;
  ctx.fillStyle = 'rgba(60,48,40,.35)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, 240, 220, 1120, 470, { color: '#fffdf4', r: 36 });
  drawText(ctx, 'Your ticket', 420, 300, 28, { color: '#7b6a8f' });
  ticketCard(ctx, m.right, 300, 330, 240, 140, { glow: !m.done });
  drawText(ctx, "The host's book", 1000, 300, 28, { color: '#7b6a8f' });
  const bs = [];
  m.pages.forEach((pg, i) => {
    const x = 700 + i * 220, y = 330, good = m.done && pg === m.right;
    card(ctx, x, y, 190, 140, { color: good ? '#d9f8e1' : '#ffffff', glow: good, r: 18 });
    ticketShape(ctx, pg.shape, x + 95, y + 70, 1.1, pg.color);
    bs.push({ x, y, w: 190, h: 140, color: 'rgba(0,0,0,0)', draw: () => {}, onClick: () => this.tryMatch(pg) });
  });
  bs.push({ x: 1140, y: 578, w: 180, h: 78, color: '#ffffff', label: 'Skip', size: 26, onClick: () => this.afterCheckIn() });
  this.overlayBtns = bs;
  Btn.drawAll(ctx, bs, 1 / 60);
  drawCaption(ctx, this, 96);
};

Inside.tryMatch = function (pg) {
  const m = this.match;
  if (!m || m.done) return;
  if (pg === m.right) {
    m.done = true;
    Snd.ding(4);
    FX.stars(800, 400, 8);
    Speech.say('That is the one! Well matched!');
    setTimeout(() => { this.match = null; this.afterCheckIn(); }, 900);
  } else {
    Snd.hmm();
    FX.text(800, 300, 'Try another!', '#7cc6ff', 36);
    Speech.say('Not that page. Try another!');
  }
};

// Early or busy: a pager and a table being cleared. Otherwise: straight in.
Inside.afterCheckIn = function () {
  const v = Visit.get();
  if (!v) return;
  UI.closePopover();
  const sit = SITTING[v.sitting];
  const early = sit ? S.time.minute < sit.at - 30 : false;
  const busy = !sit && [12, 13, 18, 19].includes(Math.floor(S.time.minute / 60));
  if (early || busy) {
    Visit.phase('waiting');
    this.pagerT = 0;
    this.pagerReady = false;
    Snd.soft();
    sayLine(this, early
      ? 'You are a little early! Here is a pager — it will light up when the table is set.'
      : 'We are busy just now! Here is a pager — it will light up when a table is free.');
  } else this.offerSeats();
};

Inside.readyNow = function () {
  if (!Visit.is('waiting')) return;
  UI.popover(this.ham.x, this.ham.y - 200, 'While we wait', [
    { icon: '🍰', label: 'Look at the menu', onClick: () => this.peekMenu() },
    { icon: '🔺', label: 'Shape game', onClick: () => this.openPagerGame() },
    { icon: '🍽️', label: 'Ready now', onClick: () => this.offerSeats() },
  ]);
};

// Browsing while waiting: the dishes are read out, and nothing is ordered.
Inside.peekMenu = function () {
  const v = Visit.get();
  const ven = VENUE[v.venue];
  UI.popover(800, 420, `${ven.name} menu`, ven.dishes.map(id => ({
    icon: '🍽️', label: `${DISHES[id].name} · ${Visit.price(id)} coin${Visit.price(id) === 1 ? '' : 's'}`,
    onClick: () => Speech.say(DISHES[id].say),
  })), { sub: 'Have a look — nothing is ordered yet.' });
};

Inside.drawPager = function (ctx) {
  const x = this.ham.x + 90, y = this.ham.y - 150, lit = this.pagerReady;
  ctx.save();
  if (lit) {
    ctx.shadowColor = '#ffd34d';
    ctx.shadowBlur = 20 + Math.sin(Game.time * 8) * 10;
  }
  box(ctx, x - 34, y - 42, 68, 84, 16, lit ? '#ffe066' : '#e9e0f2', { lw: 3, line: '#b9a8c8' });
  ctx.restore();
  acornMark(ctx, x, y - 6, 0.5);
  for (let i = 0; i < 3; i++) {
    circle(ctx, x - 18 + i * 18, y + 26, 5);
    ctx.fillStyle = lit && Math.floor(Game.time * 4) % 3 === i ? '#ff6b6b' : 'rgba(150,130,170,.4)';
    ctx.fill();
  }
  this.pagerAt = { x, y };
};

// A short matching game for the wait, in the pager's own shapes.
Inside.openPagerGame = function () {
  const want = TICKET_SHAPES[Math.floor(Math.random() * 4)];
  this.pagerGame = { want, options: shuffle(TICKET_SHAPES), got: 0, done: false };
  sayLine(this, 'Tap the shape that matches the pager!');
};

Inside.drawPagerGame = function (ctx) {
  const g = this.pagerGame;
  ctx.fillStyle = 'rgba(60,48,40,.35)';
  ctx.fillRect(0, 0, W, H);
  card(ctx, 300, 240, 1000, 420, { color: '#fffdf4', r: 36 });
  box(ctx, 700, 290, 200, 120, 20, '#ffe066', { lw: 3, line: '#c9a24a' });
  ticketShape(ctx, g.want, 800, 350, 1.2, '#ff8fb8');
  const bs = [];
  g.options.forEach((shape, i) => {
    const x = 400 + i * 200, y = 450;
    card(ctx, x, y, 160, 150, { color: '#ffffff', r: 20 });
    ticketShape(ctx, shape, x + 80, y + 75, 1.1, '#ff8fb8');
    bs.push({ x, y, w: 160, h: 150, color: 'rgba(0,0,0,0)', draw: () => {}, onClick: () => {
      if (shape === g.want) {
        Snd.ding(5);
        FX.stars(x + 80, y + 40, 8);
        g.got++;
        if (g.got >= 2) { this.pagerGame = null; Rewards.addStars(1, { x: 800, y: 400 }); UI.flushRewards(); sayLine(this, 'Well matched! The table will be ready soon.'); }
        else { g.want = TICKET_SHAPES[Math.floor(Math.random() * 4)]; g.options = shuffle(TICKET_SHAPES); }
      } else {
        Snd.hmm();
        FX.text(x + 80, y, 'Try again!', '#7cc6ff', 34);
      }
    } });
  });
  bs.push({ x: 1120, y: 560, w: 150, h: 76, color: '#ffffff', label: 'Done', size: 26, onClick: () => { this.pagerGame = null; } });
  this.overlayBtns = bs;
  Btn.drawAll(ctx, bs, 1 / 60);
  drawCaption(ctx, this, 96);
};

// "Your table is ready. Follow me!"
Inside.offerSeats = function () {
  UI.closePopover();
  const v = Visit.get();
  if (!v) return;
  Visit.phase('checkin');
  Snd.ding(2);
  sayLine(this, 'Your table is ready. Follow me!');
  UI.popover(800, 420, 'Where would you like to sit?', [
    { icon: '🛋️', label: 'Cosy booth', onClick: () => this.leadTo('booth') },
    { icon: '🪟', label: 'Window seat', onClick: () => this.leadTo('window') },
  ]);
};

Inside.leadTo = function (id) {
  this.seating = id;
  this.hostX = 430;
  const t = TABLES[id];
  this.walkTo(t.x, t.y, () => this.sitDown(id));
  sayLine(this, `This way to the ${t.name.toLowerCase()}!`);
};

Inside.sitDown = function (id) {
  if (this.chairOut === id) return;
  this.chairOut = id;
  this.chairT = 0;
  Snd.soft();
  Visit.seat(id);
  sayLine(this, 'Here is your chair, and here is the menu.');
  setTimeout(() => this.goToTable(id), 1100);
};

Inside.goToTable = function (id) {
  const t = TABLES[id] || TABLES.booth;
  Visit.seat(id);
  goZoom('restaurant:table', {}, { x: t.bx - 40, y: t.by - 120, w: 300, h: 330 });
};

Inside.goRestroom = function () {
  Game.go('restaurant:restroom', { from: 'restaurant:inside' });
};

const insideDown = Inside.pointerDown;
Inside.pointerDown = function (p) {
  this.idle = 0;
  this.hinted = false;
  if (this.match || this.pagerGame) {
    if (Btn.press(this.overlayBtns || [], p)) return;
    tappedReplay(this, p);
    return;
  }
  if (tappedReplay(this, p)) return;
  const pg = this.pagerAt;
  if (Visit.is('waiting') && pg && dist(p.x, p.y, pg.x, pg.y) < 70) {
    return this.pagerReady ? this.offerSeats() : this.readyNow();
  }
  insideDown.call(this, p);
};
