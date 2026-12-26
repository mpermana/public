# 🐹 Hammy's Happy Resort

A gentle virtual-pet / life-simulation game for children aged 5 and up. Take
care of Hammy the hamster in a huge private resort: a dollhouse-style home
with ten rooms, a pool, sports courts, a playground, a garden, a barbecue
area, a games zone and a village of hamster friends. Hammy gets hungry,
sleepy and bored, and asks for things in a friendly voice, but nothing bad
ever happens if you do something else instead.

No build step, no downloads, no external services: plain HTML, CSS and
JavaScript. Every character and place is drawn in code (Canvas 2D); all
sounds and music are synthesized with the Web Audio API.

## Run it

Double-click `index.html`, or serve the folder:

```sh
python -m http.server 8000   # then open http://localhost:8000
```

Landscape works best (a tablet or laptop). The game saves itself in the
browser after every change and when the tab is closed.

## How to play

- **Main menu:** Play / Continue, *My hamster* (name and fur color), Settings.
- **World map:** tap a place and Hammy walks there along the paths. Drag to
  look around; scroll, pinch or use ➕ ➖ 🔭 to zoom. A 💭 bubble on a sign
  means Hammy would like to go there; *New!* marks places not visited yet.
- **Main House:** an open dollhouse. Tap a room and Hammy walks over (and
  up the stairs); arrows or a controller stroll him from room to room out
  there, and Enter goes inside. Inside a room, tap the floor to walk, tap an
  object to see what you can do with it, or walk through a side doorway to the
  next room — each doorway shows the room beyond it, hazy until Hammy steps up
  to the lit sill. The room at the left of every floor has the stairs (up at
  the back, down through the stairwell at the front), so the whole house can
  be walked without coming back out to the dollhouse.
- **Activity bar** (bottom left): everything you can do in the current place.
  Items with 💭 are things Hammy wishes for right now.
- **Little things:** rooms are full of small things to fiddle with, marked by a
  smaller badge than an activity — lamps and fires to switch on, curtains and
  blinds to pull, a plant to water, a pillow or a teddy to hug, a toaster to
  pop, a fridge to peek into, a drum to bang. They cost no time and change no
  needs, Hammy says something about each one, and a room stays the way it was
  left.
- **Top bar:** Hammy's face and mood, five need meters, the clock (tap it for
  the schedule), weather, time speed (▶️ normal, ⏩ double, ⏸️ paused) and stars.
- **Bottom buttons:** 🗺️ map · 🏠 home · 💭 what Hammy wants · 📅 schedule ·
  🐹 how Hammy is · ⚙️ settings.
- **Keyboard:** arrows or WASD walk, Enter / Space uses the nearest object,
  Esc pauses (or stops what Hammy is doing). Mini-games also use the keyboard.
- **Touch:** tap to walk and choose; optional on-screen arrows in Settings.
- **Controller:** plug in an Xbox pad (or any game pad) and press a button.
  The left stick or d-pad walks, A does things, B goes back, and the right
  stick aims a pointer for the mini-games. In menus the stick moves between
  the buttons and A presses one. Settings picks which pad to play with.
- **✋ Stop** cancels any activity at any time, without losing anything.

## What's inside

| Place | Things to do |
| --- | --- |
| 🍳 Kitchen | breakfast, lunch, family dinner, snacks (feed Hammy food by name), cook with Mom (picture recipe + stirring), wash the dishes |
| 🛁 Bathroom | shower and bubble bath (scrub, then rinse), brush teeth, wash hands, potty |
| 🛏️ Bedroom | sleep (time fast-forwards to morning), nap, rest, bedtime story with Mom, wardrobe |
| 🛋️ Living Room | watch TV (three cartoon channels), relax, read with Dad, play with Mom (pop and count bubbles), play with Dad (catch), family photos |
| 📖 Reading Room | six illustrated picture books with narration, tap-a-word, and a question at the end |
| ✏️ Study Room | letters and phonics pictures, counting to 20, adding, colors, shapes, big & small letters, drawing on the chalkboard |
| 🎹 Piano Room | two-octave piano (mouse, touch or keys Z–M and Q–I): free play, C major scale, *Twinkle Twinkle*, *Mary Had a Little Lamb*, *Ode to Joy*, a beat game and high / low listening |
| 🎤 Karaoke Room | six public-domain songs with highlighted lyrics and tap-along cues (no microphone needed) |
| 🧸 Playroom (attic) | block tower, jigsaw, tidy the toys, toy train, teddy tea party |
| 💞 Family Room | family board game, make up a story together, family hug |
| 🏊 Swimming Pool | swimming with Dad in the water, collect toys by color with Mom, kiddie-pool splashing, water slide, sun lounger |
| 🏀 Sports Complex | tennis (timing + aiming, forehand / backhand), basketball (pull back and shoot; with or without Dad), badminton rallies, running track (collect stars over two laps) |
| 🛝 Playground | slide, swing (push at the right moment), trampoline, sandcastle builder, ball-pit treasure hunt, seesaw with Dad, climbing dome, toy cars |
| 🌻 Garden | plant, water, weed and harvest five crops (growth stages are saved and keep growing over game time), pick and count apples, bug hunt with fun facts, flower quiz, count the veggies, fish pond |
| 🍢 Barbecue Area | make veggie skewers while Dad does the grilling, set the table, family picnic |
| 🍽️ Restaurants | three seaside venues (Acorn Café, Noodle Nook, Garden Bistro): look in the window and heart a favorite dish, book a table or walk in, check in with the host, wait with a pager, be seated, order from an illustrated menu, watch the cook, eat, box up what is left, match the bill and pay with play coins |
| 🕹️ Games Zone | memory cards, bowling (with bumpers), shape sorting, color sorting, jigsaw, air hockey |
| 🏘️ Friends Village | six friends (Pip, Nutmeg, Coco, Mochi, Biscuit, Sunny), each with a house, personality and favorite game; play together, share a snack, dance party, a friend's birthday party (a different friend each weekday), invite a friend to follow Hammy around the resort |

