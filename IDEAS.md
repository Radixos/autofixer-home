# Ideas log (out of scope for this demo)

Source for the README section "Co zrobiłbym dalej". One line per idea.

- STATUS: open | Shop entry without a problem on screen (header "Sklep", car pre-selected). Deferred by the user, 2026-12-13.
- STATUS: open | Profile with log-out, settings, manage cars (add by VIN or the 3-step selector, remove).
- STATUS: open | Monthly spend chart on home: what I spent vs. what a workshop would charge.
- STATUS: open | Real AI mechanic: an agent with tools (car data, VIN catalogue, order history), evals for accuracy, asks follow-up questions before answering.
- STATUS: open | Persistence of done items and cart (local storage, then the .NET backend).
- STATUS: open | Workshop fallback: send the part to a partner workshop at a fixed labour price.
- STATUS: open | Order status on home ("Klocki w drodze"), then open the guide on delivery.
- STATUS: open | Service history filled from past orders, so wear predictions improve without typing.
- STATUS: open | Returns from the item (14 days).
- STATUS: open | Seasonal suggestions from car age and weather (battery, wipers, tyres at 7°C).
- STATUS: open | Scroll inside the drawer for very large system fonts.
- STATUS: open | Guides for more jobs (oil, tyres) and deadline helpers (OC offers, booking the technical check).
- STATUS: open | Undo toast after "Już zrobione" (today undo lives on the row under "Zrobione"). From the UX review.
- STATUS: open | Cart view: count on home, remove, checkout; the cart today only remembers that the kit was added, not which offer. From the UX review.
- STATUS: open | Tap to skip the AI typing effect (reduced motion already shows the full answer at once).
- STATUS: open | Check the VIN claim against real data once a parts catalogue exists; today every offer in the data is VIN-matched by contract.

## Defects found in the quality pass (fixed afterwards in their own commit)

- STATUS: fixed, needs phone check | DEFECT | src/features/home/MechanicCard.tsx:46 - the AI text input could sit under the keyboard. Fix: KeyboardAvoidingView + scroll to the input on keyboard show (HomeScreen). The emulator keyboard is in floating mode, so neither the defect nor the fix could be shown there.
- STATUS: fixed (copy.test.ts covers it) | DEFECT | src/features/sheet/PartsContent.tsx:141 - deliveryLine writes "zostało ok. 1 dni" for one day; should use formatDays (Polish plural).
- STATUS: fixed (copy.test.ts covers it) | DEFECT | src/features/sheet/PartsContent.tsx:140 - "... są po limicie" assumes a plural item title; fine for brake pads, wrong for a singular part.
- STATUS: fixed | DEFECT | App.tsx:15 - useFonts error is ignored: if the font fails to load, the app stays on a blank screen instead of falling back to the system font.
- STATUS: fixed | DEFECT | src/features/sheet/MechanicContent.tsx:16 - useTyping keeps its word count if the answer text changes while it types (only when car data changes with the drawer open).
