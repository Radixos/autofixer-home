# Design decisions: home screen and drawer

STATUS: agreed in the design grill, 2026-12-13. Source of truth for the build.

## Decisions

| # | Decision | Why |
|---|----------|-----|
| D1 | App screens and README in Polish, informal "Ty". Code, comments and commits in English. | Polish drivers and Autofixer's own tone. |
| D2 | The home screen answers one question: "Czy moje auto jest OK i co dalej?" A hero block shows a status ring, one sentence and one main button. When everything is OK there is nothing to resolve, so the button is left out on purpose. | Drivers need a decision in two seconds, not a data table. No competitor gives one. |
| D3 | Data lives in local JSON (`src/data`): 2 cars, each with mileage, a fixed `asOf` date and items. (Built: a drawn car icon instead of a car photo; the item kind is not stored, it follows from whether `fixId` and `part` exist.) An item is either a `part` (brakes, tyres; has a DIY fix and a part) or a `deadline` (technical check, OC). Each item stores its due point (km or date), its warning margin and its `risk`: `safety`, `legal` or `comfort`. | Data is separated from view. The fixed `asOf` date makes the demo and the recording repeatable. |
| D4 | Remaining km and days are derived, never stored. Item state: `overdue` when nothing is left, `soon` when within its warning margin, `ok` otherwise. Car state: `stop` when an overdue item has `safety` or `legal` risk; `soon` when any item is overdue or soon; `ok` otherwise. The worst item drives the sentence and the main button. | One pure rule, testable. The risk field carries the domain fact (worn brakes are dangerous, an expired OC is illegal, late winter tyres are neither in Polish law), so the rule has no special cases. |
| D5 | Two interactions change the screen: the car switcher (car A starts at `soon`, car B at `stop`), and "Zrobione" on an item, which resets its due point by its interval so the state recalculates live. Tapping again undoes it. State lives in memory only. | Shows all three states and real logic, not a static picture. |
| D6 | One drawer component of our own, built with Gesture Handler and Reanimated: spring open, follows the finger, closes by swipe (distance or speed), backdrop tap and the Android back button. Motion runs on the UI thread and respects reduced motion. | No compatibility risk with Reanimated 4, full control of the feel, easy to explain and extend live. |
| D7 | Fix mode of the drawer (opened by the main button or a part item): title, difficulty, time, tools, a random tip (never the same as the last opening), a part photo, a bar chart "Warsztat vs. Ty" (cost), and the part card with a price range and "Pasuje do Twojego auta (VIN)". Content appears in sequence. | Covers every drawer requirement of the email. The chart answers the money question drivers worry about most. |
| D8 | AI mechanic demo: a field "Zapytaj mechanika AI" with 3 suggested questions on the home screen. A tap opens the same drawer in AI mode: the answer types in word by word, cites its sources (this car's data, the VIN catalogue), states its confidence, and ends with a button into the fix. Answers are scripted per car in the data; free text gets a fixed fallback answer. | Shows where the AI layer lives and how an accurate, grounded agent should answer, which is the job's core. No real AI by agreement. |
| D9 | Deadline items show their date and "Zrobione", with no drawer. When a deadline is the worst item, the main button is "Zrobione". | Every visible control works; no empty drawer for items with no part. |
| D10 | The drawer image is one bundled photo with a free licence (Wikimedia Commons, CC0 or CC-BY). Source and licence in the README. | Looks like a real shop product; licence is clear. |
| D11 | One screen, no router. Out of scope (go to "What I would do next"): profile, settings, add a car, monthly spend chart on home, real AI, persistence. | Small scope, polished. |
| D12 | Structure (updated in the quality pass: drawer state in `features/sheet/useSheet.ts`, cart in `useCart.ts`, content choice in `SheetRouter.tsx`; HomeScreen only lays out): `src/data` (JSON and types), `src/domain` (pure rules: status, tip picker; unit tested), `src/theme` (one theme file), `src/ui` (shared components), `src/features/home`, `src/features/sheet`. | Data, logic and view are separate; a small feature can be added live in one folder. |
| D14 | Car choice: the car button drops down a menu right under itself, listing all cars with their status. Replaces tap-to-cycle, then a bottom drawer (user feedback: cycling does not scale; a list from the bottom for a button at the top is counterintuitive). | One tap at any fleet size; the menu grows from what was tapped. |
| D15 | Done items sit in a "Zrobione" section under "Najbliższe" in the same card, so a row marked done slides there (300 ms ease-out). The change happens just after the drawer closes, so it is seen (user feedback: no jump, no long spring, no plain fade). | The motion explains where the item went. |
| D16 | No "Zrobione" button on rows. A row tap, or the hero button "Co mogę zrobić?", opens one drawer with every way to resolve the item: "Napraw sam" (guide), "Kup części", "Zapytaj mechanika" (when an answer exists) and "Już zrobione" / "Cofnij" (user feedback). Supersedes D9. | One entry point, several real options; marking done is a decision, not a stray tap. |
| D17 | Buying is step 2 of the fix: 3 distributor offers for the part, a kit of the small parts the job needs, and delivery judged against days of normal driving left. Kit lines covered by past orders start unchecked with "Masz z zamówienia z ..., więc pomijam. Brakuje? Dotknij, by dodać" (user feedback). The price range and DIY cost are derived from offers and kit, never stored. Distributors are shown as warehouses, not real company names. | Leads to the sale without pushing; acts on order history but lets the driver confirm. |
| D18 | The resolve drawer, the first one the main button opens, also carries the email's three drawer elements: a random fact about the item (`src/data/tips.json`, never the same twice in a row), a bar of how much of the service interval is left, and the part photo on "Napraw sam". The photo is named in the part data (`photo`, `photoAlt`) and resolved in `ui/partPhotos.ts`. | Review finding: the email treats "button opens a drawer with random text, image and chart" as one requirement; the user chose to meet it on the first drawer, not one step deeper. |
| D13 | No "Demo data" labels in the app. The README lists all placeholder content. | The user's ruling: the whole app is a demonstration. |

## Findings against the first idea

| # | Finding | Resolution |
|---|---------|------------|
| F1 | The email requires a chart inside the drawer; the first idea had the chart on the home screen. | D7: the "Warsztat vs. Ty" bar chart is in the drawer. The monthly chart is out of scope (D11). |
| F2 | "Ask the AI mechanic (soon)" broke the rule that every visible element works. | D8: a working scripted demo. |
| F3 | The drawer image needs a licence that allows use. | D10. |

## Generic design questions (no project grill pack)

- Real mechanism: parts wear with distance; deadlines run on calendar dates. Remaining = due point minus current mileage or date.
- Accumulation: none. "Zrobione" moves the due point by one interval; undo restores it.
- Facts encoded twice: none. Remaining values and states are derived on every render.
- Readers of the state: the hero (ring, sentence, button) and each timeline row.
- How the driver sees the problem and the lever: the hero sentence names the worst item; the main button opens its fix or marks it done.
- Invented numbers: warning margins, prices and intervals in the JSON are illustrative and listed in the README.
