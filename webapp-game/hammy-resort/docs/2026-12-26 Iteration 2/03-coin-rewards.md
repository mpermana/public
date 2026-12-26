# Phase 3 · Keep coins flowing during ordinary play

## Code integration

Use Activity.complete in js/activities.js for earned coins. Issue a stable activity instance ID at start and award once on meaningful completion. Keep Rewards.addStars unchanged since js/location.js also awards exploration stars. For pickups persist scene ID, spot ID and next eligibility. Check hits before walking in js/location.js. Define initial spots in js/scenes/outdoor.js and test the restaurant table and village party hotspots for conflicts.

## Player experience

- Give two coins for completing a meaningful activity such as a playground ride, puzzle, garden watering or cleanup. Give one for a smaller routine such as returning a tray. Reward a completed activity once per occurrence. Allow replay. Never reward eating extra food, spending, borrowing or tipping.
- Place three to five collectible coins per area. Put one in plain sight along the natural route, one near a landmark and one behind an optional discovery such as lifting a leaf. Keep them away from doors, dialogue and food controls. Use a warm glint, soft chime and visible flight to the purse. Support tapping or walking nearby.
- Replenish individual spots after two minutes of active exploration or two completed activities, whichever comes first. Persist pickup IDs and progress. Scene changes alone do not reset them. When spendable cash drops below one ordinary meal, guide attention to a nearby coin without interrupting an order.
- Add a picture history to the purse. Show where the last few coins came from and where they went. Let a child tap the fountain icon to hear “You found a coin by the fountain!”

**Ship check.** Starting empty, earn a typical meal through one short outing without borrowing. Verify repeated scene entry does not duplicate pickups. Simulate ten minutes of mixed play and report income versus menu prices. Adjust rewards if routine play still leaves frequent shortfalls.