Mom and Dad move around the resort on their own daily routine; tap them for
hugs and games. Swimming always happens with a grown-up in the water, and
only Dad touches the barbecue grill.

## A restaurant visit

Every visit is one saved record, so it can be left and picked up again: the
booking, who came along, the table, what was ordered, which servings have been
started, what was boxed up, and whether the bill has been settled.

1. **Window shopping** — tap a dish behind the glass to hear its name, see
   what goes into it and count its price in coin dots; 🤍 hearts a favorite,
   which shows up again on the menu at the table. Nothing is bought here.
2. **Reserve or walk in** — *Table now* or *Book for later* (a sun sitting at
   midday, a moon sitting in the evening), with a picture ticket to match at
   the door. A booking can be changed or cancelled, and missing one costs
   nothing.
3. **Check in and wait** — the host waves, the ticket is matched to the page
   in the book, and if the table is not ready yet there is a pager, a menu to
   browse, a shape game, or *Ready now*. The table is held until the child is
   ready.
4. **Be seated** — the host walks at Hammy's pace, pulls out the chair and
   hands over the menu. Unfold the napkin, pour the water.
5. **Order** — up to three big pictures per spread, a close-up with the name
   spoken aloud, the price and what is left in the purse shown before
   anything is chosen, and the server repeating the order back in pictures to
   confirm or change.
6. **Wait and eat** — watch the cook through the pass, color a placemat or
   skip ahead. The plate that arrives is the same picture as the menu, in its
   full, partly eaten and empty states. Tap or drag the food to take a bite,
   then *More*, *All done* or *Box it up*.
7. **Restroom** — available from arrival to leaving, with footprints to
   follow, a stall door to close, a flush, and wet / soap / rub / rinse / dry.
   The visit waits exactly where it was. No accidents, no fuss.
8. **The bill** — match each dish to its picture on the receipt, count the
   coins, and add a thank-you of nothing, one or two coins (off at venues
   that do not take tips). The goodbye is the same whatever is chosen.
9. **Pay and leave** — drop coins on the tray, drag them, or let the server
   count; a pretend card works too. Change comes back, the receipt is stamped
   with the venue's own mark, the boxes come home. Leaving before ordering is
   free, and an unpaid bill can always be settled later.

Each venue keeps its own ritual: a sun stamp at the Acorn Café, a lid to lift
at the Noodle Nook, a sprig for the vase at the Garden Bistro.

## Play coins and the tummy

- **Play coins** are pretend money, drawn as acorn tokens and shown as
  countable dots. The purse is topped up to five each morning and never
  emptied by the game. Ordering holds the coins; paying spends them once,
  and nothing is ever charged twice, however many taps or reloads arrive.
- **The hunger meter is a fullness meter:** 0 is empty and 100 is comfortably
  full. The first bite of a new serving fills Hammy to exactly 100 if the
  tummy was below it, and otherwise adds 20 points up to a cap of 160 — so
  12 becomes 100, 99 becomes 100, 100 becomes 120 and 155 becomes 160. Later
  bites of the same serving are just for fun, a fresh helping counts again,
  and plain water never counts. Above 100 the meter keeps its full bar and
  grows a striped extension with the real percentage beside it, and the extra
  is what drains away first.
- **Hammy's shape** follows the tummy: a little rounder after a big meal, a
  little leaner after a long play, between fixed bounds. Nothing in the game
  grades, rewards or comments on it — at the cap Hammy simply says *"My tummy
  feels full. Let's save some!"*, and stopping is as easy as carrying on.

## Needs, time and rewards

- **Needs (0–100):** Hunger, Energy, Hygiene, Bladder, Fun, Learning, Social.
  They drift slowly with game time (slower while asleep) and every activity
  changes several of them. A low need only makes Hammy ask nicely, e.g.
  *"I'm getting hungry! Can we have a snack?"*
- **Mood:** happy, excited, hungry, sleepy, bored, dirty, curious, lonely,
  relaxed or proud, shown on Hammy's face and in the top bar.
