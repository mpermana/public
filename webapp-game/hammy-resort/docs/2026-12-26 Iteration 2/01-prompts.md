# Phase 1 · Put the answer inside the question

## Code integration

In js/games/base.js the canvas draws the prompt separately from Btn.drawAll. Add an optional choice layout to drawPrompt and share the same rectangles with pointerDown, pointerUp and key. Consume input before the underlying game, including Done. Clear focus on dismissal. Keep plain narration banners unchanged. For DOM sheets in js/ui.js put actions inside the question group. Measure targets after canvas scaling in CSS pixels. Verify touch, keyboard and controller focus.

## Player experience

Fix the shared choice component first. Start with the “More?” interaction, then migrate food, ordering, checkout and other prompts that currently point to distant controls.

- Anchor one speech bubble to the speaker or relevant object. Put the question, pictured answers and their tap areas inside the same outline. For “Would you like more?” show a matching dish labeled “More” and a waving paw labeled “All done.” If food remains, offer a small pictured “Box it up” action in the same bubble. Make the entire answer tile tappable.
- Give “More” an explicit meaning. For food still on the plate, offer “Next bite.” For a new serving show “Order more” with its cost and confirm before adding to the bill. Never charge for a bite.
- Use at least 56 logical pixels per target and 12 between targets. Flip or stack the bubble at screen edges. Keep the dish, face and answers visible. Pin it above the safe area on small screens with a short pointer toward the subject. Pause camera motion during the choice.
- Speak the question, highlight each pictured answer as it is named and let the child replay it. Accept taps immediately. Give a quiet hint after inactivity. No timeout, reading requirement or duplicate footer buttons. Stop old narration when the answer changes. Prevent tap-through into the next choice.

**Ship check.** Play muted, test long translated labels and rotate mid-choice. Verify one tap produces one action and every answer stays inside the bubble.

