// The resort's restaurants: the venues and their dishes, Hammy's purse of
// play coins, the fullness rule that every edible thing in the game goes
// through, and the single resumable record of a restaurant visit.
//
// This file is loaded before state.js and holds no drawing: the pictures live
// in js/scenes/restaurant.js. Nothing here punishes a child — leaving is free,
// an affordable meal is always on the menu, and no clock ever counts down.

// ------------------------------------------------------------------ dishes

// Every dish has an unmistakable silhouette and color (drawn in code, see
// DISH_ART), the pictures of what goes into it, and a price in play coins.
// The same id is used in the window, the menu, the order, the kitchen pass,
// the table, the leftovers box and the receipt.
const DISHES = {
  pancakes: {
    id: 'pancakes', name: 'Pancake Stack', price: 3, color: '#f7c873',
    ings: ['flour', 'egg', 'strawberry'], say: 'A pancake stack with a strawberry crown!',
  },
  berry_tart: {
    id: 'berry_tart', name: 'Berry Tart', price: 2, color: '#ff9ec4',
    ings: ['flour', 'milk', 'berry'], say: 'A pink berry tart!',
  },
  bunny_rice: {
    id: 'bunny_rice', name: 'Bunny Rice', price: 3, color: '#ffd98a',
    ings: ['rice', 'carrot', 'honey'], say: 'Bunny rice in a golden curry pool!',
  },
  noodles: {
    id: 'noodles', name: 'Noodle Bowl', price: 2, color: '#8bd3c7',
    ings: ['noodle', 'carrot', 'leaf'], say: 'A teal noodle bowl with a carrot flower!',
  },
  garden_salad: {
    id: 'garden_salad', name: 'Garden Salad', price: 2, color: '#9ad97f',
    ings: ['leaf', 'tomato', 'carrot'], say: 'A crunchy garden salad!',
  },
  // The house dish: always on the menu, and free when the purse is empty, so
  // there is never a visit where nothing can be ordered.
  acorn_soup: {
    id: 'acorn_soup', name: 'Acorn Soup', price: 1, color: '#f0b265', house: true,
    ings: ['acorn', 'milk', 'leaf'], say: 'Warm acorn soup — the house favorite!',
  },
};

// Water is poured at the table and never counts as food (see Fullness).
const WATER = { id: 'water', name: 'Cool water', price: 0, color: '#9fdcff' };

// ------------------------------------------------------------------ venues

// Three sit-down venues share one visit: the same check-in, seating, menu,
// meal, bill and payment, with their own menu, staff, colors and little
// ritual. `tipping` is per venue, so the thank-you tip can be switched off.
const VENUES = [
  {
    id: 'acorn', name: 'Acorn Café', tagline: 'Pancakes by the sea',
    awning: '#ff9b8f', wood: '#e8b985', seat: '#8bc9b3', wall: '#fff3e0',
    dishes: ['pancakes', 'berry_tart', 'acorn_soup'],
    host: { name: 'Biscotti', fur: { main: '#fbf7f2', light: '#ffffff', dark: '#d2c8bd', ear: '#ffc2d1' }, vest: '#8a5a37', bow: '#ff8a7a' },
    server: { name: 'Waffle', fur: { main: '#f3d3a2', light: '#fffaf0', dark: '#c9a274', ear: '#f9c2c2' }, vest: '#8bc9b3', bow: '#ffd34d' },
    ritual: 'sun', ritualLabel: 'Sun stamp', tipping: true,
  },
  {
    id: 'noodle', name: 'Noodle Nook', tagline: 'Slurpy bowls and lids to lift',
    awning: '#7cc6ff', wood: '#d39a63', seat: '#9fd8ff', wall: '#eef7ff',
    dishes: ['noodles', 'bunny_rice', 'acorn_soup'],
    host: { name: 'Udon', fur: { main: '#b07a52', light: '#f6e4d0', dark: '#82563a', ear: '#efb0a6' }, vest: '#4a7fae', bow: '#ffffff' },
    server: { name: 'Miso', fur: { main: '#b9b3c4', light: '#f7f5fb', dark: '#8a8399', ear: '#f5b9c6' }, vest: '#7cc6ff', bow: '#ff8fb8' },
    ritual: 'lid', ritualLabel: 'Lift the lid', tipping: true,
  },
  {
    id: 'garden', name: 'Garden Bistro', tagline: 'Leaves picked this morning',
    awning: '#9ad97f', wood: '#c98f5b', seat: '#ffd6e5', wall: '#f3fbe9',
    dishes: ['garden_salad', 'bunny_rice', 'acorn_soup'],
    host: { name: 'Clover', fur: { main: '#f8c76a', light: '#fff8e6', dark: '#c99a3e', ear: '#f9b4a8' }, vest: '#5fae4f', bow: '#ffd6e5' },
    server: { name: 'Sprout', fur: { main: '#e8a85c', light: '#fff4e2', dark: '#b97a3c', ear: '#f7b5b5' }, vest: '#9ad97f', bow: '#ffffff' },
    ritual: 'sprig', ritualLabel: 'Sprig in the vase', tipping: false,
  },
];
const VENUE = Object.fromEntries(VENUES.map(v => [v.id, v]));

