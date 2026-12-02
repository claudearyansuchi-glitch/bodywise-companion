# Bodywise Companion

A concept prototype by Aryan Duggal for the Mosaic Fellowship Builder Challenge. Not an official Bodywise product.

Scan the QR code on a Be Bodywise pack and get a calm companion for the first 90 days. No login, no download.

## The problem
Results from hair and body care take 1 to 4 months. In that wait, people do not know if they are using the product right, what normal progress looks like, or when they will run out. So they skip, doubt, run out or quit, and go to Google and Instagram for answers.

## The insight (5 customer interviews)
- 4 of 5 bought through Instagram ads, Nykaa or quick commerce. They never reach the Be Bodywise app, where the quiz, expert consult and chat live. The pack is the one touchpoint every buyer holds.
- The same four doubts came up again and again: "is it working?", "am I doing it wrong?", "I forgot or skipped", "how much is left?" (the roll-on tube is opaque).
- Quitting happens in weeks 3 to 8, when the product is working slowly and nothing is visible yet.

So the app does not sell. It keeps people in the routine long enough to see results, and routes real doubts to a Bodywise expert.

## Features
1. Onboarding in under 20 seconds: product, start date, how often.
2. Home: day X of 90 ring, the honest message for this phase, uses this week, days left in pack, check-in due. Extra reassurance in weeks 3 to 8.
3. Today: one-tap log with undo, streak, weekly count, product steps and the common mistake.
4. Timeline: week by week expectations, current week highlighted.
5. Weekly check-in: 1 to 5 versus day 1, "used as planned?", a chart and a plain-language insight.
6. Is this normal?: accordion of real doubts per product, plus a link to the Be Bodywise app to ask an expert.
7. Refill: days left, reorder-by date with a 4 day delivery buffer, "I opened a new pack", editable uses per pack, link to the real product page.
8. Explore with sample data: a 5 week journey in one tap, with a banner and a "Start my own" exit.
9. Day 1 vs today photos, stored only in the browser (IndexedDB), never uploaded.

Products covered: Hair Growth Roll-On Serum (25 ml), Biotin Hair Gummies (30), 6% AHA BHA Underarm Roll On (75 ml), 1% Salicylic Acid Body Wash (375 ml). Usage and timelines use only claims from Bodywise's own product pages. See [DESIGN_NOTES.md](DESIGN_NOTES.md) for the visual research and the facts used.

## Decisions worth knowing
- Brand colour is Bodywise blue (`#005995`), read from their CSS.
- "Uses per pack" is an editable estimate, because product pages give volume, not number of uses.
- No backend, no accounts, no analytics. State is in `localStorage` with an in-memory fallback.
- Built with Vite, React, TypeScript and hand-written CSS tokens (no Tailwind, to keep the bundle small), icons from lucide.

## Run it
```bash
npm install
npm run dev        # local dev server
npm run build      # static site in dist/
npm test           # Playwright end-to-end tests (builds and serves first)
```
First time only: `npx playwright install chromium`.
