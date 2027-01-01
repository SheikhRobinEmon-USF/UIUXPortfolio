export type Experiment = {
  hypothesis: string;
  earlier: string;
  tradeoff: string;
  question: string;
  study: {
    status: "pending" | "complete";
    method: string;
    sampleSize: number;
    tasks: { name: string; budget: string; prompt: string }[];
    measures: string[];
    /** Filled in only from real sessions. */
    results?: { correct: string; time: string; friction: string[]; quotes?: string[] };
  };
  script: string;
};

/** A focused feature write-up inside a case study (MONETA payment recovery). */
export type Feature = {
  eyebrow: string;
  question: string;
  problem: string;
  states: { state: string; sees: string; action: string; retry: string }[];
  rules: string[];
  kpis: string[];
  evidence: { text: string; href: string }[];
  tryIt: string;
  limits: string;
};

type CaseStudy = {
  experiment?: Experiment;
  feature?: Feature;
  concept: string;
  opportunity: string;
  pattern: string;
  source: [string, string];
  architecture: string[];
  identity: string;
  result: string;
  reflection: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  ecommerce: {
    concept:
      "ATELIER is a concept shop for furniture and homeware. The goal: at every step a shopper knows what an option costs, when it will arrive and how to undo a choice.",
    opportunity:
      "Show the price, delivery date and return terms of each option before it goes in the bag.",
    pattern:
      "Baymard's large-scale testing repeatedly finds that variation selection, applied filters, delivery-cost visibility and checkout field design are where e-commerce usability breaks down. ATELIER keeps browsing loose and editorial, then makes every step after ‘Add to bag’ explicit and reversible.",
    source: ["Baymard Institute · E-commerce UX research", "https://baymard.com/research"],
    architecture: [
      "Web: editorial home → shop with filters, sort and density → product detail (zoom gallery, colourway, size, reviews) → bag drawer → three-step checkout → confirmation and live order timeline → account, wishlist and returns.",
      "Mobile: Home, Search, Saved, Bag and Account tabs. Variants live in a bottom sheet; checkout ends with swipe-to-pay.",
      "Both platforms share the same bag, wishlist and orders, so a session can start on the phone and finish on the desktop.",
    ],
    identity:
      "Cream, espresso and clay, with Instrument Serif for headings and Inter Tight for text. The web version uses square corners; the app uses 14 px radii for touch.",
    result:
      "The full purchase loop works in both platforms: colour and size update the price live, the bag tracks free-delivery progress and promo codes, web checkout links each error to its field and preserves the rest of the order while the shopper corrects it, orders advance through a timeline, and delivered items can be returned with a reason and pickup slot.",
    reflection:
      "Test whether shoppers notice price changes on size selection, whether swipe-to-pay feels safe or slow, and how many people use quick view versus the full product page. Real photography of each colourway would replace the CSS-tinted variants.",
  },
  social: {
    concept:
      "COMMON is a concept community app organised around small circles instead of follower counts. Members post work in progress, ask for critique, run polls and RSVP to circle events.",
    opportunity:
      "Help a new member find a relevant conversation and get specific feedback before they have an audience.",
    pattern:
      "Community platforms separate interest-based discovery from a personal following, and use topic labels to organise conversations. COMMON starts with interest selection, keeps feed scope and sort as explicit controls, and adds ‘critique’ posts whose comments are tagged by what they address.",
    source: ["Reddit Help · How recommendations and post flair work", "https://support.reddithelp.com/hc/en-us/articles/23511859482388-Reddit-s-Approach-to-Content-Recommendations"],
    architecture: [
      "Web: onboarding → feed (For you / Following / My circles, Latest / Top) → post detail with tagged critique → composer (work, critique, poll, thought) → circles with events → messages → activity → profile and saved.",
      "Mobile: stories with tap/hold navigation, double-tap to like, comments in a sheet, a centre Create tab, circles, chat and an editable profile.",
      "Posts, votes, joins, RSVPs and messages are shared between platforms.",
    ],
    identity:
      "Paper and ink with lime, lilac and coral accents, outlined cards and offset shadows. Space Grotesk throughout; feedback animations are short and springy.",
    result:
      "Members can onboard into circles, post four kinds of content (including uploaded images), vote, comment with critique tags, reply in threads, join circles and RSVP, follow creators, watch stories, and chat with simulated replies.",
    reflection:
      "Validate whether critique tags actually raise feedback quality, whether circles-first onboarding helps new members post sooner, and how moderation tools should appear without dampening the tone.",
  },
  streaming: {
    concept:
      "FRAME is a concept streaming service for documentaries and short films. It focuses on two moments: choosing what to watch, and picking up where you left off.",
    opportunity:
      "Shorten the time spent choosing by showing a preview and the key facts on hover, and make resuming reliable across profiles.",
    pattern:
      "Streaming discovery surfaces put synopsis, maturity and progress up front, preview on intent rather than everywhere, and keep a ‘continue watching’ row tied to real progress. FRAME adapts those patterns to mouse, keyboard and touch.",
    source: ["Netflix Help · Navigating and playing", "https://help.netflix.com/en/node/321880164349028"],
    architecture: [
      "Web: profile gate → home with autoplaying hero → rows with hover previews and Top 5 → title detail with episodes → full player (captions, speed, skip intro, up next) → search and My List.",
      "Mobile: profiles → Home, New & Hot reminders, vertical Clips, Downloads with progress, My FRAME; the player rotates into landscape.",
      "Watch progress, list, likes, reminders and downloads persist per device and appear on both platforms.",
    ],
    identity:
      "Near-black with lilac and a red accent for live states. Syne for titles and Inter Tight for text. Hover cards expand into previews; player controls hide after a few seconds without input.",
    result:
      "Captioned clips play through a custom player that saves progress, offers skip intro and an up-next countdown, and resumes from the right episode. Hover previews, reminders, downloads and kids-profile filtering all work.",
    reflection:
      "Test how often hover previews help versus distract, whether the up-next countdown is too eager, and how download management should behave on limited storage.",
  },
  health: {
    concept:
      "VITAL is a concept wellness app covering activity, heart rate, sleep, food and habits. The daily summary leads with progress, and the most common logs take one tap.",
    opportunity:
      "Make logging feel neutral rather than judgemental, and compare trends with the person's own baseline instead of single readings.",
    pattern:
      "Health summaries work best with scannable highlights, category drill-down and trends over single readings. VITAL leads with rings and a plain-language insight, keeps every common log one tap away, and frames trends against your own baseline.",
    source: ["Apple · Health app data and trends", "https://support.apple.com/guide/iphone/iphe3d379c32/ios"],
    architecture: [
      "Web: summary dashboard → activity and workout history → sleep stages and consistency → nutrition and water → guided breathing → habit heatmaps → trends → journal.",
      "Mobile: Summary, Activity, Sleep (night mode), Mind and Habits tabs, with a full-screen live workout and bottom-sheet logging.",
      "Workouts, meals, water, habits, mindful minutes and journal entries update both platforms.",
    ],
    identity:
      "Sage and pine, with coral, lime and sky for the three rings. DM Sans with large radii; the sleep view switches to a dark palette.",
    result:
      "People can run a live workout (simulated heart rate, energy and distance) that closes rings, log meals and water, check habits with streaks, follow a paced breathing session, inspect any night's sleep stages, scrub trends and journal their mood.",
    reflection:
      "Validate the tone of insights with people who feel judged by fitness apps, test the hold-to-end gesture during real exercise, and review copy with clinicians before any health claims.",
  },
  finance: {
    concept:
      "MONETA is a concept personal-finance app that puts accounts, spending, budgets and goals in one place, with each transaction linked to the budget it affects.",
    opportunity:
      "Connect every transaction to a budget or goal, make recurring costs visible, and give consequential actions like sending money a clear review and confirmation.",
    pattern:
      "Personal-finance dashboards pair balances with period-based spending, and keep budgets, recurring expenses and editable transactions one step away. MONETA adds a scrub-able net-worth chart, pace markers on budgets and a biometric-style confirmation for transfers.",
    source: ["Monarch Money · Reports and budgeting", "https://help.monarch.com/hc/en-us/articles/21846787088916-Using-Reports"],
    architecture: [
      "Web: overview (net worth, accounts, spending, cash flow, upcoming) → accounts → transactions with detail drawer → budgets → subscriptions with cancel flow → goals → cards → send money and transfers.",
      "Mobile (dark): Home, Activity, Pay (keypad), Cards and Plan tabs; transaction details and confirmations in sheets.",
      "Balances, categories, splits, budgets, goals, cards and transfers stay in sync across platforms.",
    ],
    identity:
      "Fog and navy with cobalt for actions, mint for gains and red for alerts. Manrope for labels and JetBrains Mono for figures so amounts line up; the mobile app uses a dark navy theme.",
    result:
      "Users can scrub net worth, recategorise, split and annotate transactions, adjust budgets against a pace marker, cancel and resume subscriptions, create and fund goals, freeze cards and change limits, and send money with validation, review and a simulated Face ID step.",
    reflection:
      "Test whether pace markers are understood without explanation, how people react to the ‘unused subscription’ nudges, what level of friction feels right before money moves, and whether people trust a ‘status pending’ screen enough not to pay twice.",
    feature: {
      eyebrow: "Feature · Payment failure recovery",
      question: "When a payment fails, or nobody knows yet whether it went through, what should the person do next?",
      problem:
        "A generic “Something went wrong, try again” is risky for money. If the bank simply hasn't answered, a retry can send the money twice. MONETA separates the three ways a payment can go wrong and gives each its own next step.",
      states: [
        { state: "Approved", sees: "Payment sent", action: "None", retry: "Not needed" },
        { state: "Declined: not enough money", sees: "Payment declined, no money moved", action: "Pay from another account or change the amount", retry: "Yes, linked to the declined attempt" },
        { state: "Declined: over daily limit", sees: "Over your daily limit", action: "Change the amount", retry: "Yes" },
        { state: "Declined: recipient's bank", sees: "Recipient's bank rejected it", action: "Check the recipient's details", retry: "No, it would fail again" },
        { state: "Verification required", sees: "Verify this payment, nothing sent yet", action: "Verify with Face ID or cancel", retry: "Blocked until verified, cancelled or expired (15 min)" },
        { state: "Outcome unknown", sees: "Payment status pending, money on hold", action: "Check payment status; contact support after 3 checks", retry: "Blocked until the bank confirms" },
        { state: "Unknown, then failed", sees: "Payment didn't go through, hold released", action: "Try again", retry: "Yes" },
      ],
      rules: [
        "Money leaves the account only when the bank approves. An unknown outcome places a visible hold instead.",
        "While a payment to someone is unknown or waiting for verification, a new payment to that person is refused before review, with a link to check the first one.",
        "Every retry is stored as a new attempt linked to the one that failed, so the history shows exactly what happened.",
      ],
      kpis: [
        "Recovery rate: share of payments that hit a problem and later succeeded",
        "Duplicate attempts blocked: new payments refused because an earlier one was unresolved",
      ],
      evidence: [
        { text: "Recovery rules (pure TypeScript)", href: "https://github.com/SheikhRobinEmon-USF/UIUXPortfolio/blob/main/source/components/apps/moneta/payments.ts" },
        { text: "15 payment-state fixtures", href: "https://github.com/SheikhRobinEmon-USF/UIUXPortfolio/blob/main/source/tests/fixtures/payment-states.json" },
        { text: "Browser tests for each state and the recovery flows", href: "https://github.com/SheikhRobinEmon-USF/UIUXPortfolio/blob/main/source/tests/payments.spec.ts" },
      ],
      tryIt: "Send money to anyone, then choose a bank response under “Prototype control” on the review step.",
      limits:
        "The bank is simulated and the states follow common card and bank payment lifecycles. The two KPIs are defined and counted in the prototype, but no one has used it yet, so there are no results to report.",
    },
  },
  food: {
    concept:
      "CRAVE is a concept food-delivery app for local restaurants. It addresses three causes of uncertainty when ordering: required dish options, fees and order status.",
    opportunity:
      "Make required choices obvious, show every fee before the final screen, and keep the order status visible.",
    pattern:
      "Delivery apps set address context early, separate meal price from fees, and present staged order status with an estimate. CRAVE validates required options in the dish sheet, explains each fee in place, and pairs a live map with a step timeline.",
    source: ["DoorDash Help · Fees and order tracking", "https://help.doordash.com/en-us/consumers/article/what-fees-do-i-pay?langue=en_US"],
    architecture: [
      "Web: address and mode → discovery (promos, cuisines, filters, order again) → restaurant with scroll-synced menu → dish customisation → cart with suggestions → checkout (schedule, tip, payment, promo, fee breakdown) → live tracking with courier chat → rating → orders and reorder.",
      "Mobile: Home, Search, Orders and Account; collapsing restaurant header, floating cart bar, swipe to order, and a draggable tracking sheet over the map.",
      "Cart, favourites, address and orders are shared between platforms.",
    ],
    identity:
      "Cream with chili, tangerine and basil. Bricolage Grotesque for headings and text; buttons are large and transitions are quick.",
    result:
      "A full order works end to end: required choices block adding until satisfied, carts from different restaurants ask before replacing, checkout explains fees and tips, tracking auto-advances with a moving courier, and delivered orders can be rated and reordered.",
    reflection:
      "Test whether fee explanations reduce checkout abandonment, how long people expect a ‘preparing’ stage to last, and whether the mobile draggable sheet hides too much of the map.",
    experiment: {
      question: "Does showing the estimated all-in delivery cost in the mobile cart help people make a budget decision before checkout?",
      hypothesis:
        "If the cart shows an estimated delivery total before the optional tip, people will judge whether an order fits their budget correctly at the cart, with fewer surprises and corrections at checkout.",
      earlier:
        "The service fee (8% of subtotal), the delivery fee and estimated tax used to appear for the first time at checkout. In variant B they are in the cart, in an expandable breakdown, and any promo is already subtracted. Only the optional courier tip is left for checkout.",
      tradeoff:
        "A larger number appears earlier and may discourage some orders, and the cart gains a line to read. The estimate assumes delivery to the saved address: switching to pickup, changing address or adding a tip still changes the final amount.",
      study: {
        status: "pending",
        method: "Five moderated think-aloud sessions with volunteers. Each person completes one task per variant; the order of variants and tasks alternates between sessions.",
        sampleSize: 5,
        tasks: [
          { name: "Task 1 · Good Buns", budget: "$21 before tip", prompt: "You have $21 for tonight's dinner, before any tip. Is the order in your cart within budget? If not, change it until it is, then tell us the total you expect to pay before tip." },
          { name: "Task 2 · Kumo Ramen", budget: "$20 before tip", prompt: "You have $20 for lunch, before any tip. Order a bowl from Kumo Ramen that fits, then tell us the total you expect to pay before tip." },
        ],
        measures: ["Correct budget decision at the cart (yes / no)", "Stated total before tip versus the checkout amount", "Time from opening the cart to the decision", "Observed friction, noted verbatim and anonymised"],
      },
      script: "https://github.com/SheikhRobinEmon-USF/UIUXPortfolio/blob/main/docs/studies/crave-fee-disclosure.md",
    },
  },
  stays: {
    concept:
      "ROAM is a concept booking app for holiday rentals. Dates, guests and the total price stay visible from the first search to the trip itinerary.",
    opportunity:
      "Let travellers compare places on a map without losing their search, and show the total price before checkout.",
    pattern:
      "Stay search starts with destination, dates and guests, supports linked map and list comparison, and shows the total for the chosen stay early. ROAM carries the total onto map pins and cards, blocks booked nights in the calendar, and keeps the reserve card's breakdown live.",
    source: ["Airbnb · Total price display", "https://news.airbnb.com/total-price-display-is-now-standard-globally"],
    architecture: [
      "Web: where/when/who search with range calendar → categories, list and linked map → filters (price histogram, type, amenities, Instant Book) → listing (photo tour, reviews, location) → reserve card → confirm and pay with host message → trip itinerary and cancellation → wishlists.",
      "Mobile: stepped full-screen search, list/map toggle with a synced card rail, swipe galleries, sticky reserve bar, trips, wishlists and inbox.",
      "Search, wishlists and trips are shared between platforms.",
    ],
    identity:
      "Linen, bark and terracotta with moss and sky. Fraunces for headings and DM Sans for controls; map pins lift on hover and galleries slide between photos.",
    result:
      "Travellers can search with a range calendar that respects booked nights, filter by price histogram, compare on a linked map, save to named wishlists, reserve with a live breakdown, book with a host message, and manage or cancel the trip with a calculated refund.",
    reflection:
      "Test whether total-price pins change which listings people open, how the stepped mobile search compares with a single form, and how cancellation-refund previews affect booking confidence.",
  },
};