// Who can come along, as portraits rather than words.
const GROUPS = [
  { id: 'alone', name: 'Just me', who: [] },
  { id: 'mom', name: 'Me and Mom', who: ['mom'] },
  { id: 'dad', name: 'Me and Dad', who: ['dad'] },
  { id: 'family', name: 'All of us', who: ['mom', 'dad'] },
];
const GROUP = Object.fromEntries(GROUPS.map(p => [p.id, p]));

// A sitting is a picture, not a time: the sun is lunch, the moon is dinner.
const SITTINGS = [
  { id: 'sun', name: 'Sunny lunch', at: 12 * 60 },
  { id: 'moon', name: 'Moonlit dinner', at: 18 * 60 },
];
const SITTING = Object.fromEntries(SITTINGS.map(s => [s.id, s]));

// The shape and color on a booking ticket, matched to the host's book.
const TICKET_SHAPES = ['acorn', 'star', 'heart', 'leaf'];
const TICKET_COLORS = ['#ff8fb8', '#ffd34d', '#7ed99a', '#7cc6ff'];

// ------------------------------------------------------------------- purse

// Play coins only: a few are in the purse each day, they are never earned by
// doing better or lost by doing worse, and an empty purse still eats well.
const Purse = {
  DAILY: 5,

  coins() { return S.coins || 0; },

  // Coins already promised to the order on the table.
  held() { return S.restaurant?.visit?.held || 0; },

  // What a new order is allowed to cost.
  available() { return Math.max(0, this.coins() - this.held()); },

  // Pocket money for the day, topped up (never taken away) each morning.
  allowance() {
    if (this.coins() < this.DAILY) S.coins = this.DAILY;
    Save.mark();
  },

  reserve(n) {
    const v = S.restaurant?.visit;
    if (v) v.held = Math.max(0, n);
    Save.mark();
  },

  release() { this.reserve(0); },

  // The only place coins leave the purse.
  spend(n) {
    S.coins = Math.max(0, this.coins() - Math.max(0, n));
    Save.mark();
    return S.coins;
  },
};

// ---------------------------------------------------------------- fullness

// The hunger gauge is read as fullness: 0 empty, 100 comfortably full, and up
// to a configurable cap above that for a big meal. A serving is applied once,
// however many bites are taken, and leftovers remember that it already
// counted, so nothing can be eaten twice for twice the fullness.
const Fullness = {
  FULL: 100,
  CAP: 160,
  BITE: 20,

  cap() { return S.restaurant?.cap || this.CAP; },
  value() { return S.needs.hunger; },
  over() { return Math.max(0, this.value() - this.FULL); },
  atCap() { return this.value() >= this.cap() - 0.5; },

  // What the first bite of `serving` would make the gauge read.
  preview(from = this.value()) {
    return from < this.FULL ? this.FULL : Math.min(this.cap(), from + this.BITE);
  },

  // The first bite of a new serving. Later bites of the same serving, plain
  // water and boxed-up leftovers change nothing. Returns true if it counted.
  serve(serving = null, { water = false } = {}) {
    if (water) return false;
    if (serving && serving.applied) return false;
    S.needs.hunger = this.preview();
    if (serving) serving.applied = true;
    this.bump();
    if (S.needs.hunger >= 38) S.hungerVoiceDone = false;
    Save.mark();
    return true;
  },

  // A small, reversible belly for the meal that just happened.
  bump() {
    S.body = S.body || { avg: 62, meal: 0 };
    S.body.meal = Math.min(1, (S.body.meal || 0) + 0.6);
  },

  // Something to say once Hammy is as full as can be, with no fuss about it.
  capLine() { return 'My tummy feels full. Let\'s save some!'; },
};

