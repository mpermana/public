# Phase 6 · A table full of food and real utensil play

## Code integration

Replace this.food as the sole source of truth in js/games/home.js with persisted serving records. Use tableScene and tableFront to layer plates, paws and utensils. Keep this.eatT for animation only. Do not apply the restaurant activity's hunger bonus twice. In js/activities.js suppress the flat +50 for bite-managed meals while retaining social effects and stars. In js/state.js update both decay and effect clamps for hunger alone. Keep other needs at 100. Check HUD overflow and old saves. Preserve the existing generic meal behavior unless moving it to the same serving system.

## Player experience

This phase can follow phase 2 directly if restaurant work is prioritized. Reuse the same order and payment rules.

- Stage a round table with four visible serving positions on phones and up to six on larger screens. Keep a personal plate, cup and utensil rest separate. Bring a little rolling cart when full. Show every additional dish on swipeable shelves with large arrows. Never replace, stack invisibly or discard earlier food.
- Keep “Add a dish” beside the menu throughout the meal. Preview the total before confirming additions. Give each serving its own ID, remaining portions, recipient, location, billing state and first-bite flag. Allow two identical orders. Tap a dish then a destination, or drag to swap. Offer “Share,” “Eat” and “Pack” near the selected plate.
- Preserve the existing fullness rule per eater and serving. The first bite fills to 100 if below it, otherwise adds 20 up to 160. Splitting food must never repeatedly refill the same eater from the same serving. Guests eat their own portions. No need to clear plates to leave.
- Unfold a napkin to reveal a spoon, fork and beginner chopsticks. Animate scooping soup, spearing fruit, twirling noodles and pinching a dumpling. For chopsticks, tap to open, tap the food to close and lift, then tap Hammy to eat. A single assisted tap can complete the motion. Use generous snapping, no precision gestures or failure sounds. Allow fingers for suitable foods.
- Include a blunt decorative toothpick flag on a sandwich. Let the child lift it by the flag and put it in a holder before eating. Keep sharp picks away from mouths. Model wiping paws and placing utensils together when done.
- Draw utensil-specific paw poses, contact shadows and food on the utensil during travel. Keep plate contents consistent as portions disappear. Use an itemized receipt with matching pictures and quantities.

**Ship check.** Order seven dishes including duplicates on a phone. Swap, share, use chopsticks, box leftovers, visit the bathroom and reload. Verify quantities, positions, fullness and the bill. Exercise every action with taps only.

