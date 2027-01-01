# Sheikh Robin Emon · UI/UX portfolio

**Live site:** https://sheikhrobinemon-usf.github.io/UIUXPortfolio/

Seven self-initiated product design concepts. Each has a case study and two working prototypes, a responsive web app and an iOS-style app, which share the same local data. All products, people and data are fictional.

![Portfolio home page](docs/home-desktop.jpg)

## Projects

| Project | Case study | Design question | Prototype covers |
| --- | --- | --- | --- |
| ATELIER | [Furniture e-commerce](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/ecommerce/) | Can shoppers see what each option costs, and when it arrives, before checkout? | Shop and filters, product options, bag, three-step checkout, order tracking, returns |
| COMMON | [Creative community](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/social/) | Does tagged critique lead to more specific feedback than likes? | Onboarding, feed, critique posts, polls, composer, circles and events, messages |
| FRAME | [Film streaming](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/streaming/) | Do previews on hover shorten the time to start watching? | Profiles, previews, title pages, player with captions and resume, downloads |
| VITAL | [Wellness tracking](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/health/) | Does neutral, goal-based feedback make daily logging easier to keep up? | Summary, live workout, sleep, food and water, breathing, habits, trends, journal |
| MONETA | [Personal finance](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/finance/) | Does linking transactions to budgets make overspending visible earlier? | Net worth, transactions, budgets, subscriptions, goals, cards, transfers, payment failure recovery |
| CRAVE | [Food delivery](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/food/) | Does showing the full cost in the cart help people stay on budget? | Menus, required options, cart and fees, checkout, tracking, rating |
| ROAM | [Holiday rentals](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/work/stays/) | Do total prices on map pins reduce surprises at booking? | Date search, linked map and list, filters, listing, booking, trips, wishlists |

Prototype URLs follow the pattern `/play/<slug>/?view=web` and `/play/<slug>/?view=mobile`. CRAVE also has two cart variants for a planned study: [subtotal only](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/play/food/?view=mobile&compare=subtotal) and [estimated total](https://sheikhrobinemon-usf.github.io/UIUXPortfolio/play/food/?view=mobile&compare=estimate).

## Status

No usability testing has been done yet. Each case study states its hypothesis and what still needs to be tested. The CRAVE study script is ready in [docs/studies](docs/studies/crave-fee-disclosure.md); its sessions have not been run.

## Built with

Next.js (static export), React, TypeScript and Motion. The home page slider uses a small custom WebGL renderer. Tests use Playwright and axe.

## Folder structure

```
/          published static site, served by GitHub Pages
source/    Next.js source: app/, components/, lib/, public/, scripts/, tests/
docs/      research notes, design systems, validation, study materials
```

## Run and publish

```sh
cd source
npm ci
npm run dev        # http://localhost:3000
npm test           # Playwright
npm run publish    # rebuilds the site at the repository root
```

Push to `main`; GitHub Pages deploys from `main` / `(root)`.

## Documentation

- [Research notes](docs/RESEARCH.md): published usability research behind each project
- [Design systems](docs/DESIGN_SYSTEM.md): palette, type and motion per product
- [Validation](docs/VALIDATION.md): automated checks and results
- [MONETA payment recovery](docs/MONETA_PAYMENT_RECOVERY.md): states, rules and tests for failed and unconfirmed payments
- [Image credits](docs/IMAGE_CREDITS.md): photo sources and licence
- [CRAVE study script](docs/studies/crave-fee-disclosure.md) and [paid research options](docs/CONSULTANCY.md)

## Licence

MIT for the code. Fonts are under the SIL Open Font License (see `source/public/fonts/`).