// How round Hammy looks: a little for this meal, and a bounded rolling
// average of fullness over several meals for the lasting silhouette. Body
// shape is never a score: nothing in the game reads it back.
const Body = {
  LEAN: 40, ROUND: 130,

  // Follows fullness slowly while the child is playing.
  tick(dt) {
    const b = S.body = S.body || { avg: 62, meal: 0 };
    const target = clamp(S.needs.hunger, this.LEAN, this.ROUND);
    b.avg = clamp(b.avg + (target - b.avg) * Math.min(1, dt * 0.02), this.LEAN, this.ROUND);
    if (b.meal > 0) b.meal = Math.max(0, b.meal - dt * 0.012);
  },

  // 0 leaner … 0.5 usual … 1 softly rounder.
  roundness() {
    const b = S.body || { avg: 62, meal: 0 };
    const base = (clamp(b.avg, this.LEAN, this.ROUND) - this.LEAN) / (this.ROUND - this.LEAN);
    return clamp(base * 0.8 + (b.meal || 0) * 0.2, 0, 1);
  },

  // Torso scale for drawHamster: head, paws, feet and hat stay put.
  girth() {
    const r = this.roundness();
    return { x: 0.93 + r * 0.15, y: 0.96 + r * 0.08 };
  },
};

// ------------------------------------------------------------------- visit

// One visit at a time, saved as it goes, so closing the tab in the middle of
// a meal loses nothing: the phase, the table, what was ordered, which
// servings have already counted and whether the bill has been settled.
const VISIT_PHASES = ['booked', 'checkin', 'waiting', 'seated', 'ordering', 'cooking', 'eating', 'bill', 'paying', 'done'];

