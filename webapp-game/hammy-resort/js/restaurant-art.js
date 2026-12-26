// Everything the restaurants are drawn from: the acorn emblem that runs from
// the awning to the pager, napkin and receipt, the signature dishes (each with
// a full, half-eaten and empty state), the little ingredient pictures, the
// staff in their vests, booking tickets and coins.
//
// All of it is painted in code in design units, in the same soft style as the
// rest of the resort: a gradient fill, a darker outline, and a contact shadow
// under anything that sits on a surface. Interactive things get a stronger
// outline than the scenery behind them.

// ------------------------------------------------------------- the emblem

// A little acorn: the mark of the resort's restaurants.
function acornMark(ctx, x, y, s = 1, { cap = '#a8723f', nut = '#f0b265', leaves = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (leaves) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 12, -10);
      ctx.quadraticCurveTo(side * 34, -22, side * 40, -2);
      ctx.quadraticCurveTo(side * 24, 4, side * 12, -10);
      paint(ctx, '#7fcf6a', -22, 6, { lw: 2 });
    }
  }
  // Nut
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.quadraticCurveTo(-13, 20, 0, 22);
  ctx.quadraticCurveTo(13, 20, 13, -4);
  ctx.closePath();
  paint(ctx, nut, -6, 22, { lw: 2.4 });
  // Cap
  rr(ctx, -16, -16, 32, 15, 7);
  paint(ctx, cap, -16, 0, { lw: 2.4 });
  for (let i = -12; i <= 12; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, -14);
    ctx.lineTo(i, -3);
    ctx.strokeStyle = shade(cap, -0.25);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Stalk
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, -24);
  ctx.strokeStyle = shade(cap, -0.3);
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

// --------------------------------------------------------- the ingredients

