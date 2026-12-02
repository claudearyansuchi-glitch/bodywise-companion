# Design notes: what Be Bodywise looks like

Sources: bebodywise.com home, `/product/hair-growth-serum-roll-on`, `/product/hair-pro-growth-pack`, `/product/hair-health-gummies`, `/product/6-aha-bha-underarm-roll-on-flora-75ml`, `/product/1-salicylic-acid-body-wash-350ml`, `/shop/hair`, `/shop/body-care`. Colour, font and radius values are read from the CSS custom properties (`--athena-*`) in the live product page.

## Biggest finding
Bodywise is **blue**, not plum or pink. My first prototype used a plum and coral palette that looked like a different brand. The rebuild uses their blue as the one brand colour.

## Colour (exact hex from their CSS)
| Role | Hex | Where it appears |
|---|---|---|
| Brand blue (primary, links, buttons) | `#005995` | most used colour on the page (53 uses) |
| Mid blue | `#4292C7` | secondary accents |
| Light blue wash | `#E6F5FF`, `#BADCF0` | selected states, soft panels |
| Text | `#101828`, `#212121` | headings and body |
| Muted text | `#666666`, `#8D8D8D` | captions |
| Surfaces | `#FFFFFF`, `#F5F5F5` | cards, page wash |
| Borders | `#E3E3E3`, `#C6C6C6` | hairlines |
| Yellow highlight | `#FDDC69`, `#F6CA4C`, `#FFD699` | offer and badge chips |
| Green | `#198775` (tints `#E7F3F1`, `#AFD9D2`) | positive states |
| Red | `#B23939` (tint `#FFF0F0`) | warnings |

## Type
Brand font is **MiSansLatin** with Inter as fallback (`--athena-font-family: MiSansLatin, Inter`). MiSans is not a public web font, so this build uses **Inter** (their own stated fallback). Headings are bold, tight, sentence case.

## Shape and components
- Buttons: radius 8px (large and medium), 6px (small), 4px (tiny). Solid blue primary with white text, light outline secondary. No pills for buttons.
- Cards: white on a `#F5F5F5` page, 1px `#E3E3E3` border, 12 to 16px radius, little or no shadow.
- Chips and badges: small, rounded, light tint with a darker text colour.
- Product pages run: Details, How to Use, selectors (Step 1, Step 2), ratings, FAQ, ingredients.

## Prices, ratings, labels
- Price: `₹569` with the MRP struck beside it (`₹599`) and a percent badge (`5% off`), "Incl of all taxes".
- Rating: a bare decimal (`4.7`), then `1m+ units sold` and `2.6k Reviewed`.
- Concern label above the product name, for example `Stage 2 Hair Loss`, `Stage 1 Hair Loss`, `Hair Thinning`, and a `FOR: Body Acne & Strawberry Skin` line. Stage 2 is defined in their FAQ as more than 100 strands of hair fall a day plus thinning.
- The companion app reuses this label pattern (small blue tag above the product name) and the `₹` format. It does not show prices it cannot verify, so reorder goes to the real page.

## Tone of copy
Their site is promotional and benefit-led, with emoji and superlatives. The companion deliberately is not: it is a calm coach. Short sentences, plain words, no hype, no em dashes, no emoji. It borrows only their facts.

## Real product facts used (only what appears on their pages)
| Product | Size | Usage on their page | Timeline on their page |
|---|---|---|---|
| Advanced Hair Growth Serum (Roll-On) | 25 ml | Apply the roll-on to the entire scalp for 2 minutes, twice daily, for 3 months. Scalp only, not hair strands. Leave-in, do not apply before washing hair. | Month 2 baby hair growth, Month 3 visible reduction in thinning, Month 4+ increase in hair volume |
| Biotin Hair Gummies | 30 gummies | Eat 1 gummy daily after a meal. Chew, no water needed. 3 month routine. | Month 3 visible gain in hair strength, Month 4 improved strength and texture, Month 6+ supports stronger hair |
| 6% AHA BHA Underarm Roll On | 75 ml (Flora) | Apply on the underarm skin, roll evenly, let it dry completely. Use daily (FAQ allows twice a day on clean skin). Not on broken or irritated skin. Patch test. | Change noticeable within 3 months |
| 1% Salicylic Acid Body Wash | 375 ml | Take some in palms or a loofah, apply on wet skin in circular motion, rinse thoroughly. Use daily for 3 months. Patch test. Not for very dry skin. | 3 months for best results |

The brief calls these "Underarm Roll-On" and "1% Salicylic Body Wash". Their real listings are the names above. The 375 ml body wash page slug says 350ml, the page itself says 375 mL.

## Claims deliberately not used
No percentages, "clinically proven" lines, or before and after claims. The pack page cites a clinical study figure, but this app does not repeat it, because the app is about the wait, not about selling results. "Uses per pack" is an estimate the person can edit, because the pages give volume, not a number of uses.

## How the companion uses this (v6 design system)
- **One brand colour.** Bodywise blue `#005995` fills the hero, the primary button and links. The yellow highlight `#FDDC69` is kept for moments that matter: month dots on the ring, the sample banner, the done check, "Coming up". Green and red only carry meaning (less hair fall, low pack).
- **Type.** Geist and Geist Mono, a close public cousin of MiSans and Inter: tight, neutral, good numerals. Big tabular numbers for the day count and stats, so progress reads at a glance.
- **Shape.** Their 8px button radius reads as e-commerce; a daily companion needs to feel softer and thumb-first, so buttons are 16px, cards 24px and the hero has a 36px bottom curve. Cards are white on a warm `#F2F2F0` wash, with no borders and no shadows.
- **One job per screen.** The home screen shows one action (today's routine), three tiles that each open one sheet, and one weekly row. Everything else lives in bottom sheets that the phone's back gesture closes.
- **Focus modes are dark.** The routine, camera and reel go full screen on near black so the content (the scalp map, the photo, the reel) is the only thing on screen, and it is easy on the eyes at 10 pm.
- **Drawings, not stock.** Packs are see-through line drawings so she can picture the level that the opaque tube hides. Sample photos are procedural drawings and are labelled as such.
- **Dark mode** swaps to a deep navy hero and a lighter blue for contrast. Reduced motion stops the reel animation and the burst.

## Links
- Reorder: the real product pages above.
- Expert chat: Be Bodywise on Google Play (`com.mosaicwellness.bebodywise`) or the App Store (`id6446192851`), chosen by device.
