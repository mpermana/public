# Hollowmere

A dependency-free, playable browser RPG starter inspired by the exploration and party-based adventures of classic Ultima games. All setting, story and pixel artwork are original.

Open **index.html** in a modern browser. No install or build step is required. Google Fonts are optional; system fonts work offline.

## Playing

- WASD / arrow keys: move. Click a clear tile to walk a route.
- E: interact with nearby villagers, the inn, or the watchtower.
- I: inventory and healing. J: quest journal. R: camp.
- F5 or Save journey: save to browser localStorage on this device.

Find Warden Aldric in Ashford, follow the western road to the old watchtower, and restore the beacon. Encounters are turn-based. Visit the inn or camp to recover. The opening chapter has a complete quest, three encounters, consumables, provisions, defeat recovery, a chapter ending, and local saving/loading.

## Files

- `index.html`: accessible game interface and dialogs.
- `style.css`: responsive visual design.
- `game.js`: canvas tile renderer, pathfinding, game state, encounters, quest and saving.

The world is 28 × 18 tiles at 32 pixels per tile. Edit the map-generation section, `buildings`, and `enemies` in `game.js` to extend it. Save data is versioned under `hollowmere-save`.
