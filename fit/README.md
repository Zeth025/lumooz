# Buddy wear measurements

Landmarks are taken from the rembg clay PNGs in `/public/buddies`.
Slots in `slots.json` (and `components/Buddy.tsx`) are **per buddy**, split by region.

## Regions

| Region | Used by |
| --- | --- |
| **eyes** (pupils) | glasses, blush |
| **head** (crown → forehead, width at eye line) | hat, headphones, bow, leaf |
| **side of head** | flower, star |
| **body / neck** | scarf, cape (cape is behind) |

Hat and leaf/bow never stack: wearing a hat drops leaf and bow.

## Facing

| Buddy | Facing | Notes |
| --- | --- | --- |
| mallow | front-right | eyes sit on the right of the pear |
| terra | front | round head, slight right-eye lift |
| sage | front | tall thin bean |
| blueprint | front | swirl is the crown — hat covers it |
| clover | front | two ears; hat sits on the **skull**, not ear tips |
| sprout | front-left | face is the **left pillar** of the U, not the full arch |

## Sprout (left face only)

Do not use full-arch width (~80%). At mid-body the left pillar is ~8–42% (w ≈ 34%).
Eyes: (14.7, 38.2) and (25.8, 38.3). Glasses / hat / headphones wrap that column.

## Files

- `buddies.json` — crown, pupils, head width, body, facing
- `slots.json` — CSS % `{left,top,w}` per accessory
- `debug/*-landmarks.png` — pupil + brim overlay
- `debug/*-sheet.png` — self-test composites (not required at runtime)
