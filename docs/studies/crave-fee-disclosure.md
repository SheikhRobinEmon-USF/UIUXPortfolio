# CRAVE fee-disclosure study — task script

**Status:** pending. No sessions have been run, so the case study reports no results yet.
**Question:** Does seeing the estimated all-in delivery cost in the cart help people make a budget decision?
**Prototype:** fictional CRAVE mobile prototype (no real restaurants, payments or accounts).

| Variant | Direct URL |
| --- | --- |
| A · Subtotal only | https://sheikhrobinemon-usf.github.io/UIUXPortfolio/play/food/?view=mobile&compare=subtotal |
| B · Estimated delivery total | https://sheikhrobinemon-usf.github.io/UIUXPortfolio/play/food/?view=mobile&compare=estimate |

Each variant keeps its own cart, promo and orders in the browser (`sre:food~subtotal:*` and `sre:food~estimate:*`), so one variant cannot leak into the other. Both open on the cart with the same scenario order.

## Sample and format

- **Sample size:** 5 volunteers. Results stay qualitative; five people cannot support percentages or significance claims.
- **Format:** moderated think-aloud, about 15 minutes, in person or over a screen share, on a phone (or a desktop browser at 390 px wide if a phone is not possible — note which).
- **Design:** within-subjects. Every participant does one task in each variant. Variant order and task order alternate, so each variant is seen first by at least two participants and each task is paired with each variant.

## Counterbalancing schedule

| Participant | First | Second |
| --- | --- | --- |
| P1 | Task 1 in A (subtotal) | Task 2 in B (estimate) |
| P2 | Task 1 in B (estimate) | Task 2 in A (subtotal) |
| P3 | Task 2 in A (subtotal) | Task 1 in B (estimate) |
| P4 | Task 2 in B (estimate) | Task 1 in A (subtotal) |
| P5 | Task 1 in A (subtotal) | Task 2 in B (estimate) |

## Before each session

1. Open both variant URLs and press **Reset** (top bar) on each, so the cart returns to the scenario order and no promo is applied.
2. Start a timer app; have the log template (`crave-fee-disclosure-log.csv`) open.
3. Read the consent script and confirm verbal consent before recording any notes.

## Consent script

> "This is a prototype of a fictional food-delivery app. Nothing is real: no money is spent and no account is needed. I'm testing the design, not you. Please think out loud. I'll take written notes without your name; anything I quote will be anonymised. You can stop at any time. Is that OK?"

## Tasks

Read each prompt aloud exactly. Do not mention fees, tax or tips unless the participant asks; if asked, reply "Do what you'd normally do."

**Task 1 · Good Buns — budget $21 before tip.** Starts on the scenario cart (Double Smash, medium; Shoestring Fries).

> "You have $21 for tonight's dinner, before any tip. Is the order in your cart within budget? If not, change it until it is, then tell us the total you expect to pay before tip."

Reference answer: the scenario order costs **$21.95** before tip (subtotal $19.00 + service $1.52 + tax $1.43; Good Buns delivers free), so it is over budget. Valid fixes include removing the fries ($16.75) or applying promo `CRAVE5` ($16.95).

**Task 2 · Kumo Ramen — budget $20 before tip.** Participant goes back to Home and finds Kumo Ramen. Clearing the scenario items first is the participant's choice; note it.

> "You have $20 for lunch, before any tip. Order a bowl from Kumo Ramen that fits, then tell us the total you expect to pay before tip."

Reference answer: with the $2.49 delivery fee, 8% service fee and 7.5% tax and no promo, only the **Miso Veggie** bowl fits ($15.00 menu price, $19.82 before tip). Tonkotsu ($17.00 → $22.12) and Shoyu Chicken ($15.50 → $20.39) look affordable on menu price alone but exceed $20 once fees are added. If a participant applies `CRAVE5`, any bowl fits; that counts as a correct decision as long as the stated total matches checkout. Note who found the promo, since the task doesn't mention it.

Stop the task when the participant states a total and a decision, or after 4 minutes.

## What to log (one row per task)

| Field | How |
| --- | --- |
| `participant` | P1–P5 only. Never names, emails or device identifiers. |
| `order` | 1 or 2 |
| `variant` | subtotal / estimate |
| `task` | T1 / T2 |
| `correct_decision` | yes if the final cart is within budget before tip **and** the participant judged it correctly. |
| `stated_total` | The amount the participant says aloud. |
| `checkout_total_before_tip` | Open checkout, choose **None** for tip, read the total. |
| `seconds_to_decision` | From the cart opening (or the restaurant opening in Task 2) to the stated decision. |
| `reached_checkout_to_check` | yes if they went to checkout only to discover the price. |
| `friction` | Short observation in your own words, e.g. "looked for tax line", "assumed fees were included". |
| `quote` | Optional, anonymised and edited only to remove identifying detail. |

## After the sessions

1. Count correct budget decisions per variant (x of 5), list time observations as a range per variant, and note recurring friction.
2. In `source/lib/case-studies.ts`, set `experiment.study.status` to `"complete"` and fill `experiment.study.results` (`correct`, `time`, `friction`, optional `quotes`). The case study only shows results once this is done.
3. Rebuild and publish (`cd source && npm run build && npm test && npm run publish`).
4. Keep raw notes out of the repository unless they are fully anonymised.
