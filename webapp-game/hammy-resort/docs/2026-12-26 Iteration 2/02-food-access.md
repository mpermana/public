# Phase 2 · Buy the food I picked, even with zero coins

## Code integration

In js/state.js extend freshState and normalize old saves after mergeState. Keep stars and unlocks separate. If the checkout is absent, map RESTAURANTS menu names in js/games/home.js to stable IDs and prices, defaulting to six coins. Keep RESTAURANT_FOODS for art. Add a one-item basket, confirmation and receipt before adding more complex service. Replace automatic finish with a decision to continue or pay. Never let the shared Done shortcut bypass a pending bill. Preserve the original free route. Store holds, funding source and settled order ID with the visit in S, saving each mutation together. A repeated callback must return the existing result.

## Player experience

Deliver relief before building a bank. Keep the existing free house meal. Also make every selected dish obtainable immediately.

- Set the welcome purse to 30 coins or enough for five typical entrées, whichever is greater. Calculate once from the median standard entrée price, with a fallback of six coins per meal. Bring existing wallets up to that floor once during migration. Preserve larger balances, open orders and held funds. Never regrant on reload.
- If a basket costs eight and only three spendable coins remain, show the dish, three owned coins and five empty outlines. Ask “We need five more. Who can help?” Offer “Ask family” and “Use credit” in the bubble. Keep a back arrow to edit the basket and a free meal option. No forced trip to the bank.
- Let a familiar family portrait answer a pretend call. “Of course! Here are five coins.” Animate a gift equal to the shortfall into the wallet and reserve it for the order. No repayment, refusal, cooldown or real contact. If no family characters exist, add a friendly caregiver. Allow skipping the greeting.
- Offer unlimited resort credit for the shortfall, even with an existing balance. Explain “Borrow five now. Pay it back later.” Confirm with coin pictures. Never preselect borrowing. Reserve the credit portion on confirmation and create the debt only at settlement. Add the interest lesson in phase 4 and disclose the terms before any interest-bearing borrowing. Earlier borrowing stays interest-free.
- Show spendable coins in a tappable purse. Use one transaction ID per order change. Recalculate holds against the whole unpaid basket, releasing unused credit first. Family gifts remain gifts. A canceled order releases holds. An optional tip uses available cash only.

**Ship check.** Buy an eight-coin dish with zero and three coins via each route. Test an existing debt, repeat taps, cancellation and reload before and after payment. The food stays selected, cash never goes negative and settlement happens once.

