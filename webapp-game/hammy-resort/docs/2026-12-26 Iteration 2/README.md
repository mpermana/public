# Hammy Happy Resort · Iteration 2
## A full table and a wallet of my own

Implement these changes in the existing game. Read [the restaurant brief](../2026-12-25%20Restaurants/Hammy-Happy-Resort-Restaurants.md) if available and inspect what has actually shipped. Keep existing characters, currency, art direction, navigation, localization and saves. Reuse the real purchase flow wherever food is sold. If a prerequisite is missing, build the smallest playable version needed for the current phase. Avoid unrelated rewrites.

Build in order, with a separate reviewable change per phase. If assigned one phase, implement and test that phase only. Otherwise proceed through all seven. Leave a playable build at each checkpoint. Include changed files, test results, screenshots on a phone and tablet, and remaining limitations. All amounts below are configurable play-money defaults. Use no real money, ads, external accounts or messages.

**North star playtest.** A child with an empty wallet points to strawberry pancakes, asks Grandma for help, orders them, adds noodles for a friend, chooses chopsticks and finishes lunch. Later the child finds a coin by the fountain and puts it toward a birthday cake. At no point should a grown-up need to point across the screen to explain where to tap.

## Baseline and scope

Reviewed the [public project](https://github.com/mpermana/public/tree/master/webapp-game/hammy-resort) on master. The Windows working tree was unavailable. These are implementation plans. First run git status and compare the local restaurant, purchase and save code with these findings. Keep newer local behavior and adapt the named integration points. Never introduce a second wallet or checkout.

The reviewed index.html loads plain scripts in order. Register any new script before its first consumer. The restaurant in js/games/home.js goes from brand to dish to eating and calls finish after 2.4 seconds. The reviewed state and purchase path show stars and no coin checkout. The reported insufficient-funds screen may therefore exist only in another revision. The December 25 brief describes intended behavior. Confirm each prerequisite in the running game.

## Delivery order

- [Phase 1 · Put the answer inside the question](01-prompts.md)
- [Phase 2 · Buy the food I picked, even with zero coins](02-food-access.md)
- [Phase 3 · Keep coins flowing during ordinary play](03-coin-rewards.md)
- [Phase 4 · Wallet, saving and borrowing](04-wallet.md)
- [Phase 5 · My first investment garden](05-investments.md)
- [Phase 6 · A table full of food and real utensil play](06-table.md)
- [Phase 7 · A birthday at the restaurant](07-birthday.md)

Ship 1–3 first. Then build 4 → 5 and 6 → 7 independently. Phase 6 requires phase 2. Phase 7 includes the final cross-phase walkthrough.

## Verification for each change

From hammy-resort run `node --test tests/narration.test.cjs` as a regression check. Follow its node:test and VM pattern for new focused tests of save migration, transaction replay and input routing. Run each new test file explicitly. The narration suite alone cannot verify wallet behavior. Use a separate browser profile for old-save fixtures. Check reload during every new pending state, including held cash and a pending family call. Verify that stars, unlocked outfits, friends and existing saves survive migration.

Use the previous brief for art direction and the individual phase files for acceptance criteria. Capture the before and after state of each interaction and report any unavailable prerequisite.
