# Bodywise Companion

**Be Bodywise customers don't quit the product. They quit the wait.**

Scan the QR code on a Be Bodywise pack and get a companion for the 90 days it takes the product to work. No login, no download, nothing leaves the phone.

### [Open the live app →](https://bebodywisee.netlify.app)
Best on a phone. To see a full journey in one tap, choose **"Just looking? See week 6 with sample data"** on the first screen.

![Bodywise Companion: home, guided routine, progress and time-lapse reel](docs/hero.png)

<sub>A concept prototype by Aryan Duggal for the Mosaic Fellowship Builder Challenge. Not an official Bodywise product. Built with Claude Code.</sub>

## The problem
Bodywise is honest that results take about 3 months. The gap is the middle of those 3 months. Five customer interviews kept showing the same four doubts:

> "Not seeing results as quickly as I expected made me wonder whether the product was actually working."
>
> "I thought maybe my application technique was wrong."
>
> "Sometimes I forget or skip it because of my busy schedule."
>
> "With the opaque roll-on tube, it's hard to tell how much serum is left until it runs out mid-application."

And one showed what fixes it: *"I saw no results, then realised it would take some months, and kept using it."*

4 of 5 bought through Instagram ads, Nykaa or quick commerce, so they never reach the Be Bodywise app. The pack is the one touchpoint every buyer holds.

## The idea
One screen that answers the four doubts at the moment they happen.

| Doubt | What the companion does |
|---|---|
| Is it working? | A 20 second photo every Sunday with week 1 shown faintly on top so it lines up, plus one tap: less, same or more. The weeks become a time-lapse reel she can save or share. A verdict reads the trend honestly, including "Time to ask" when nothing changes. |
| Am I doing it right? | A guided routine: each scalp zone with a timer, haptics, the screen kept awake and an optional voice coach in English or Hindi. |
| I forget | A 90 tick ring, one tick per day, and reminders added straight to the phone's own calendar (.ics). No push server needed. |
| How much is left? | Days left in the tube, an "order by" date with 4 days for delivery, and a link to the real product page. |

When she is still stuck, "Ask an expert" copies a summary of her weeks and opens the Be Bodywise app, so the expert starts with context.

For reviewers: tap **Just looking? See week 6 with sample data** on the first screen. The sample photos are labelled drawings, not real results. "Behind this" explains the system and the metrics it would move: routine adherence, repeat order rate and app installs.

## Products
Hair Growth Roll-On Serum, Biotin Hair Gummies, 6% AHA BHA Underarm Roll On and 1% Salicylic Acid Body Wash. Each has its own routine, milestones and questions. Every step, timeline and milestone comes from Bodywise's own product pages; nothing is invented. See [DESIGN_NOTES.md](DESIGN_NOTES.md). A QR code can link straight to a pack with `?pack=serum`, `gummies`, `underarm` or `bodywash`.

## Decisions worth knowing
- Static site, no backend, no accounts, no analytics. State is in `localStorage` with an in-memory fallback; photos stay in IndexedDB on the phone.
- The reel is drawn on a canvas and recorded with MediaRecorder on the phone. Where a browser cannot export video, it says so and suggests a screen recording.
- Pack length is an editable estimate, because the pages give volume, not number of uses.
- Installable as a PWA. Works in dark mode, respects reduced motion, every tap target is at least 44px.
- Vite, React, TypeScript, hand-written CSS, lucide icons, Geist type. About 70 KB gzipped.

## How it got here
The [`storyboard/`](storyboard) folder has the design rounds before the build (v3 to v6), including ideas that were dropped, such as counting hair strands, which nobody would actually do.

## Run it
```bash
npm install
npx playwright install chromium   # first time only
npm run dev                       # local dev server
npm run build                     # static site in dist/
npm test                          # 31 Playwright tests, light and dark screenshots in shots/
```