// What goes into a dish, as pictures a child can read without words.
const ING = {
  flour(ctx, x, y, s) {
    box(ctx, x - 14 * s, y - 12 * s, 28 * s, 26 * s, 6 * s, '#f6e7cc', { lw: 2.2 });
    for (const dx of [-6, 2]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y + 8 * s);
      ctx.quadraticCurveTo(x + (dx + 3) * s, y - 2 * s, x + dx * s, y - 14 * s);
      ctx.strokeStyle = '#d8b98a';
      ctx.lineWidth = 2.4 * s;
      ctx.stroke();
    }
  },
  egg(ctx, x, y, s) {
    ellipse(ctx, x, y, 11 * s, 14 * s);
    paint(ctx, '#fff7ea', y - 14 * s, y + 14 * s, { lw: 2.2 });
    ellipse(ctx, x + 2 * s, y + 2 * s, 5 * s, 4 * s);
    ctx.fillStyle = '#ffd34d';
    ctx.fill();
  },
  milk(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x - 10 * s, y - 10 * s);
    ctx.lineTo(x + 10 * s, y - 10 * s);
    ctx.lineTo(x + 8 * s, y + 14 * s);
    ctx.lineTo(x - 8 * s, y + 14 * s);
    ctx.closePath();
    paint(ctx, '#ffffff', y - 10 * s, y + 14 * s, { lw: 2.2, line: '#b9cbe0' });
    box(ctx, x - 7 * s, y - 16 * s, 14 * s, 7 * s, 3 * s, '#9fdcff', { lw: 2 });
  },
  strawberry(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + 15 * s);
    ctx.quadraticCurveTo(x - 14 * s, y + 4 * s, x - 11 * s, y - 6 * s);
    ctx.quadraticCurveTo(x, y - 12 * s, x + 11 * s, y - 6 * s);
    ctx.quadraticCurveTo(x + 14 * s, y + 4 * s, x, y + 15 * s);
    paint(ctx, '#ff6b6b', y - 12 * s, y + 15 * s, { lw: 2.2 });
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const [dx, dy] of [[-4, 0], [3, 3], [0, 7], [-6, 6], [6, -2]]) {
      ellipse(ctx, x + dx * s, y + dy * s, 1.3 * s, 1.9 * s);
      ctx.fill();
    }
    for (const a of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 8 * s);
      ctx.lineTo(x + Math.sin(a) * 11 * s, y - 15 * s);
      ctx.strokeStyle = '#5fae4f';
      ctx.lineWidth = 3.4 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  },
  berry(ctx, x, y, s) {
    for (const [dx, dy, r] of [[-5, 2, 6], [5, 3, 6], [0, -4, 6.5]]) {
      circle(ctx, x + dx * s, y + dy * s, r * s);
      paint(ctx, '#9775fa', y - 10 * s, y + 10 * s, { lw: 2 });
    }
  },
  rice(ctx, x, y, s) {
    for (const [dx, dy, a] of [[-6, 4, 0.4], [4, 5, -0.3], [-1, -3, 0.1], [8, -2, 0.6], [-8, -4, -0.5]]) {
      ellipse(ctx, x + dx * s, y + dy * s, 5 * s, 3 * s, a);
      paint(ctx, '#ffffff', y - 8 * s, y + 8 * s, { lw: 1.6, line: '#d9d2c4' });
    }
  },
  carrot(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y - 8 * s);
    ctx.lineTo(x + 7 * s, y - 8 * s);
    ctx.lineTo(x, y + 15 * s);
    ctx.closePath();
    paint(ctx, '#ffa94d', y - 8 * s, y + 15 * s, { lw: 2.2 });
    for (const a of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 8 * s);
      ctx.lineTo(x + Math.sin(a) * 10 * s, y - 18 * s);
      ctx.strokeStyle = '#5fae4f';
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  },
  noodle(ctx, x, y, s) {
    ctx.strokeStyle = '#f6dca8';
    ctx.lineWidth = 3.4 * s;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const px = x - 13 * s + k * 2.2 * s, py = y - 6 * s + i * 7 * s + Math.sin(k * 0.9 + i) * 2.4 * s;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  },
  leaf(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x - 13 * s, y + 8 * s);
    ctx.quadraticCurveTo(x - 6 * s, y - 16 * s, x + 13 * s, y - 8 * s);
    ctx.quadraticCurveTo(x + 4 * s, y + 12 * s, x - 13 * s, y + 8 * s);
    paint(ctx, '#7fcf6a', y - 16 * s, y + 10 * s, { lw: 2.2 });
    ctx.beginPath();
    ctx.moveTo(x - 10 * s, y + 6 * s);
    ctx.quadraticCurveTo(x, y - 4 * s, x + 10 * s, y - 7 * s);
    ctx.strokeStyle = shade('#7fcf6a', -0.3);
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();
  },
  tomato(ctx, x, y, s) {
    circle(ctx, x, y + 2 * s, 12 * s);
    paint(ctx, '#ff6b6b', y - 10 * s, y + 14 * s, { lw: 2.2 });
    for (const a of [-0.7, 0, 0.7]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 9 * s);
      ctx.lineTo(x + Math.sin(a) * 9 * s, y - 15 * s);
      ctx.strokeStyle = '#5fae4f';
      ctx.lineWidth = 3 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  },
  honey(ctx, x, y, s) {
    box(ctx, x - 11 * s, y - 8 * s, 22 * s, 22 * s, 6 * s, '#ffc357', { lw: 2.2 });
    box(ctx, x - 6 * s, y - 14 * s, 12 * s, 7 * s, 3 * s, '#c98f5b', { lw: 2 });
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ellipse(ctx, x - 4 * s, y + 2 * s, 3 * s, 6 * s);
    ctx.fill();
  },
  acorn(ctx, x, y, s) { acornMark(ctx, x, y - 4 * s, 0.6 * s); },
};

// ------------------------------------------------------------- the dishes

