/** Visual systems for each product, shown in the case studies. */
export type System = {
  palette: { name: string; hex: string; ink?: string }[];
  display: { family: string; css: string; sample: string };
  text: { family: string; css: string };
  radius: string;
  motion: string;
};

export const systems: Record<string, System> = {
  ecommerce: {
    palette: [
      { name: "Cream", hex: "#F4EEE4" },
      { name: "Espresso", hex: "#241812", ink: "#F4EEE4" },
      { name: "Clay", hex: "#A5512F", ink: "#fff" },
      { name: "Sand", hex: "#D7C5A9" },
      { name: "Paper", hex: "#FBF8F2" },
    ],
    display: { family: "Instrument Serif", css: '"Instrument Serif", serif', sample: "Forma Lounge Chair" },
    text: { family: "Inter Tight", css: '"Inter Tight", sans-serif' },
    radius: "0 on web, 14 px on mobile",
    motion: "Slow easing; images scale slightly on hover; the product image moves into the bag on add.",
  },
  social: {
    palette: [
      { name: "Paper", hex: "#F6F5F0" },
      { name: "Ink", hex: "#14171A", ink: "#F6F5F0" },
      { name: "Lime", hex: "#D7F25C" },
      { name: "Lilac", hex: "#B9A6FF" },
      { name: "Coral", hex: "#FF7A59" },
    ],
    display: { family: "Space Grotesk", css: '"Space Grotesk", sans-serif', sample: "Saturday sketch walk" },
    text: { family: "Space Grotesk", css: '"Space Grotesk", sans-serif' },
    radius: "20 px cards, pill chips",
    motion: "Short spring animations on likes and chips; segmented story progress.",
  },
  streaming: {
    palette: [
      { name: "Midnight", hex: "#08090C", ink: "#ECEBF5" },
      { name: "Slate", hex: "#141821", ink: "#ECEBF5" },
      { name: "Lilac", hex: "#A7A3F0" },
      { name: "Signal", hex: "#F05A4F", ink: "#fff" },
      { name: "Mist", hex: "#ECEBF5" },
    ],
    display: { family: "Syne", css: "Syne, sans-serif", sample: "Continue watching" },
    text: { family: "Inter Tight", css: '"Inter Tight", sans-serif' },
    radius: "8 px posters, 14 px panels",
    motion: "Hover cards expand into previews; player controls fade after inactivity.",
  },
  health: {
    palette: [
      { name: "Sage", hex: "#EEF2EA" },
      { name: "Pine", hex: "#173D35", ink: "#EEF2EA" },
      { name: "Move", hex: "#FF6B4A", ink: "#fff" },
      { name: "Lime", hex: "#B8E04A" },
      { name: "Sky", hex: "#58C4F0" },
    ],
    display: { family: "DM Sans", css: '"DM Sans", sans-serif', sample: "6 h 48 min asleep" },
    text: { family: "DM Sans", css: '"DM Sans", sans-serif' },
    radius: "24 px, soft and friendly",
    motion: "Rings fill on launch, breathing animation paced to 4-7-8, gentle confetti on streaks.",
  },
  finance: {
    palette: [
      { name: "Fog", hex: "#F3F5FA" },
      { name: "Navy", hex: "#0F1B3D", ink: "#F3F5FA" },
      { name: "Cobalt", hex: "#3A5EF0", ink: "#fff" },
      { name: "Mint", hex: "#2BC48A" },
      { name: "Alert", hex: "#E5484D", ink: "#fff" },
    ],
    display: { family: "Manrope", css: "Manrope, sans-serif", sample: "Net worth $34,844.79" },
    text: { family: "JetBrains Mono (figures)", css: '"JetBrains Mono", monospace' },
    radius: "12 px web, 20 px mobile cards",
    motion: "Charts you can scrub, counting numbers, and a biometric confirmation step.",
  },
  food: {
    palette: [
      { name: "Cream", hex: "#FFF8EF" },
      { name: "Chili", hex: "#D6361F", ink: "#fff" },
      { name: "Tangerine", hex: "#FF8A3D" },
      { name: "Basil", hex: "#2F7D4F", ink: "#fff" },
      { name: "Char", hex: "#1E1410", ink: "#FFF8EF" },
    ],
    display: { family: "Bricolage Grotesque", css: '"Bricolage Grotesque", sans-serif', sample: "Good Buns · 20–30 min" },
    text: { family: "Bricolage Grotesque", css: '"Bricolage Grotesque", sans-serif' },
    radius: "18 px, chunky buttons",
    motion: "Quick: a short bounce on add-to-cart, and the courier moves along the route.",
  },
  stays: {
    palette: [
      { name: "Linen", hex: "#F7F3EA" },
      { name: "Bark", hex: "#2E2820", ink: "#F7F3EA" },
      { name: "Terracotta", hex: "#C66A43", ink: "#fff" },
      { name: "Moss", hex: "#5B6B4A", ink: "#fff" },
      { name: "Sky", hex: "#A9C2C9" },
    ],
    display: { family: "Fraunces", css: "Fraunces, serif", sample: "Juniper Lake Cabin" },
    text: { family: "DM Sans", css: '"DM Sans", sans-serif' },
    radius: "16 px, generous whitespace",
    motion: "Map pins lift on hover, galleries slide, and the calendar range fills as you drag.",
  },
};
