// The restaurant rules, without a browser: the fullness rule that every
// edible thing in the game goes through, leftovers, old saves, and a bill
// that can only ever be paid once.
//
//   node --test tests/
//
// js/restaurant.js and js/state.js are loaded into a vm context with small
// stubs, the same way tests/narration.test.cjs loads js/audio.js.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function setup() {
  const store = {};
  const context = vm.createContext({
    console,
    setTimeout,
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; },
    },
    clamp: (n, lo, hi) => Math.min(hi, Math.max(lo, n)),
    UI: { flyStars() {}, bumpStars() {}, updateHud() {} },
    Snd: { star() {} },
    Game: { scene: { sim: true }, go() {} },
  });
  vm.runInContext(
    read('js/restaurant.js') + '\n' + read('js/state.js') +
    '\nglobalThis.api = { get S() { return S; }, set S(v) { S = v; }, Save, Clock, Needs, Purse, Fullness, Body, Visit, DISHES, VENUE, freshState, mergeState };',
    context,
  );
  const api = context.api;
  api.Save.reset();
  api.S.started = true;
  api.S.coins = 5;
  return api;
}

// ------------------------------------------------------------- fullness

test('the first bite of a serving tops the tummy up to exactly full', () => {
  const { S, Fullness } = setup();
  for (const [from, want] of [[12, 100], [99, 100], [0, 100], [99.9, 100]]) {
    S.needs.hunger = from;
    Fullness.serve({ id: `s${from}`, applied: false, bites: 0 });
    assert.equal(Math.round(S.needs.hunger), want, `${from} -> ${want}`);
  }
});

test('a bite on a full tummy adds twenty points, up to the cap', () => {
  const { S, Fullness } = setup();
  for (const [from, want] of [[100, 120], [140, 160], [155, 160], [160, 160]]) {
    S.needs.hunger = from;
    Fullness.serve({ id: `o${from}`, applied: false, bites: 0 });
    assert.equal(Math.round(S.needs.hunger), want, `${from} -> ${want}`);
  }
});

test('the cap is configurable and nothing goes past it', () => {
  const { S, Fullness } = setup();
  S.restaurant.cap = 130;
  S.needs.hunger = 125;
  Fullness.serve({ id: 'capped', applied: false, bites: 0 });
  assert.equal(S.needs.hunger, 130);
  assert.equal(Fullness.atCap(), true);
});

test('later bites of the same serving are for fun only', () => {
  const { S, Fullness } = setup();
  const serving = { id: 'one', applied: false, bites: 0 };
  S.needs.hunger = 40;
  assert.equal(Fullness.serve(serving), true);
  assert.equal(Math.round(S.needs.hunger), 100);
  assert.equal(Fullness.serve(serving), false);
  assert.equal(Fullness.serve(serving), false);
  assert.equal(Math.round(S.needs.hunger), 100);
});

test('a fresh second helping is a new serving and counts again', () => {
  const { S, Fullness } = setup();
  S.needs.hunger = 30;
  Fullness.serve({ id: 'first', applied: false, bites: 0 });
  Fullness.serve({ id: 'second', applied: false, bites: 0 });
  assert.equal(Math.round(S.needs.hunger), 120);
});

test('plain water never fills the tummy', () => {
  const { S, Fullness } = setup();
  S.needs.hunger = 50;
  assert.equal(Fullness.serve(null, { water: true }), false);
  assert.equal(S.needs.hunger, 50);
});

test('every edible activity goes through the rule, not just restaurants', () => {
  const { S, Needs } = setup();
  S.needs.hunger = 12;
  Needs.apply({ hunger: 30, fun: 5 });          // a small snack
  assert.equal(Math.round(S.needs.hunger), 100);
  Needs.apply({ hunger: 30 });                  // and another
  assert.equal(Math.round(S.needs.hunger), 120);
});

test('decay spends the extra first and never dips below zero', () => {
  const { S, Needs } = setup();
  S.needs.hunger = 150;
  Needs.tick(60);
  assert.ok(S.needs.hunger < 150, 'fullness drops');
  assert.ok(S.needs.hunger > 100, 'an hour does not wipe out the extra');
  Needs.tick(60 * 48);
  assert.ok(S.needs.hunger >= 0);
});

test('the meter splits into a full base and a patterned extension', () => {
  const { Needs } = setup();
  assert.deepEqual(Needs.split(60), { base: 60, over: 0 });
  assert.deepEqual(Needs.split(100), { base: 100, over: 0 });
  const over = Needs.split(130);
  assert.equal(over.base, 100);
  assert.ok(over.over > 0 && over.over <= 100);
});

// ------------------------------------------------------------ leftovers