// A plate or bowl with a contact shadow, so food sits on the table rather
// than floats above it.
function dishPlate(ctx, x, y, w) {
  groundShadow(ctx, x, y + w * 0.08, w * 0.46, w * 0.09, 0.16);
  ellipse(ctx, x, y, w * 0.5, w * 0.17);
  paint(ctx, '#fffdf8', y - w * 0.17, y + w * 0.17, { lw: 3, line: '#d9c9b2' });
  ellipse(ctx, x, y - w * 0.015, w * 0.37, w * 0.11);
  ctx.strokeStyle = 'rgba(214,190,160,.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function dishBowl(ctx, x, y, w, color) {
  groundShadow(ctx, x, y + w * 0.1, w * 0.42, w * 0.08, 0.16);
  ctx.beginPath();
  ctx.moveTo(x - w * 0.42, y - w * 0.1);
  ctx.quadraticCurveTo(x - w * 0.4, y + w * 0.3, x, y + w * 0.3);
  ctx.quadraticCurveTo(x + w * 0.4, y + w * 0.3, x + w * 0.42, y - w * 0.1);
  ctx.closePath();
  paint(ctx, color, y - w * 0.1, y + w * 0.3, { lw: 3.4 });
  ellipse(ctx, x, y - w * 0.1, w * 0.42, w * 0.14);
  paint(ctx, shade(color, 0.3), y - w * 0.24, y + w * 0.04, { lw: 3.4 });
}

// Crumbs and a syrup smear: what is left when a plate is finished.
function dishCrumbs(ctx, x, y, w, color) {
  ellipse(ctx, x + w * 0.04, y - w * 0.01, w * 0.2, w * 0.06);
  ctx.fillStyle = hexA(color, 0.35);
  ctx.fill();
  ctx.fillStyle = shade(color, -0.2);
  for (const [dx, dy, r] of [[-0.18, 0.01, 0.018], [0.1, 0.03, 0.014], [0.02, -0.03, 0.012], [0.2, -0.01, 0.016]]) {
    circle(ctx, x + w * dx, y + w * dy, w * r);
    ctx.fill();
  }
}

