# Paid research advisory — CRAVE fee-disclosure study

**Recommendation:** run round one for free with local builds and five volunteers (see [`studies/crave-fee-disclosure.md`](studies/crave-fee-disclosure.md)). Pay for Maze live website tests and panel credits only if a second round needs targeted mobile food-delivery customers or unmoderated coverage beyond what volunteers can give.

## Round one — no spend

| Need | How it is covered |
| --- | --- |
| Prototype | Static export on GitHub Pages; both variants are direct URLs (`/play/food/?view=mobile&compare=subtotal` and `…&compare=estimate`). |
| Data | Simulated menus and browser-local state; nothing is collected or hosted. |
| Participants | Five volunteers, moderated think-aloud, counterbalanced order. |
| Logging | Manual notes in `studies/crave-fee-disclosure-log.csv`, anonymised as P1–P5. |
| Cost | $0. Optional: a thank-you gift chosen by the researcher. |

Run round two only if round one shows a clear pattern that needs confirming with people who order delivery regularly, or if the volunteers are too close to the designer to be credible.

## Round two — Maze option

Figures below were taken from Maze's own help center and pricing page on **30 Nov 2026** via search results; the pages could not be opened directly from the build environment. **Re-check both pages on the day of purchase**; credit prices and plan features change.

### Plan

- The **Free** plan allows one study per month and five seats, with panel recruitment paid per use. ([Maze pricing](https://maze.co/pricing/))
- **Live website testing** (testing a real URL such as the GitHub Pages prototype) is listed for paid plans; the help center says it is currently unavailable on Free. ([Website test help](https://help.maze.co/articles/2471284614-website-test-run-usability-tests-on-your-live-websites), [Maze pricing](https://maze.co/pricing/))
- Paid plan prices were not visible in the sources available; take the current price from the pricing page or a sales quote and record it here before committing.

### Panel credits

| Item | Credits | Source |
| --- | --- | --- |
| Credit bundles | 50 = $250 · 100 = $500 · 500 = $2,500 (≈ $5 per credit) | [How much do panel credits cost?](https://help.maze.co/articles/2270887486-how-much-do-panel-credits-cost) |
| Unmoderated response, Core Network | 3 per response | [Hiring panel participants for unmoderated testing](https://help.maze.co/articles/2804757914-hiring-panel-participants-for-unmoderated-testing) |
| Unmoderated response, Extended Network | 5 (B2C) or 9 (B2B) per response | same |
| Screened panel order | 3 per qualified tester, per the help center | same |
| Moderated interview participant | 25 (B2C) or 45 (B2B), incentives and screener included | [Hiring panel participants for moderated interviews](https://help.maze.co/articles/7954166876-hiring-panel-participants-for-moderated-interview-studies) |
| Study size | 1–250 participants per order | [How much do panel credits cost?](https://help.maze.co/articles/2270887486-how-much-do-panel-credits-cost) |

### Example budgets (credits only, before any plan fee)

| Second-round design | Credits | Approx. cost |
| --- | --- | --- |
| 5 moderated B2C delivery customers (repeat round one with targeted people) | 5 × 25 = 125 | $750 (bought as 100 + 50; 125 × $5 = $625 of it used) |
| 20 unmoderated Core Network responses, 10 per variant | 20 × 3 = 60 | $500 (one 100 bundle; 60 × $5 = $300 used) |
| 20 unmoderated Extended B2C responses, 10 per variant | 20 × 5 = 100 | $500 |

Leftover credits can carry into a later round; check expiry terms on the credits page before buying.

## Device and screening constraints

- **Device.** A Maze website test can be set to mobile, which opens the site at a mobile resolution. Help pages give different widths (420 px in one, 580 px in another), so confirm the current value; CRAVE's mobile layout is tested from 320 px to 430 px. ([Maze device settings](https://help.maze.co/articles/2169519475-maze-device-settings), [Interacting with a website test](https://help.maze.co/articles/1630964148-interacting-with-a-website-test))
- The device setting also drives panel targeting, so a mobile study recruits people taking it on phones. ([Maze device settings](https://help.maze.co/articles/2169519475-maze-device-settings))
- **Recording.** Native mobile screen and voice recording needs the Maze Participate app, which Maze limits to higher plans. Published OS minimums differ (iOS 16.5+, Android 10+ in one source, Android 9 in another). Without it, expect click and path data plus written answers, not think-aloud audio. ([Getting started with Clips](https://help.maze.co/articles/7439627161-getting-started-with-clips), [Maze Participate beta](https://maze.co/product-updates/en/now-in-beta-mobile-testing-with-maze-participate-))
- **Screening.** Ask: "In the last month, how many times did you order food delivery on your phone?" Qualify 2+ times. Screen out people who work in UX, product or delivery apps. Screened orders cost more, so keep the screener to one or two questions.
- **Counterbalancing.** Make two Maze studies (A-first and B-first) or randomise the variant URL per block, and split the panel order evenly.

## Using the fictional prototype safely

- Test only the public GitHub Pages URLs. Restaurants, prices, promo `CRAVE5` and the courier are fictional; no payment fields accept real data.
- Tell participants in the welcome screen that it is a prototype and nothing will be charged.
- Remind participants not to type real names or addresses; the prototype doesn't need any.
- Results from the panel stay in Maze; export only anonymised summaries into the case study.

## Decision checklist before paying

- [ ] Round one is complete and logged.
- [ ] The question for round two is written down (what round one couldn't answer).
- [ ] Current plan price and credit prices re-checked on Maze's site and recorded above.
- [ ] Device width confirmed against CRAVE's mobile breakpoints.
- [ ] Budget approved.