test('boxed leftovers remember that their first bite was already counted', () => {
  const { S, Visit } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  const line = Visit.order('pancakes');
  line.arrived = true;
  Visit.bite(line);
  assert.equal(line.serving.applied, true);
  assert.equal(Visit.boxUp(line), true);
  assert.equal(S.restaurant.leftovers.length, 1);
  assert.equal(S.restaurant.leftovers[0].applied, true);
  assert.equal(S.restaurant.leftovers[0].dish, 'pancakes');
  // A box is packed once, however many times the button is tapped.
  assert.equal(Visit.boxUp(line), false);
  assert.equal(S.restaurant.leftovers.length, 1);
});

test('leftovers eaten later do not fill the tummy twice', () => {
  const { S, Visit, Fullness } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  const line = Visit.order('pancakes');
  line.arrived = true;
  S.needs.hunger = 20;
  Visit.bite(line);
  Visit.boxUp(line);
  const box = S.restaurant.leftovers[0];
  S.needs.hunger = 20;
  assert.equal(Fullness.serve(box), false);
  assert.equal(S.needs.hunger, 20);
});

// --------------------------------------------------------------- paying

test('a bill is settled exactly once, however many taps arrive', () => {
  const { Visit, Purse } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  Visit.order('pancakes');                 // three coins
  assert.equal(Visit.total(), 3);
  assert.equal(Purse.available(), 2, 'the coins are held while the food cooks');
  const first = Visit.settle(1);
  assert.equal(first.ok, true);
  assert.equal(first.tip, 1);
  assert.equal(Purse.coins(), 1, 'five coins, three for food, one thank you');
  const second = Visit.settle(1);
  assert.equal(second.ok, false);
  assert.equal(second.already, true);
  assert.equal(Purse.coins(), 1, 'the second tap takes nothing');
});

test('the same bill with no tip leaves two coins', () => {
  const { Visit, Purse } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  Visit.order('pancakes');
  Visit.settle(0);
  assert.equal(Purse.coins(), 2);
});

test('a tip is never more than the purse can spare', () => {
  const { S, Visit, Purse } = setup();
  S.coins = 3;
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  Visit.order('pancakes');
  assert.deepEqual(Visit.tipRange(), [0], 'nothing left over, so no tip is offered');
  const r = Visit.settle(2);
  assert.equal(r.tip, 0);
  assert.equal(Purse.coins(), 0);
});

test('tipping can be switched off per venue', () => {
  const { Visit, VENUE } = setup();
  assert.equal(VENUE.garden.tipping, false);
  Visit.walkIn('garden', 'family');
  Visit.seat('booth');
  Visit.order('garden_salad');
  assert.deepEqual(Visit.tipRange(), [0]);
  assert.equal(Visit.settle(2).tip, 0);
});

test('an empty purse can still order the complimentary house dish', () => {
  const { S, Visit } = setup();
  S.coins = 0;
  Visit.walkIn('acorn', 'alone');
  assert.equal(Visit.price('acorn_soup'), 0);
  assert.equal(Visit.affordable('acorn_soup'), true);
  assert.equal(Visit.affordable('pancakes'), false);
  Visit.seat('booth');
  Visit.order('acorn_soup');
  assert.equal(Visit.total(), 0);
  assert.equal(Visit.settle(0).ok, true);
  assert.equal(S.coins, 0);
});

test('every venue always has something an empty purse can order', () => {
  const { S, Visit, VENUE } = setup();
  S.coins = 0;
  for (const id of Object.keys(VENUE)) {
    Visit.abandon();
    Visit.walkIn(id, 'alone');
    assert.ok(VENUE[id].dishes.some(d => Visit.affordable(d)), `${id} has an affordable dish`);
  }
});

test('leaving before ordering costs nothing and releases the hold', () => {
  const { S, Visit, Purse } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  assert.equal(Purse.available(), 5);
  Visit.abandon();
  assert.equal(Visit.get(), null, 'nothing was ordered, so there is nothing to come back to');
  assert.equal(Purse.available(), 5, 'and nothing was ever held');
  assert.equal(S.coins, 5);
});

test('walking out mid-meal keeps the meal and its hold, to be resumed', () => {
  const { Visit, Purse } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  Visit.order('pancakes');
  assert.equal(Purse.available(), 2);
  Visit.abandon();
  assert.ok(Visit.get(), 'the visit is still there to go back to');
  assert.equal(Purse.available(), 2, 'the coins stay promised to the food');
  assert.equal(Purse.coins(), 5, 'but nothing has been spent');
  assert.equal(Visit.owing(), true);
});

test('a booking with nothing ordered can be cancelled outright', () => {
  const { Visit, Purse } = setup();
  Visit.book('acorn', 'family', 'sun');
  Visit.checkIn();
  Visit.seat('booth');
  Visit.abandon();
  assert.equal(Visit.get(), null);
  assert.equal(Purse.available(), 5);
});

// ------------------------------------------------------------ the visit