// state: 'full' | 'half' | 'empty'. Every dish keeps its silhouette and color
// at every size, from the display case down to a receipt line.
const DISH_ART = {
  pancakes(ctx, x, y, w, state) {
    dishPlate(ctx, x, y, w);
    if (state === 'empty') return dishCrumbs(ctx, x, y, w, '#f7c873');
    const n = state === 'half' ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const py = y - w * 0.04 - i * w * 0.12, rw = w * (0.33 - i * 0.012);
      if (state === 'half' && i === 0) {
        // A real bite out of the side: a hole in the pancake, so the plate
        // shows through it rather than a white blob sitting on top.
        ctx.beginPath();
        ctx.ellipse(x, py, rw, w * 0.1, 0, 0, TAU);
        ctx.moveTo(x + rw * 1.3, py - w * 0.02);
        ctx.arc(x + rw * 0.85, py - w * 0.02, rw * 0.45, 0, TAU, true);
        ctx.fillStyle = '#f7c873';
        ctx.fill('evenodd');
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#c98f3f';
        ctx.stroke();
      } else {
        ellipse(ctx, x, py, rw, w * 0.1);
        paint(ctx, '#f7c873', py - w * 0.1, py + w * 0.1, { lw: 3, line: '#c98f3f' });
      }
    }
    const top = y - w * 0.04 - (n - 1) * w * 0.12;
    // Cream and the strawberry crown.
    ellipse(ctx, x, top - w * 0.08, w * 0.16, w * 0.07);
    paint(ctx, '#ffffff', top - w * 0.15, top - w * 0.01, { lw: 2.4, line: '#e4d8c8' });
    ING.strawberry(ctx, x, top - w * 0.17, w * 0.011);
    if (n === 3) {
      ING.strawberry(ctx, x - w * 0.17, top - w * 0.1, w * 0.008);
      ING.strawberry(ctx, x + w * 0.18, top - w * 0.09, w * 0.008);
    }
  },

  berry_tart(ctx, x, y, w, state) {
    dishPlate(ctx, x, y, w);
    if (state === 'empty') return dishCrumbs(ctx, x, y, w, '#ff9ec4');
    const half = state === 'half';
    ctx.save();
    if (half) {
      ctx.beginPath();
      ctx.rect(x - w * 0.5, y - w * 0.5, w * 0.5, w);
      ctx.clip();
    }
    ellipse(ctx, x, y - w * 0.08, w * 0.3, w * 0.13);
    paint(ctx, '#e8b985', y - w * 0.21, y + w * 0.05, { lw: 3, line: '#a8723f' });
    ellipse(ctx, x, y - w * 0.11, w * 0.24, w * 0.1);
    paint(ctx, '#ff9ec4', y - w * 0.21, y - w * 0.01, { lw: 2.4 });
    for (const dx of [-0.12, 0, 0.12]) ING.berry(ctx, x + w * dx, y - w * 0.13, w * 0.008);
    ctx.restore();
  },

  bunny_rice(ctx, x, y, w, state) {
    dishPlate(ctx, x, y, w);
    if (state === 'empty') return dishCrumbs(ctx, x, y, w, '#ffd98a');
    // The golden curry pool.
    ellipse(ctx, x + w * 0.06, y - w * 0.01, w * (state === 'half' ? 0.2 : 0.3), w * 0.1);
    paint(ctx, '#ffc357', y - w * 0.11, y + w * 0.09, { lw: 2.6, line: '#d89a2e' });
    if (state === 'half') {
      ING.carrot(ctx, x + w * 0.14, y - w * 0.04, w * 0.006);
      return;
    }
    // Rice bunny: a round body, two tall ears and a tiny face.
    const by = y - w * 0.12;
    for (const side of [-1, 1]) {
      ellipse(ctx, x + side * w * 0.07, by - w * 0.14, w * 0.035, w * 0.085);
      paint(ctx, '#ffffff', by - w * 0.22, by - w * 0.05, { lw: 2.6, line: '#d9d2c4' });
      ellipse(ctx, x + side * w * 0.07, by - w * 0.14, w * 0.016, w * 0.055);
      ctx.fillStyle = '#ffc9d6';
      ctx.fill();
    }
    ellipse(ctx, x, by, w * 0.15, w * 0.12);
    paint(ctx, '#ffffff', by - w * 0.12, by + w * 0.12, { lw: 3, line: '#d9d2c4' });
    ctx.fillStyle = '#5a4636';
    for (const side of [-1, 1]) {
      circle(ctx, x + side * w * 0.05, by - w * 0.01, w * 0.012);
      ctx.fill();
    }
    ctx.fillStyle = '#ff9ec4';
    circle(ctx, x, by + w * 0.02, w * 0.011);
    ctx.fill();
    ING.carrot(ctx, x + w * 0.21, y - w * 0.04, w * 0.007);
  },

  noodles(ctx, x, y, w, state) {
    dishBowl(ctx, x, y, w, '#8bd3c7');
    if (state === 'empty') {
      ellipse(ctx, x, y - w * 0.09, w * 0.36, w * 0.11);
      ctx.fillStyle = 'rgba(190,225,218,.75)';
      ctx.fill();
      return;
    }
    ctx.save();
    ellipse(ctx, x, y - w * 0.1, w * 0.4, w * 0.13);
    ctx.clip();
    ellipse(ctx, x, y - w * 0.08, w * 0.4, w * 0.13);
    ctx.fillStyle = '#f2d9a0';
    ctx.fill();
    ctx.restore();
    // Noodle swirls lifting out of the broth.
    ctx.strokeStyle = '#fbe9bf';
    ctx.lineWidth = w * 0.028;
    ctx.lineCap = 'round';
    const rows = state === 'half' ? 2 : 4;
    for (let i = 0; i < rows; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 14; k++) {
        const px = x - w * 0.26 + k * w * 0.037, py = y - w * 0.14 + i * w * 0.035 + Math.sin(k * 0.8 + i * 1.3) * w * 0.022;
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    if (state !== 'half') {
      // A carrot flower and a curl of green onion on top.
      starPath(ctx, x + w * 0.14, y - w * 0.14, w * 0.055, 0.5, 6);
      paint(ctx, '#ffa94d', y - w * 0.2, y - w * 0.08, { lw: 2.4 });
      circle(ctx, x + w * 0.14, y - w * 0.14, w * 0.018);
      ctx.fillStyle = '#ffd9a8';
      ctx.fill();
      for (const dx of [-0.16, -0.08]) {
        circle(ctx, x + w * dx, y - w * 0.13, w * 0.022);
        paint(ctx, '#7fcf6a', y - w * 0.16, y - w * 0.1, { lw: 2 });
      }
    }
  },

  garden_salad(ctx, x, y, w, state) {
    dishBowl(ctx, x, y, w, '#ffe9d6');
    if (state === 'empty') {
      ellipse(ctx, x, y - w * 0.09, w * 0.36, w * 0.11);
      ctx.fillStyle = 'rgba(226,216,200,.8)';
      ctx.fill();
      return;
    }
    const n = state === 'half' ? 3 : 6;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      ING.leaf(ctx, x + Math.cos(a) * w * 0.17, y - w * 0.12 + Math.sin(a) * w * 0.05, w * 0.009);
    }
    if (state !== 'half') {
      ING.tomato(ctx, x - w * 0.06, y - w * 0.1, w * 0.007);
      ING.carrot(ctx, x + w * 0.1, y - w * 0.11, w * 0.006);
    }
  },

  acorn_soup(ctx, x, y, w, state) {
    dishBowl(ctx, x, y, w, '#ffd6e5');
    if (state === 'empty') {
      ellipse(ctx, x, y - w * 0.09, w * 0.36, w * 0.11);
      ctx.fillStyle = 'rgba(236,210,196,.8)';
      ctx.fill();
      return;
    }
    ctx.save();
    ellipse(ctx, x, y - w * 0.1, w * 0.4, w * 0.13);
    ctx.clip();
    ellipse(ctx, x, y - w * (state === 'half' ? 0.04 : 0.08), w * 0.4, w * 0.13);
    ctx.fillStyle = '#f0b265';
    ctx.fill();
    ctx.restore();
    if (state !== 'half') {
      acornMark(ctx, x, y - w * 0.13, w * 0.004);
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      for (const dx of [-0.14, 0.13]) {
        ellipse(ctx, x + w * dx, y - w * 0.1, w * 0.03, w * 0.012);
        ctx.fill();
      }
    }
  },
};

