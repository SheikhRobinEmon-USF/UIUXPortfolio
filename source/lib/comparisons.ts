/**
 * Explicit A/B comparison variants of a prototype. Each variant runs in its own
 * local store namespace and is reachable from a direct mobile URL:
 *   /play/food/?view=mobile&compare=subtotal
 *   /play/food/?view=mobile&compare=estimate
 */
export type Variant = { id: string; label: string; short: string; description: string };
export type Comparison = {
  title: string;
  question: string;
  variants: [Variant, Variant];
  /** The same fictional starting point for every variant. */
  scenario: string;
};

export const comparisons: Record<string, Comparison> = {
  ecommerce: {
    title: "Delivery Promise Comparison",
    question: "Does seeing the delivery estimate on the product page help shoppers decide before checkout?",
    scenario: "The same Everyday Carry Tote, an empty bag, and the same simulated shipping rules.",
    variants: [
      {
        id: "delivery-late",
        label: "A · Delivery at checkout",
        short: "Checkout",
        description: "The tote shows its price. The estimated arrival window and delivery fee appear at checkout.",
      },
      {
        id: "delivery-early",
        label: "B · Delivery on the product page",
        short: "Product page",
        description: "The same standard delivery estimate appears before Add to bag and appears again at checkout.",
      },
    ],
  },
  food: {
    title: "Fee disclosure in the mobile cart",
    question: "Does seeing the estimated all-in delivery cost in the cart help people make a budget decision?",
    scenario: "Dinner from Good Buns, delivered to Home. The cart starts with a Double Smash (medium) and shoestring fries.",
    variants: [
      {
        id: "subtotal",
        label: "A · Subtotal only",
        short: "Subtotal only",
        description: "Today's cart: the food subtotal. Service fee, delivery and tax first appear at checkout.",
      },
      {
        id: "estimate",
        label: "B · Estimated delivery total",
        short: "Estimated total",
        description: "The cart shows the estimated total before the optional tip, with an expandable breakdown of every fee.",
      },
    ],
  },
};

export function comparisonFor(slug: string, id: string | null | undefined) {
  const c = comparisons[slug];
  const v = c?.variants.find((x) => x.id === id);
  return c && v ? { comparison: c, variant: v } : null;
}

export const variantUrl = (slug: string, id: string) => `/play/${slug}/?view=mobile&compare=${id}`;