test('one resumable record carries the whole visit', () => {
  const { S, Visit } = setup();
  Visit.book('noodle', 'mom', 'moon');
  const v = Visit.get();
  assert.equal(v.venue, 'noodle');
  assert.equal(v.party, 'mom');
  assert.equal(v.sitting, 'moon');
  assert.ok(v.ticket.shape && v.ticket.color, 'the ticket is a picture, not a number');
  Visit.checkIn();
  Visit.seat('window');
  const line = Visit.order('noodles');
  line.arrived = true;
  Visit.bite(line);
  // A reload is the save being read back: everything is still there.
  const copy = JSON.parse(JSON.stringify(S));
  assert.equal(copy.restaurant.visit.table, 'window');
  assert.equal(copy.restaurant.visit.order[0].dish, 'noodles');
  assert.equal(copy.restaurant.visit.order[0].serving.applied, true);
  assert.equal(copy.restaurant.visit.phase, 'eating');
  assert.equal(Visit.owing(), true, 'the bill is still open');
  Visit.settle(0);
  assert.equal(Visit.owing(), false);
  Visit.finish();
  assert.equal(Visit.get(), null);
  assert.equal(S.restaurant.stamps.noodle, 1, 'the souvenir stamp is kept');
});

test('a visit interrupted and resumed is not charged twice', () => {
  const { S, Visit, Purse } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  const line = Visit.order('pancakes');
  line.arrived = true;
  Visit.bite(line);
  Visit.settle(0);
  // The page reloads: the saved state is read back and settled again.
  const reloaded = JSON.parse(JSON.stringify(S));
  S.restaurant = reloaded.restaurant;
  S.coins = reloaded.coins;
  assert.equal(Purse.coins(), 2);
  assert.equal(Visit.settle(0).already, true);
  assert.equal(Purse.coins(), 2);
});

test('a favourite hearted in the window is remembered for the table', () => {
  const { S, Visit } = setup();
  Visit.favorite('pancakes');
  assert.equal(Visit.isFavorite('pancakes'), true);
  Visit.favorite('pancakes');
  assert.equal(Visit.isFavorite('pancakes'), false, 'tapping the heart again lets it go');
  Visit.favorite('noodles');
  assert.deepEqual(S.restaurant.favorites, ['noodles']);
});

// ------------------------------------------------------------ old saves

test('a save from before the restaurants still loads', () => {
  const { freshState, mergeState } = setup();
  const old = {
    version: 1, started: true,
    hamster: { name: 'Nutmeg', fur: 'cream' },
    needs: { hunger: 80, energy: 42 },
    time: { minute: 500, day: 3 },
    counts: { breakfast: 4 },
  };
  const s = mergeState(freshState(), old);
  assert.equal(s.hamster.name, 'Nutmeg');
  assert.equal(s.needs.hunger, 80, 'old needs are kept as they were');
  assert.equal(s.counts.breakfast, 4);
  assert.equal(typeof s.coins, 'number', 'a purse appears');
  assert.ok(s.restaurant, 'a restaurant record appears');
  assert.equal(s.restaurant.visit, null);
  assert.deepEqual(s.restaurant.favorites, []);
  assert.deepEqual(s.restaurant.leftovers, []);
  assert.ok(s.body && typeof s.body.avg === 'number');
});

test('a save made mid-meal comes back with the meal intact', () => {
  const { S, Visit, freshState, mergeState } = setup();
  Visit.walkIn('acorn', 'family');
  Visit.seat('booth');
  const line = Visit.order('pancakes');
  line.arrived = true;
  Visit.bite(line);
  const saved = JSON.parse(JSON.stringify(S));
  const s = mergeState(freshState(), saved);
  assert.equal(s.restaurant.visit.order[0].dish, 'pancakes');
  assert.equal(s.restaurant.visit.order[0].serving.applied, true);
  assert.equal(s.restaurant.visit.held, 3, 'the coins are still held');
});

// ------------------------------------------------------------ the body

test('body shape follows fullness between bounds and never grades anyone', () => {
  const { S, Body } = setup();
  S.body.avg = Body.LEAN;
  S.body.meal = 0;
  const lean = Body.girth();
  S.body.avg = Body.ROUND;
  S.body.meal = 60;
  const round = Body.girth();
  assert.ok(round.x > lean.x && round.y > lean.y, 'rounder is wider');
  assert.ok(round.x < 1.2 && round.y < 1.1, 'and only a little, so nothing clips');
  // The rolling average is bounded, whatever happens.
  S.body.avg = 1000;
  assert.ok(Body.roundness() <= 1);
  S.body.avg = -1000;
  assert.ok(Body.roundness() >= 0);
});

test('a daily allowance tops the purse up without taking anything away', () => {
  const { S, Purse } = setup();
  S.coins = 1;
  Purse.allowance();
  assert.equal(S.coins, Purse.DAILY);
  S.coins = 9;
  Purse.allowance();
  assert.equal(S.coins, 9, 'a saved-up purse is never emptied');
});