// Draw any dish by id. `state` is how much is left.
function dishPicture(ctx, id, x, y, w, state = 'full') {
  (DISH_ART[id] || DISH_ART.acorn_soup)(ctx, x, y, w, state);
}

// Steam, for a dish that has just come out of the kitchen.
function dishSteam(ctx, x, y, s = 1, t = Game.time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.75)';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.7 + i / 3) % 1;
    ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.8;
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) {
      const py = y - k * 11 * s - ph * 26 * s, px = x + (i - 1) * 22 * s + Math.sin(k * 0.8 + t * 2 + i) * 7 * s;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------- the people

// A member of staff: the hamster, then a vest and a bow tie over it.
function staffHamster(ctx, who, x, y, h, o = {}) {
  drawHamster(ctx, x, y, h, { fur: who.fur, mood: 'happy', ...o, kind: who.id || 'staff' });
  const u = h / 100, f = o.facing || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  // Vest: open at the front, buttoned with an acorn.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 9, -48);
    ctx.quadraticCurveTo(side * 33, -44, side * 30, -12);
    ctx.quadraticCurveTo(side * 18, -6, side * 7, -8);
    ctx.closePath();
    paint(ctx, who.vest, -48, -8, { lw: 2.4 });
  }
  acornMark(ctx, 0, -30, 0.3);
  // Bow tie under the muzzle.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(f * 0, -47);
    ctx.lineTo(side * 11, -52);
    ctx.lineTo(side * 11, -42);
    ctx.closePath();
    paint(ctx, who.bow, -52, -42, { lw: 2 });
  }
  circle(ctx, 0, -47, 3.2);
  paint(ctx, shade(who.bow, -0.1), -50, -44, { lw: 1.6 });
  ctx.restore();
}