const Visit = {
  get() { return S.restaurant?.visit || null; },
  venue() { const v = this.get(); return v ? VENUE[v.venue] : null; },
  is(...phases) { const v = this.get(); return !!v && phases.includes(v.phase); },
  active() { const v = this.get(); return !!v && v.phase !== 'done'; },

  // A booking made at the map or the host stand, kept until it is used.
  book(venueId, party, sitting) {
    const seed = (Clock.total() + venueId.length) % 4;
    const v = {
      venue: venueId, phase: 'booked', party, sitting,
      ticket: { shape: TICKET_SHAPES[seed], color: TICKET_COLORS[(seed + venueId.length) % 4], sitting, party },
      table: null, order: [], tip: 0, paid: 0, held: 0, settled: false, boxed: false,
      bites: 0, startedAt: Clock.total(),
    };
    S.restaurant.visit = v;
    Save.mark();
    return v;
  },

  // Walking in: no ticket, straight to the host.
  walkIn(venueId, party = 'family') {
    const v = this.book(venueId, party, null);
    v.ticket = null;
    v.phase = 'checkin';
    Save.mark();
    return v;
  },

  // Arriving for a booking.
  checkIn() {
    const v = this.get();
    if (!v) return;
    v.phase = 'checkin';
    Save.mark();
  },

  phase(p) {
    const v = this.get();
    if (!v || !VISIT_PHASES.includes(p)) return;
    v.phase = p;
    Save.mark();
  },

  seat(table) {
    const v = this.get();
    if (!v) return;
    v.table = table;
    v.phase = 'seated';
    Save.mark();
  },

  // What a dish costs now: the house dish is complimentary when the purse
  // cannot afford anything else.
  price(dishId) {
    const d = DISHES[dishId];
    if (!d) return 0;
    if (d.house && Purse.available() < d.price) return 0;
    return d.price;
  },

  affordable(dishId) { return this.price(dishId) <= Purse.available(); },

  // One tap, one line on the bill: a repeated tap on the same dish is a
  // second helping only if it is asked for again after the first arrives.
  order(dishId) {
    const v = this.get();
    if (!v || !DISHES[dishId]) return null;
    const line = {
      dish: dishId, price: this.price(dishId),
      serving: { id: `${v.venue}-${dishId}-${v.order.length}-${Math.floor(v.startedAt)}`, applied: false, bites: 0, boxed: false },
      arrived: false,
    };
    v.order.push(line);
    Purse.reserve(this.total());
    Save.mark();
    return line;
  },

  // The line being eaten right now (the last one that has arrived).
  current() {
    const v = this.get();
    if (!v) return null;
    return [...v.order].reverse().find(l => l.arrived) || null;
  },

  // A bite: the first one of a serving fills Hammy up, the rest are for fun.
  bite(line = this.current()) {
    const v = this.get();
    if (!v || !line) return false;
    const counted = Fullness.serve(line.serving);
    line.serving.bites++;
    v.bites++;
    // A bite means the meal has started: a reload lands back in it.
    if (v.phase !== 'eating') v.phase = 'eating';
    Save.mark();
    return counted;
  },

  // Box up what is left, once, keeping the flag that says it already counted.
  boxUp(line = this.current()) {
    const v = this.get();
    if (!v || !line || line.serving.boxed) return false;
    line.serving.boxed = true;
    S.restaurant.leftovers.push({ dish: line.dish, venue: v.venue, applied: line.serving.applied, day: S.time.day });
    Save.mark();
    return true;
  },

  total() {
    const v = this.get();
    return v ? v.order.reduce((a, l) => a + l.price, 0) : 0;
  },

  // A thank-you tip of nothing, one coin or two, never more than is left.
  tipRange() {
    const ven = this.venue();
    if (!ven?.tipping) return [0];
    const spare = Purse.coins() - this.total();
    return [0, 1, 2].filter(t => t <= spare);
  },

  // Paying, once. A second tap, a reload or a repeated callback all land
  // here and are turned away, so nothing is ever charged twice.
  settle(tip = 0) {
    const v = this.get();
    if (!v) return { ok: false };
    if (v.settled) return { ok: false, already: true, total: v.paid, tip: v.tip };
    const bill = this.total();
    // A tip is only ever what this venue allows and the purse can spare.
    const tipping = VENUE[v.venue]?.tipping;
    const safeTip = tipping ? clamp(Math.round(tip) || 0, 0, Math.max(0, Purse.coins() - bill)) : 0;
    const total = bill + safeTip;
    v.tip = safeTip;
    v.paid = total;
    v.settled = true;
    v.held = 0;
    v.phase = 'paying';
    const before = Purse.coins();
    Purse.spend(total);
    Save.mark();
    return { ok: true, bill, tip: safeTip, total, before, left: Purse.coins() };
  },

  // Walking out: the souvenir stamp, the leftovers and a clean slate.
  finish() {
    const v = this.get();
    if (!v) return;
    const ven = VENUE[v.venue];
    if (v.settled && ven) S.restaurant.stamps[ven.id] = (S.restaurant.stamps[ven.id] || 0) + 1;
    v.phase = 'done';
    S.restaurant.visit = null;
    Save.mark();
  },

  // Leaving before anything was ordered costs nothing and keeps nothing.
  abandon() {
    const v = this.get();
    if (!v) return;
    if (!v.order.length) {
      Purse.release();
      S.restaurant.visit = null;
    }
    Save.mark();
  },

  // Is there a bill still to settle? (Then the way out is a guided checkout.)
  owing() {
    const v = this.get();
    return !!v && v.order.length > 0 && !v.settled;
  },

  // Hearts on a dish in the display case, carried into the seated menu.
  favorite(dishId) {
    const list = S.restaurant.favorites;
    const i = list.indexOf(dishId);
    if (i >= 0) list.splice(i, 1);
    else list.push(dishId);
    Save.mark();
    return i < 0;
  },
  isFavorite(dishId) { return S.restaurant.favorites.includes(dishId); },
};
