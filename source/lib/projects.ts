export const projects = [
  {
    slug: "ecommerce",
    label: "E-COMMERCE",
    name: "ATELIER",
    line: "Furniture shop where every option shows its price.",
    tag: "Furniture e-commerce",
    color: "#d7c5a9",
    ink: "#302b23",
    problem:
      "Shoppers often find out what a size or finish costs, and when it ships, only at checkout.",
    audience:
      "People furnishing a home who compare materials, sizes and delivery dates.",
    hypothesis:
      "Showing the price and delivery date of each option on the product page will reduce changes and drop-off at checkout.",
    flow: [
      "Discover",
      "Filter & search",
      "Choose variant",
      "Review bag",
      "Checkout",
      "Confirmation",
    ],
    signature:
      "Each option shows its price change inline; on mobile, payment needs a deliberate swipe.",
    tradeoff:
      "Editorial pacing trades some density for clarity; quick view keeps fast shoppers fast.",
  },
  {
    slug: "social",
    label: "SOCIAL",
    name: "COMMON",
    line: "Small creative circles with structured critique.",
    tag: "Creative community",
    color: "#e5ed82",
    ink: "#182b26",
    problem:
      "In large feeds, new members rarely get useful feedback on their work.",
    audience: "Illustrators, photographers and designers sharing work in progress.",
    hypothesis:
      "Joining topic circles first and tagging critique by area will lead to more specific comments than likes.",
    flow: [
      "Browse feed",
      "Explore community",
      "Compose",
      "Publish",
      "Discuss",
      "Save",
    ],
    signature:
      "Critique posts collect comments tagged by what they address: colour, composition or type.",
    tradeoff:
      "Circles before follower counts trades reach for relevance, especially for new members.",
  },
  {
    slug: "streaming",
    label: "STREAMING",
    name: "FRAME",
    line: "Film streaming with previews and reliable resume.",
    tag: "Film streaming",
    color: "#9a9dc7",
    ink: "#171923",
    problem:
      "Choosing a title takes too long, and resuming on another device is unreliable.",
    audience: "Viewers with one free evening who want a short list to pick from.",
    hypothesis:
      "A preview with runtime, rating and a one-line synopsis on hover will shorten the time to start watching.",
    flow: [
      "Browse shelves",
      "Select genre",
      "Open title",
      "Watch",
      "Resume",
      "Save",
    ],
    signature:
      "Hover cards expand into previews, and the player resumes at the saved position.",
    tradeoff:
      "Previews only on intent keep the interface calm and save bandwidth.",
  },
  {
    slug: "health",
    label: "HEALTH",
    name: "VITAL",
    line: "Activity, sleep and habit tracking.",
    tag: "Wellness tracking",
    color: "#afceb3",
    ink: "#173d35",
    problem: "Health dashboards show many numbers and can read as criticism on a bad day.",
    audience: "People building basic routines around movement, sleep and water.",
    hypothesis:
      "Leading with progress toward the person's own goals, in neutral language, will make daily logging more likely.",
    flow: [
      "Review today",
      "Log activity",
      "Track habits",
      "Set goals",
      "Explore trends",
      "Reflect",
    ],
    signature:
      "A live workout with simulated heart rate updates the rings as it runs.",
    tradeoff:
      "Plain-language insights favour encouragement over clinical precision.",
  },
  {
    slug: "finance",
    label: "FINANCE",
    name: "MONETA",
    line: "Accounts, budgets and transfers in one place.",
    tag: "Personal finance",
    color: "#bdc8ed",
    ink: "#172947",
    problem:
      "Transaction lists rarely show which budget or goal a purchase affects.",
    audience: "People managing a few accounts who want to plan monthly spending.",
    hypothesis:
      "Linking each transaction to its budget, with a pace marker, will make overspending visible earlier in the month.",
    flow: [
      "Review overview",
      "Filter transactions",
      "Inspect spending",
      "Edit budget",
      "Create goal",
      "Review",
    ],
    signature:
      "A net-worth chart you can scrub, and transfers that end with a review and biometric step.",
    tradeoff:
      "A deliberate review step adds friction exactly where mistakes are costly.",
  },
  {
    slug: "food",
    label: "FOOD",
    name: "CRAVE",
    line: "Local food delivery with fees shown up front.",
    tag: "Food delivery",
    color: "#f3a45d",
    ink: "#4a2319",
    problem:
      "Missed dish options, late-appearing fees and vague status updates cause uncertainty.",
    audience: "People ordering dinner on a phone after work.",
    hypothesis:
      "Validating options in the dish sheet and showing the full cost in the cart will reduce surprises at checkout.",
    flow: [
      "Discover restaurants",
      "Select cuisine",
      "Open menu",
      "Customize",
      "Checkout",
      "Track",
    ],
    signature:
      "Required options are validated in the dish sheet before anything is added to the cart.",
    tradeoff:
      "The map is illustrative; the staged timeline carries the real status information.",
  },
  {
    slug: "stays",
    label: "STAYS",
    name: "ROAM",
    line: "Holiday rentals priced as totals, not nightly rates.",
    tag: "Holiday rentals",
    color: "#e0c4ac",
    ink: "#352d23",
    problem:
      "Travellers compare location, availability and price across tabs and lose track of the total.",
    audience: "Couples and small groups booking short stays.",
    hypothesis:
      "Showing the total for the selected dates on map pins and cards will reduce price surprises at booking.",
    flow: [
      "Search destination",
      "Choose dates",
      "Compare map",
      "Open stay",
      "Review price",
      "Reserve",
    ],
    signature:
      "Map pins show the total for the chosen dates, and the calendar won't let a range cross a booked night.",
    tradeoff:
      "An illustrative map keeps the demo deterministic without pretending to live geography.",
  },
] as const;
export type Project = (typeof projects)[number];
export const asset = (name: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/media/${name}`;
export const route = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${path}`;

export function projectArtwork(slug: string) {
  const src = asset(slug + ".webp");
  const width = ["finance", "food", "stays"].includes(slug) ? 1524 : 1762;
  return {
    src,
    srcSet: `${asset(slug + "-mobile.webp")} 460w, ${asset(slug + "-tablet.webp")} 680w, ${src} ${width}w`,
  };
}
