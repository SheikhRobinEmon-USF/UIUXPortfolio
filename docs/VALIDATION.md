# Validation · 30 November 2026

## Automated checks

- `npm run build` — static export of 20 routes (home, about, contact, 7 case studies, 7 prototypes).
- `npm run test:static` — 3 tests: cross-links between case studies and both prototype platforms, five captured screens per product, fonts, captioned clips and stills.
- `npm test` — 24 Playwright tests, all passing:
  - homepage index selection, keyboard, overview mode, navigation to a case study and back with the project restored;
  - no horizontal overflow at 320, 375, 430, 768, 1024, 1440 and 1920 px on the homepage, a case study and all seven web prototypes;
  - axe on the homepage and case-study content (the scroll-lit overview paragraph is excluded because its words are intentionally dim until scrolled);
  - case studies embed both prototypes and link to the next project;
  - platform switch keeps state (bag added on mobile appears on web) and reset clears it; phones default to the app, desktops to the web;
  - web journeys: ATELIER checkout with validation, promo, tracking and return · COMMON critique comment, poll vote, publishing and chat · FRAME player, captions and continue-watching · VITAL live workout updating rings, habits and breathing · MONETA recategorise, cancel subscription and send with validation · CRAVE required options, fee explanation, order, tracking and rating · ROAM filters, booking validation, reservation and cancellation;
  - mobile journeys: CRAVE swipe to order, MONETA keypad pay with Face ID, ROAM map, COMMON stories and comments, VITAL and FRAME tabs;
  - CRAVE fee-disclosure comparison (390 px): both variants load from their direct URLs with the same scenario cart ($19.00 subtotal / $21.95 estimate) and no overflow at 320–430 px; variants keep separate stores, reset independently and leave the regular CRAVE store untouched; variant links and the fee-breakdown toggle work from the keyboard; the estimate equals checkout total minus tip to the cent after quantity changes and a valid promo (an invalid one is rejected), with no tip, 15% and 25%;
  - the CRAVE case study shows both variants, the hypothesis, the trade-off and the pending study status; other case studies don't.

## Lighthouse (simulated mobile, sample)

| Route | Performance | Accessibility | Best practices | SEO | LCP (ms) | CLS | TBT (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 95 | 100 | 100 | 100 | 2999 | 0.003 | 56 |
| `/work/food/` | 92 | 96 | 100 | 100 | 3401 | 0.000 | 56 |
| `/play/food/` | 90 | 85 → fixed | 100 | 100 | 3483 | 0.011 | 54 |

The prototype's accessibility findings (icon-only demo-bar controls on phones lacked names) were fixed after this run; the case-study finding is the intentionally dim scroll-lit paragraph. LCP is above 2.5 s on these image-led pages.

## Evidence

- Case-study captures: `source/public/media/cases/<slug>-web-1.jpg … mobile-3.jpg` (regenerate with `npm run capture:screens`).

## Accessible checkout recovery · December 6, 2026

ATELIER's web checkout moves focus to a linked summary after an invalid submission. The links focus the corresponding fields, which expose their own error descriptions. Correcting an error preserves the other entered details and the cart. The browser journey exercises keyboard recovery from contact and payment errors, checks the summary at 390 px, and runs axe on the invalid contact fields and summary. Orders and payments in the check are simulated.

## MONETA payment failure recovery · January 1, 2027

- `npm run test:static` runs `tests/payments.unit.mts`, 21 Node tests of the recovery rules:
  - all 15 payment-state fixtures
  - the duplicate guard (blocking and non-blocking states, other recipients unaffected)
  - status checks for each simulated bank response
  - verification and cancellation limits, including an expired verification
  - first responses and the two KPIs
- `tests/payments.spec.ts`, 21 Playwright tests:
  - Each of the 15 fixtures, loaded into the web prototype, shows the expected heading, primary action, money status and retry guard, with no axe violations on the recovery screen or payment list.
  - Five end-to-end flows. Unknown outcome: hold, blocked duplicate, then confirmation. Unknown then failed: hold released, one linked retry. Declined for funds: sent from savings. Verification and cancellation. The mobile duplicate guard.
  - The MONETA case study shows the seven-state table, says it hasn't been tested with users, and links the fixtures. No other case study shows the section.
- Full Playwright suite: 45 tests passing. The two earlier MONETA send tests now assert the new "Payment sent" outcome screen.

Payments are simulated, and the recovery design hasn't been tested with users.