- **Clock:** a 24-hour day (one game minute per real second at normal speed),
  day of the week, morning / afternoon / evening / night lighting, and
  weather (sunny, clouds, a few hours of gentle rain, then a rainbow).
  Finishing an activity moves the clock on by its expected duration.
- **Schedule:** the daily plan from 7:00 wake-up to 20:00 sleep is only a
  suggestion; every activity is always available. Hammy's wishes come from its
  needs, the schedule, its favorite activities and unexplored places.
- **Stars:** earned for every activity (more for finishing a mini-game nicely)
  and for discovering each new place. Stars are never spent; collecting them
  unlocks hats, clothes, new books, bedroom decorations, toys, garden
  decorations and piano extras. There are also 24 stickers for trying things
  (first song, three books, every place visited…). No purchases, no random
  prizes.

## Settings and saving

Settings: music, sounds, narration, voice (🐹 Cute or 🙂 Normal, which
voice, and a 🔊 Try button), on-screen arrows, volume and time speed.

Narration plays local character recordings when available, with device voices
for missing lines and custom names. Music lowers while a character speaks.
The device fallback uses gentle pitch changes and clear pacing; Mom, Dad and
friends have their own voices. The Settings voice picker and Try button preview
the device fallback. Free Windows voice recordings are included; for regeneration
or optional OpenAI voices, follow
[voice/README.md](voice/README.md). *Start over…* in
Settings erases the save after a second confirmation; starting a *New game*
from the menu also asks first. Everything is stored in `localStorage`
(`hammyResort.save.v1`).

## Code layout

```
index.html            page, HUD and panel skeleton; scripts load in order (no modules, so file:// works)
css/style.css         HUD, buttons, panels, menu
js/core.js            1600x900 design view, input (mouse, touch, pinch, keys), scenes + transitions, particles, canvas buttons
js/audio.js           sound effects, instruments, generated background music, narration
js/art.js             painting primitives, patterns, sky / day-night / weather, nature
js/props.js           furniture and equipment
js/characters.js      the hamsters: poses, moods, outfits; family and friends data
js/state.js           save data, clock, weather, needs, mood, stars, unlocks, stickers
js/activities.js      places, every activity, the schedule, wishes, and the activity flow
js/ui.js              HUD, navigation, popovers, panels, reward card, menu
js/location.js        walkable location scenes: pathfinding, objects, Mom / Dad / friends, in-place activities
js/scenes/map.js      the world map (and the menu background)
js/scenes/house.js    dollhouse overview and the ten rooms
js/scenes/outdoor.js  pool, sports, playground, garden, barbecue, games zone, village
js/restaurant.js      venues, dishes, the purse, the fullness rule and the one resumable visit record
js/restaurant-art.js  acorn emblem, dish pictures, staff, tickets, coins, awnings, booths
js/scenes/restaurant.js        the promenade (window shopping, booking) and the welcome inside
js/scenes/restaurant-table.js  at the table: menu, meal, bill, paying, and the restroom
js/games/base.js      mini-game frame + quiz, drag-and-drop, scrub, tap and steer patterns
js/games/*.js         the mini-games (home, learning, music, reading, sports, arcade, outside, family)
js/app.js             boot and main loop
```

### Adding things

- **An activity:** add an `act(...)` line in `js/activities.js` with its
  place (`where` scene and `spot`), minutes, need effects and stars, plus
  either `game: '<id>'` (a mini-game) or `inline: { kind }` (an in-place
  animation handled in `js/location.js`). Add the id to the object's `acts`
  in the scene definition so it shows up there.
- **A mini-game:** `defineGame('<id>', { init, tick, render, down, move, up,
  keyDown })` in a file under `js/games/`, or use `quizGame`, `dragGame`,
  `scrubGame`, `tapGame` or `steerGame` from `base.js`. Call `this.good()` /
  `this.oops()` for feedback and `this.finish(bonus)` when done.
- **A room:** `room('<id>', { shell, spots, family, draw, drawDyn, blocks })`
  in `js/scenes/house.js`, plus an entry in `ROOMS` and `HOUSE_ROOMS`.
- **A dish:** an entry in `DISHES` (`js/restaurant.js`) with its price,
  color, ingredient pictures and spoken line, a painter in `DISH_ART`
  (`js/restaurant-art.js`) handling `full`, `half` and `empty`, and the id in
  some venue's `dishes`. It then appears in the window, the menu, the order,
  the pass, the table, the box, the status panel and the receipt.
- **A restaurant:** an entry in `VENUES` with its colors, menu, host and
  server, `tipping`, and a `ritual` (`sun`, `lid` or `sprig`), plus a
  shopfront position in `STOREFRONTS` (`js/scenes/restaurant.js`).

### Tests

`node --test tests/` runs the unit tests: `tests/narration.test.cjs` for the
voice queue and `tests/restaurant.test.cjs` for the fullness rule, leftovers,
old saves, tips and single payment.

While developing, `index.html?scene=game:piano` (or `?scene=pool`,
`?scene=room:kitchen`…) jumps straight into a scene, and `?time=18.5` sets
the clock.