// ------------------------------------------------------- tickets and coins

// A booking ticket: a shape and a color, plus the sitting as sun or moon.
function ticketShape(ctx, shape, x, y, s, color) {
  if (shape === 'acorn') return acornMark(ctx, x, y, s * 0.9, { nut: color });
  if (shape === 'star') {
    starPath(ctx, x, y, 18 * s);
    return paint(ctx, color, y - 18 * s, y + 18 * s, { lw: 2.6 });
  }
  if (shape === 'heart') {
    heartPath(ctx, x, y + 4 * s, 26 * s);
    return paint(ctx, color, y - 16 * s, y + 16 * s, { lw: 2.6 });
  }
  return ING.leaf(ctx, x, y, s * 1.1);
}

function sittingMark(ctx, id, x, y, s = 1) {
  if (id === 'moon') Art.moon(ctx, x, y, 22 * s);
  else Art.sun(ctx, x, y, 22 * s);
}

function ticketCard(ctx, ticket, x, y, w = 240, h = 140, { glow = false } = {}) {
  card(ctx, x, y, w, h, { color: '#fffdf4', glow, r: 18 });
  // A torn-off stub down the left edge.
  ctx.save();
  rr(ctx, x, y, w, h, 18);
  ctx.clip();
  ctx.fillStyle = '#ffe9d6';
  ctx.fillRect(x, y, 14, h);
  ctx.restore();
  ticketShape(ctx, ticket.shape, x + w * 0.3, y + h * 0.48, h / 44, ticket.color);
  if (ticket.sitting) sittingMark(ctx, ticket.sitting, x + w * 0.72, y + h * 0.45, h / 110);
  acornMark(ctx, x + w * 0.72, y + h * 0.82, h / 320);
}

