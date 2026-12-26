// One speech bubble that holds its own question *and* its answers.
//
// Every "Would you like more?" in the game used to put the question in a
// banner at the top of the screen and the answers in a row of buttons along
// the bottom, so a grown-up had to point across the screen to explain where
// to tap. A Choice keeps the question, the pictured answers and their tap
// areas inside the same outline, anchored to whoever is asking.
//
// Nothing here reads: every answer is a picture with a word under it, the
// question is spoken, each answer is highlighted as it is named, and the
// whole tile is the tap target. There is no timer and no wrong answer.

const Choice = {
  // Big enough for a toddler's finger: the smallest tile is well past the
  // 56 logical pixels the brief asks for, with 18 between tiles.
  MIN: 56,
  GAP: 18,
  PAD: 26,

  // Is this scene asking something right now?
  active(scene = Game.scene) { return !!scene?.choice; },

  // --------------------------------------------------------------- opening

  // spec: {
  //   at: {x, y}          who or what is asking (design coords)
  //   question            the words in the bubble, also spoken
  //   say                 what to speak instead of `question`
  //   answers: [{ id, label, sub, say, color, emoji, dish, coins, draw, onPick }]
  //   onPick(answer)      when any answer is chosen
  //   extra(ctx, box)     an illustration above the answers (coins owed, …)
  //   extraH              how tall that illustration is
  //   hint                a quiet nudge after a long pause
  //   dismissible         a tap outside puts it away again
  //   onDismiss()
  // }
  open(scene, spec) {
    const answers = (spec.answers || []).filter(Boolean);
    Speech.stop();
    scene.choice = {
      ...spec,
      answers,
      t: 0,
      idle: 0,
      hinted: false,
      focus: 0,
      named: -1,
      // A fresh choice ignores the very first moments so the tap that opened
      // it cannot fall straight through onto an answer.
      blockT: 0.22,
      tiles: [],
    };
    const words = spec.say || spec.question || '';
    if (words) Speech.say(words);
    scene.choice.qDur = Math.min(5.5, 0.9 + words.split(/\s+/).length * 0.26);
    Snd.soft?.();
    return scene.choice;
  },

  close(scene) {
    if (!scene.choice) return;
    // Stop whatever was being said about the old answers.
    Speech.stop();
    scene.choice = null;
    scene.rebuild?.();
  },

  // --------------------------------------------------------------- layout

  // How big each answer tile is, and how they are arranged. Tiles stack into
  // two columns rather than run off the side of a narrow screen.
  layout(ctx, c) {
    const n = c.answers.length;
    const pictured = c.answers.some(a => a.draw || a.dish || a.emoji || a.coins !== undefined);
    const tw = Math.max(this.MIN, pictured ? (n > 3 ? 300 : 272) : 320);
    const th = Math.max(this.MIN, pictured ? 212 : 104);
    let cols = Math.min(n, 3);
    // Two rows instead of one long row when three tiles would not fit.
    while (cols > 1 && cols * tw + (cols - 1) * this.GAP > W - 160) cols--;
    const rows = Math.ceil(n / cols);
    ctx.font = `700 32px ${FONT}`;
    const qLines = wrapLines(ctx, c.question || '', Math.max(420, cols * tw), 32);
    const qH = c.question ? qLines.length * 40 + 16 : 0;
    const extraH = c.extra ? (c.extraH || 120) : 0;
    const w = Math.max(cols * tw + (cols - 1) * this.GAP, ...qLines.map(l => ctx.measureText(l).width)) + this.PAD * 2;
    const h = qH + extraH + rows * th + (rows - 1) * this.GAP + this.PAD * 2 + 10;
    // Anchored to the speaker, flipped below when there is no room above, and
    // always kept inside the safe area with the caption band left clear.
    const top = 176, bottom = H - 24;
    const ax = c.at?.x ?? W / 2, ay = c.at?.y ?? H / 2;
    let y = ay - 56 - h, flip = false;
    if (y < top) {
      y = ay + 64;
      flip = true;
      if (y + h > bottom) y = clamp(bottom - h, top, bottom - h);
    }
    const x = clamp(ax - w / 2, 24, Math.max(24, W - 24 - w));
    return { x, y, w, h, cols, rows, tw, th, qLines, qH, extraH, flip, ax, ay };
  },

  // The tappable rectangle of each answer, in the same coordinates the
  // drawing uses, so what is seen and what is pressed can never drift apart.
  tiles(L, c) {
    const out = [];
    const rowW = i => Math.min(L.cols, c.answers.length - Math.floor(i / L.cols) * L.cols);
    c.answers.forEach((a, i) => {
      const r = Math.floor(i / L.cols), k = i % L.cols, inRow = rowW(i);
      const spanW = inRow * L.tw + (inRow - 1) * this.GAP;
      const x = L.x + L.w / 2 - spanW / 2 + k * (L.tw + this.GAP);
      const y = L.y + this.PAD + L.qH + L.extraH + r * (L.th + this.GAP);
      out.push({ a, i, x, y, w: L.tw, h: L.th });
    });
    return out;
  },

  // -------------------------------------------------------------- drawing

  draw(ctx, scene) {
    const c = scene.choice;
    if (!c) return;
    const L = this.layout(ctx, c);
    const tiles = this.tiles(L, c);
    c.tiles = tiles;
    c.box = L;
    // A light veil: enough to lift the bubble forward, never so much that the
    // dish or the face asking about it disappears.
    ctx.fillStyle = 'rgba(58,44,38,.16)';
    ctx.fillRect(0, 0, W, H);
    // The tail, pointing at whoever is asking.
    const tipX = clamp(L.ax, L.x + 48, L.x + L.w - 48);
    ctx.save();
    ctx.shadowColor = 'rgba(74,58,92,.3)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    if (L.flip) {
      ctx.moveTo(tipX - 26, L.y + 6);
      ctx.lineTo(tipX + 26, L.y + 6);
      ctx.lineTo(tipX + 4, L.y - 34);
    } else {
      ctx.moveTo(tipX - 26, L.y + L.h - 6);
      ctx.lineTo(tipX + 26, L.y + L.h - 6);
      ctx.lineTo(tipX + 4, L.y + L.h + 34);
    }
    ctx.closePath();
    ctx.fillStyle = '#fffdf4';
    ctx.fill();
    // The outline that everything belongs inside.
    rr(ctx, L.x, L.y, L.w, L.h, 34);
    ctx.fillStyle = '#fffdf4';
    ctx.fill();
    ctx.restore();
    rr(ctx, L.x, L.y, L.w, L.h, 34);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#e8d9bd';
    ctx.stroke();
    // The question, inside the same outline as its answers.
    L.qLines.forEach((l, i) => drawText(ctx, l, L.x + L.w / 2, L.y + this.PAD + 30 + i * 40, 32, { color: PAL.ink }));
    // Hear it again.
    const rx = L.x + L.w - 40, ry = L.y + 38;
    circle(ctx, rx, ry, 26);
    ctx.fillStyle = '#ffe9a8';
    ctx.fill();
    drawEmoji(ctx, '🔊', rx, ry, 30);
    c.replayAt = { x: rx, y: ry };
    // Anything the question needs to show: coins owed, a running total.
    if (c.extra) {
      ctx.save();
      c.extra.call(scene, ctx, { x: L.x + this.PAD, y: L.y + this.PAD + L.qH, w: L.w - this.PAD * 2, h: L.extraH });
      ctx.restore();
    }
    // The answers themselves.
    for (const t of tiles) this.drawTile(ctx, scene, c, t);
    if (c.hintText) {
      drawText(ctx, c.hintText, L.x + L.w / 2, L.y + L.h - 16, 22, { color: '#a89bb8' });
    }
  },

  drawTile(ctx, scene, c, t) {
    const a = t.a, named = c.named === t.i, lit = named || (Input.lastDevice === 'key' && c.focus === t.i);
    const press = a.pressT > 0 ? 4 : 0;
    card(ctx, t.x, t.y + press, t.w, t.h, {
      color: a.disabled ? '#f1ebf6' : a.color || '#ffffff',
      glow: lit, r: 26, alpha: a.disabled ? 0.6 : 1,
    });
    const cx = t.x + t.w / 2, cy = t.y + press + (a.label ? t.h * 0.42 : t.h / 2);
    const art = Math.min(t.w - 48, t.h - (a.label ? 74 : 24));
    ctx.save();
    if (a.disabled) ctx.globalAlpha *= 0.55;
    if (a.draw) a.draw.call(scene, ctx, cx, cy, art);
    else if (a.dish) dishPicture(ctx, a.dish, cx, cy, Math.min(art * 1.25, t.w - 30), a.state || 'full');
    else if (a.coins !== undefined) coinDots(ctx, cx, cy, a.coins, { size: 34, gap: 10 });
    else if (a.emoji) drawEmoji(ctx, a.emoji, cx, cy, art);
    ctx.restore();
    if (a.label) {
      drawText(ctx, a.label, cx, t.y + press + t.h - (a.sub ? 50 : 30), a.size || 28, { color: PAL.ink, maxW: t.w - 24 });
      if (a.sub) drawText(ctx, a.sub, cx, t.y + press + t.h - 20, 21, { color: '#7b6a8f', maxW: t.w - 24 });
    }
    if (lit) {
      rr(ctx, t.x - 4, t.y + press - 4, t.w + 8, t.h + 8, 30);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffd34d';
      ctx.stroke();
    }
  },

  // --------------------------------------------------------------- timing

  tick(scene, dt) {
    const c = scene.choice;
    if (!c) return;
    c.t += dt;
    c.idle += dt;
    if (c.blockT > 0) c.blockT -= dt;
    for (const a of c.answers) if (a.pressT > 0) a.pressT -= dt;
    // Each answer lights up as it is named, so the words and the picture are
    // learnt together. Taps are accepted all the way through.
    const i = Math.floor((c.t - c.qDur) / 1.25);
    if (i >= 0 && i < c.answers.length && c.named < i) {
      c.named = i;
      const a = c.answers[i];
      if (a.say !== false) Speech.say(a.say || a.label || '', { interrupt: false });
    } else if (i >= c.answers.length && c.named !== -2) {
      c.named = -2;
    }
    // A quiet nudge after a long pause. No sound, no countdown: the words
    // appear under the answers and the first one starts to glow.
    if (!c.hinted && c.idle > 14) {
      c.hinted = true;
      c.hintText = c.hint || 'Tap a picture when you are ready.';
      c.named = 0;
    }
  },

  // ---------------------------------------------------------------- input

  // Returns true when the choice swallowed the tap, so the game underneath
  // never sees it. Everything inside the bubble, and the veil around it,
  // belongs to the question until it is answered.
  down(scene, p) {
    const c = scene.choice;
    if (!c) return false;
    if (c.blockT > 0) return true;
    c.idle = 0;
    c.hintText = null;
    if (c.replayAt && dist(p.x, p.y, c.replayAt.x, c.replayAt.y) < 40) {
      Speech.say(c.say || c.question);
      c.t = 0;
      c.named = -1;
      return true;
    }
    const t = (c.tiles || []).find(t => p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h);
    if (t) {
      if (t.a.disabled) {
        Snd.hmm();
        if (t.a.why) Speech.say(t.a.why);
        return true;
      }
      this.pick(scene, t.a);
      return true;
    }
    const b = c.box;
    const outside = b && (p.x < b.x || p.x > b.x + b.w || p.y < b.y || p.y > b.y + b.h);
    if (outside && c.dismissible) {
      const onDismiss = c.onDismiss;
      this.close(scene);
      onDismiss?.call(scene);
      return true;
    }
    // A tap on the picture being asked about says the question again rather
    // than doing nothing at all.
    if (outside) Speech.say(c.say || c.question);
    return true;
  },

  pick(scene, a) {
    const c = scene.choice;
    if (!c || c.picked) return;
    c.picked = true;
    a.pressT = 0.12;
    Snd.click();
    // Whatever was being read out stops the moment an answer is given.
    Speech.stop();
    scene.choice = null;
    a.onPick ? a.onPick.call(scene, a) : c.onPick?.call(scene, a);
    scene.rebuild?.();
  },

  // Keyboard and controller focus move through the same rectangles.
  key(scene, e) {
    const c = scene.choice;
    if (!c) return false;
    const n = c.answers.length;
    c.idle = 0;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowUp') { c.focus = (c.focus + n - 1) % n; return true; }
    if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'ArrowDown') { c.focus = (c.focus + 1) % n; return true; }
    if (e.code === 'Enter' || e.code === 'Space') {
      const a = c.answers[c.focus];
      if (a && !a.disabled) this.pick(scene, a);
      return true;
    }
    const d = Number(e.key);
    if (d >= 1 && d <= n) { this.pick(scene, c.answers[d - 1]); return true; }
    return false;
  },
};

// A tidy row of coins with empty outlines for the ones still needed: the
// picture behind "we need five more". Used by the menu, the shortfall
// question and the paying tray.
function coinsNeeded(ctx, x, y, have, need, { size = 34, gap = 10 } = {}) {
  coinDots(ctx, x, y, Math.min(have, need), { size, gap, slots: need });
}