// Coins as countable dots, the way a price is read in the window.
// `slots` keeps a fixed number of places, so a row of coins never reflows
// as they are spent: the empty places are drawn as quiet outlines.
function coinDots(ctx, x, y, n, { size = 26, gap = 8, dim = false, slots = 0 } = {}) {
  const count = Math.max(n, slots);
  const total = count * size + (count - 1) * gap, x0 = x - total / 2 + size / 2;
  for (let i = n; i < slots; i++) {
    const cx = x0 + i * (size + gap);
    circle(ctx, cx, y, size / 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(190,175,150,.5)';
    ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    const cx = x0 + i * (size + gap);
    circle(ctx, cx, y + 3, size / 2);
    ctx.fillStyle = 'rgba(120,90,40,.18)';
    ctx.fill();
    circle(ctx, cx, y, size / 2);
    paint(ctx, dim ? '#e6dcc8' : '#ffd34d', y - size / 2, y + size / 2, { lw: 2.4, line: dim ? '#c9c0ae' : '#d69614' });
    acornMark(ctx, cx, y - size * 0.06, size / 90);
  }
  if (n === 0) {
    circle(ctx, x, y, size / 2);
    paint(ctx, '#eee6d8', y - size / 2, y + size / 2, { lw: 2.4, line: '#cfc6b6' });
  }
}

// One coin, for the purse and the paying tray.
function drawCoin(ctx, x, y, r, { lifted = false } = {}) {
  if (lifted) groundShadow(ctx, x, y + r * 0.9, r * 0.8, r * 0.25, 0.18);
  circle(ctx, x, y, r);
  paint(ctx, '#ffd34d', y - r, y + r, { lw: r * 0.14, line: '#d69614' });
  circle(ctx, x, y, r * 0.78);
  ctx.strokeStyle = 'rgba(214,150,20,.5)';
  ctx.lineWidth = r * 0.08;
  ctx.stroke();
  acornMark(ctx, x, y - r * 0.05, r / 22);
}

// --------------------------------------------------------- venue furniture

// The striped awning over a storefront or a pass window.
function awning(ctx, x, y, w, h, color) {
  ctx.save();
  rr(ctx, x, y, w, h, h * 0.45);
  ctx.clip();
  const n = Math.max(4, Math.round(w / 56));
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? '#fff7e8' : color;
    ctx.fillRect(x + i * (w / n), y, w / n + 1, h);
  }
  ctx.restore();
  rr(ctx, x, y, w, h, h * 0.45);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = shade(color, -0.3);
  ctx.stroke();
  // A scalloped hem.
  for (let i = 0; i < Math.max(4, Math.round(w / 56)); i++) {
    const sw = w / Math.max(4, Math.round(w / 56));
    ellipse(ctx, x + sw * (i + 0.5), y + h, sw * 0.5, sw * 0.18);
    ctx.fillStyle = i % 2 ? '#fff7e8' : color;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

// A booth: mint upholstery with a high scalloped back. The front hides
// seated feet, so it is drawn in two pieces.
function boothBack(ctx, x, y, w, h, color) {
  const n = 5, sw = w / n;
  for (let i = 0; i < n; i++) {
    ellipse(ctx, x + sw * (i + 0.5), y + 10, sw * 0.52, 22);
    paint(ctx, color, y - 12, y + 32, { lw: 3 });
  }
  box(ctx, x, y + 6, w, h, 18, color, { lw: 3 });
  ctx.strokeStyle = hexA(shade(color, -0.25), 0.8);
  ctx.lineWidth = 2;
  for (let i = 1; i < n; i++) {
    ctx.beginPath();
    ctx.moveTo(x + sw * i, y + 14);
    ctx.lineTo(x + sw * i, y + h - 6);
    ctx.stroke();
  }
}

function boothFront(ctx, x, y, w, h, color) {
  box(ctx, x, y, w, h, 16, shade(color, -0.08), { lw: 3 });
  box(ctx, x + 8, y - 10, w - 16, 26, 13, shade(color, 0.12), { lw: 2.5 });
}

// The restroom sign: a door with a hamster on it, readable without words.
function restroomSign(ctx, x, y, s = 1, { glow = false } = {}) {
  ctx.save();
  if (glow) {
    ctx.shadowColor = '#ffd34d';
    ctx.shadowBlur = 16 + Math.sin(Game.time * 5) * 6;
  }
  box(ctx, x - 44 * s, y - 34 * s, 88 * s, 68 * s, 12 * s, '#8bc9b3', { lw: 3 });
  ctx.restore();
  box(ctx, x - 30 * s, y - 24 * s, 60 * s, 50 * s, 8 * s, '#fff7e8', { lw: 2.5 });
  // A little hamster silhouette and a drop of water.
  ctx.fillStyle = '#4a7f6d';
  circle(ctx, x - 6 * s, y - 8 * s, 9 * s);
  ctx.fill();
  for (const dx of [-13, 1]) {
    circle(ctx, x + dx * s, y - 16 * s, 4 * s);
    ctx.fill();
  }
  rr(ctx, x - 16 * s, y + 1 * s, 20 * s, 18 * s, 7 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 17 * s, y - 2 * s);
  ctx.quadraticCurveTo(x + 23 * s, y + 7 * s, x + 17 * s, y + 10 * s);
  ctx.quadraticCurveTo(x + 11 * s, y + 7 * s, x + 17 * s, y - 2 * s);
  paint(ctx, '#7cc6ff', y - 2 * s, y + 10 * s, { lw: 2 });
}

// A paw-print, for the trail to the restroom.
function pawPrint(ctx, x, y, s = 1, alpha = 0.5) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#c9a98a';
  ellipse(ctx, x, y, 9 * s, 7 * s);
  ctx.fill();
  for (const [dx, dy] of [[-8, -8], [-3, -11], [3, -11], [8, -8]]) {
    circle(ctx, x + dx * s, y + dy * s, 3.2 * s);
    ctx.fill();
  }
  ctx.restore();
}
