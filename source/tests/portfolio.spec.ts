import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["ecommerce", "social", "streaming", "health", "finance", "food", "stays"] as const;
const labels = ["E-COMMERCE", "SOCIAL", "STREAMING", "HEALTH", "FINANCE", "FOOD", "STAYS"];
const widths = [320, 375, 430, 768, 1024, 1440, 1920];

async function fresh(page: Page, url: string) {
  await page.goto(url);
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.setItem("sre:intro", "1");
  });
  await page.goto(url);
}

async function noOverflow(page: Page, label: string) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 500 ? 812 : 900 });
    await page.waitForTimeout(150);
    const ok = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    expect(ok, `${label} overflows horizontally at ${width}px`).toBeTruthy();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
}

const phone = (page: Page) => page.locator(".phone-screen");

test.describe("portfolio", () => {
  test("home: index, keyboard, overview and case-study navigation", async ({ page }) => {
    await fresh(page, "/");
    const index = page.getByRole("navigation", { name: "Project index" });
    for (const [i, label] of labels.entries()) {
      const b = index.getByRole("button", { name: new RegExp(label) });
      await b.click();
      await expect(b).toHaveAttribute("aria-current", "true");
      await expect(page.locator(".home-tag")).toContainText(label);
      await expect(page.getByRole("link", { name: "Web prototype" })).toHaveAttribute("href", `/play/${slugs[i]}/?view=web`);
    }
    await page.keyboard.press("ArrowUp");
    await expect(index.getByRole("button", { name: /FOOD/ })).toHaveAttribute("aria-current", "true");
    await page.getByRole("button", { name: /Overview/ }).click();
    await expect(page.locator(".home")).toHaveClass(/is-grid/);
    await page.keyboard.press("Escape");
    await expect(page.locator(".home")).not.toHaveClass(/is-grid/);
    const cta = page.getByRole("link", { name: "Case study", exact: true });
    await expect(cta).toHaveAttribute("href", "/work/food/");
    await cta.click();
    await expect(page).toHaveURL(/\/work\/food\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "CRAVE" })).toBeVisible();
    await page.getByRole("link", { name: "Index" }).click();
    await expect(page).toHaveURL(/\/\?project=food$/);
    await expect(index.getByRole("button", { name: /FOOD/ })).toHaveAttribute("aria-current", "true");
  });

  test("home and case study have no horizontal overflow and pass axe", async ({ page }) => {
    await fresh(page, "/");
    await noOverflow(page, "home");
    const home = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    expect(home.violations.map((v) => v.id)).toEqual([]);
    await page.goto("/work/stays/");
    await expect(page.getByRole("heading", { level: 1, name: "ROAM" })).toBeVisible();
    await noOverflow(page, "case study");
    // the overview paragraph fades in word by word on scroll, so its resting state is checked separately
    const work = await new AxeBuilder({ page }).include(".c-intro").include(".c-facts").exclude(".c-scrolltext").analyze();
    expect(work.violations.map((v) => v.id)).toEqual([]);
  });

  test("case studies embed both prototypes and hand off to the next project", async ({ page }) => {
    for (const [i, slug] of slugs.entries()) {
      await page.goto(`/work/${slug}/`);
      await expect(page.locator(".c-scrolltext")).toBeVisible();
      await expect(page.getByRole("link", { name: "Open the web prototype" })).toHaveAttribute("href", `/play/${slug}/?view=web`);
      await expect(page.getByRole("link", { name: "Open the mobile app" })).toHaveAttribute("href", `/play/${slug}/?view=mobile`);
      await page.locator(".c-platforms").scrollIntoViewIfNeeded();
      await expect(page.locator(`iframe[src*="/play/${slug}/?view=web&embed=1"]`)).toHaveCount(1);
      await expect(page.locator(`iframe[src*="/play/${slug}/?view=mobile&embed=1"]`)).toHaveCount(1);
      await expect(page.locator(".c-next")).toHaveAttribute("href", `/work/${slugs[(i + 1) % slugs.length]}/`);
    }
  });

  test("CRAVE case shows the fee-disclosure comparison and its study status", async ({ page }) => {
    await page.goto("/work/food/");
    const panel = page.getByRole("region", { name: /estimated all-in delivery cost/ });
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.getByRole("link", { name: /Open subtotal only/ })).toHaveAttribute("href", "/play/food/?view=mobile&compare=subtotal");
    await expect(panel.getByRole("link", { name: /Open estimated total/ })).toHaveAttribute("href", "/play/food/?view=mobile&compare=estimate");
    await expect(panel.locator('iframe[src*="compare=subtotal&embed=1"]')).toHaveCount(1);
    await expect(panel.locator('iframe[src*="compare=estimate&embed=1"]')).toHaveCount(1);
    for (const h of ["Hypothesis", "What you can now see earlier", "Remaining trade-off"]) await expect(panel.getByRole("heading", { name: h })).toBeVisible();
    await expect(panel).toContainText("sessions pending");
    await expect(panel).toContainText("5 volunteers");
    await page.goto("/work/stays/");
    await expect(page.locator(".c-experiment")).toHaveCount(0);
  });

  test("about and contact render", async ({ page }) => {
    await page.goto("/about/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Sheikh Robin");
    await page.goto("/contact/");
    await expect(page.getByRole("link", { name: /Email/ })).toBeVisible();
  });
});

test.describe("prototype shell", () => {
  test("switches platforms, keeps state between them, and resets", async ({ page }) => {
    await fresh(page, "/play/ecommerce/?view=mobile");
    const ph = phone(page);
    await ph.locator(".atm-tile-img").first().click();
    await ph.getByRole("button", { name: "Add to bag" }).click();
    await expect(ph.locator(".ph-tabs .ph-badge")).toHaveText("1");
    await page.getByRole("radio", { name: /Web/ }).click();
    await expect(page).toHaveURL(/view=web/);
    await expect(page.getByRole("button", { name: "Bag, 1 items" })).toBeVisible();
    await page.getByRole("button", { name: "Reset demo" }).click();
    await expect(page.getByRole("button", { name: "Bag, 0 items" })).toBeVisible();
  });

  test("defaults to the mobile app on phones and the web on desktops", async ({ browser }) => {
    const small = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await small.goto("/play/finance/");
    await expect(small.locator(".play")).toHaveClass(/view-mobile/);
    await expect(small.locator(".mnm")).toBeVisible();
    await small.close();
    const big = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await big.goto("/play/finance/");
    await expect(big.locator(".play")).toHaveClass(/view-web/);
    await big.close();
  });

  test("web prototypes do not overflow at common widths", async ({ page }) => {
    for (const slug of slugs) {
      await fresh(page, `/play/${slug}/?view=web`);
      if (slug === "social") await page.locator(".cm-onboard .cm-btn").click();
      if (slug === "streaming") await page.locator(".fr-profiles button").first().click();
      await page.waitForTimeout(400);
      await noOverflow(page, `${slug} web`);
    }
  });
});

test.describe("product journeys", () => {
  test("ATELIER: filter, configure, checkout, track and return", async ({ page }) => {
    await fresh(page, "/play/ecommerce/?view=web");
    await page.getByRole("button", { name: "Shop all" }).click();
    await page.getByRole("checkbox", { name: /Lighting/ }).check();
    await expect(page.locator(".at-applied")).toContainText("2 pieces");
    await page.getByRole("button", { name: "Open Luna Table Lamp" }).click();
    await page.locator(".at-add").click();
    await expect(page.getByRole("button", { name: "Bag, 1 items" })).toBeVisible();
    await page.getByRole("button", { name: "Bag, 1 items" }).click();
    await page.getByLabel("Promo code").fill("ATELIER10");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.locator(".at-ok")).toContainText("ATELIER10");
    await page.getByRole("button", { name: /Checkout securely/ }).click();
    const email = page.getByRole("textbox", { name: "Email", exact: true });
    const street = page.getByRole("textbox", { name: "Street address" });
    await email.fill("invalid");
    await street.fill("214 Bayview Avenue");
    await email.press("Enter");
    const errors = page.getByRole("group", { name: "Check your details" });
    await expect(errors).toBeFocused();
    await page.setViewportSize({ width: 390, height: 844 });
    const summaryBounds = await errors.boundingBox();
    expect(summaryBounds).not.toBeNull();
    expect(summaryBounds!.x).toBeGreaterThanOrEqual(0);
    expect(summaryBounds!.x + summaryBounds!.width).toBeLessThanOrEqual(390);
    const recoveryAudit = await new AxeBuilder({ page })
      .include(".at-error-summary")
      .include(".at-field.err")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(recoveryAudit.violations).toEqual([]);
    await page.keyboard.press("Tab");
    await expect(errors.getByRole("link", { name: /Email/ })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("Enter a valid email address");
    await expect(street).toHaveValue("214 Bayview Avenue");
    await email.fill("maya@example.com");
    await page.setViewportSize({ width: 1440, height: 900 });
    await email.press("Enter");
    await expect(page.getByRole("heading", { name: "Delivery method" })).toBeFocused();
    await page.getByRole("radio", { name: /Express/ }).click();
    await page.getByRole("button", { name: /Continue to payment/ }).click();
    await page.getByRole("button", { name: /^Pay/ }).click();
    await expect(errors).toBeFocused();
    await expect(errors.getByRole("link")).toHaveCount(3);
    await errors.getByRole("link", { name: /Card number/ }).press("Enter");
    await expect(page.getByLabel("Card number")).toBeFocused();
    await expect(page.getByLabel("Card number")).toHaveAccessibleDescription("Card number must be 16 digits");
    await page.getByLabel("Card number").fill("4242424242424242");
    await page.getByLabel("Expiry").fill("0829");
    await page.getByLabel("Security code").fill("123");
    await page.getByRole("button", { name: /^Pay/ }).click();
    await expect(page.getByText("Thank you — it's on its way.")).toBeVisible({ timeout: 6000 });
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Simulate next update" }).click();
    await page.getByRole("button", { name: "View order" }).click();
    await page.getByRole("button", { name: "Start a return" }).click();
    await page.locator(".at-return-item input").first().check();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Confirm return" }).click();
    await expect(page.getByText("Return confirmed")).toBeVisible();
  });

  test("COMMON: onboard, critique comment, poll, publish and chat", async ({ page }) => {
    await fresh(page, "/play/social/?view=web");
    await page.getByRole("button", { name: /Join 1 circle/ }).click();
    await page.locator(".cm-post-media").first().click();
    await page.locator(".cm-reply .cm-tagpick").getByRole("button", { name: "Type" }).click();
    await page.getByLabel("Comment").fill("The headline type could be lighter.");
    await page.getByRole("button", { name: "Post", exact: true }).click();
    await expect(page.locator(".cm-comments")).toContainText("The headline type could be lighter.");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Condensed grotesk" }).click();
    await expect(page.getByRole("button", { name: /Condensed grotesk/ })).toHaveAttribute("aria-pressed", "true");
    await page.locator(".cm-create").click();
    await page.getByRole("tab", { name: /Poll/ }).click();
    await page.getByLabel("Question").fill("Sketchbook or tablet?");
    await page.getByLabel("Option 1").fill("Sketchbook");
    await page.getByLabel("Option 2").fill("Tablet");
    await page.getByRole("button", { name: "Publish" }).click();
    await expect(page.locator(".cm-post").first()).toContainText("Sketchbook or tablet?");
    await page.getByRole("button", { name: /Messages/ }).click();
    await page.getByLabel("Message").fill("See you Sunday!");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator(".cm-msgs")).toContainText("See you Sunday!");
    await expect(page.locator(".cm-msgs p:not(.me)")).toHaveCount(2, { timeout: 5000 });
  });

  test("FRAME: profile, title, player with captions and resume", async ({ page }) => {
    await fresh(page, "/play/streaming/?view=web");
    await page.getByRole("button", { name: "Sam" }).click();
    await page.getByRole("button", { name: /More info/ }).click();
    await page.locator(".fr-eps button").nth(1).click();
    const player = page.getByRole("dialog", { name: /Playing The Quiet Earth, episode 2/ });
    await expect(player).toBeVisible();
    await page.getByRole("button", { name: "Captions" }).click();
    await page.getByRole("button", { name: "Close player" }).click();
    await expect(page.locator(".fr-row").first()).toContainText("Continue watching");
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByLabel("Search titles").fill("orbit");
    await expect(page.locator(".fr-results")).toContainText("Results for");
  });

  test("VITAL: live workout closes rings, habit streak, breathing", async ({ page }) => {
    await fresh(page, "/play/health/?view=web");
    const before = await page.locator(".vt-ring-stats strong").first().innerText();
    await page.getByRole("button", { name: /Start workout/ }).click();
    await page.getByRole("button", { name: /Outdoor run/ }).click();
    await page.waitForTimeout(3500);
    const end = page.getByRole("button", { name: "Hold to end workout" });
    await end.hover();
    await page.mouse.down();
    await page.waitForTimeout(1100);
    await page.mouse.up();
    await page.getByRole("button", { name: "Save workout" }).click();
    await expect(page.locator(".vt-ring-stats strong").first()).not.toHaveText(before, { timeout: 4000 });
    await page.getByRole("button", { name: /Walk outside/ }).click();
    await expect(page.getByRole("button", { name: /Walk outside/ })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Mindfulness" }).click();
    await page.getByRole("button", { name: "Begin" }).click();
    await expect(page.locator(".vt-orb-label")).toContainText(/Breathe in|Breathe out/);
  });

  test("MONETA: recategorise, budget, cancel subscription, send money", async ({ page }) => {
    await fresh(page, "/play/finance/?view=web");
    await page.locator(".mn-txns .mn-txn").first().click();
    await page.locator(".mn-catgrid").getByRole("button", { name: /Travel/ }).click();
    await expect(page.locator(".mn-catgrid").getByRole("button", { name: /Travel/ })).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await page.getByRole("navigation", { name: "MONETA" }).getByRole("button", { name: "Subscriptions" }).click();
    await page.locator(".mn-sub").filter({ hasText: "News Daily" }).getByRole("button", { name: "Cancel" }).click();
    await page.getByRole("button", { name: /I don't use it enough/ }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Cancel subscription" }).click();
    await expect(page.getByText("News Daily cancelled")).toBeVisible();
    await page.getByRole("button", { name: "Done" }).click();
    await page.getByRole("button", { name: /Send money/ }).click();
    await page.getByRole("button", { name: /Maya Rivera/ }).click();
    await page.getByLabel("Amount in dollars").fill("99999");
    await page.getByRole("button", { name: "Review" }).click();
    await expect(page.locator(".mn-err")).toContainText("more than");
    await page.getByLabel("Amount in dollars").fill("25");
    await page.getByRole("button", { name: "Review" }).click();
    await page.getByRole("button", { name: /Send \$25.00/ }).click();
    await expect(page.getByText("$25.00 sent")).toBeVisible({ timeout: 5000 });
  });

  test("CRAVE: required choice, cart, fees, order and tracking", async ({ page }) => {
    await fresh(page, "/play/food/?view=web");
    await page.getByRole("button", { name: "Open Good Buns" }).click();
    await page.locator(".cr-pop").first().click();
    await page.getByRole("button", { name: /Choose doneness/ }).click();
    await page.getByText("Medium", { exact: true }).click();
    await page.getByText("Bacon").click();
    await expect(page.locator(".cr-custom-foot .cr-btn")).toContainText("$17.00");
    await page.locator(".cr-custom-foot .cr-btn").click();
    await page.getByRole("button", { name: /Cart, 1 items/ }).click();
    await page.getByRole("button", { name: /Go to checkout/ }).click();
    await page.getByRole("button", { name: "About Service fee" }).click();
    await expect(page.getByText(/8% of subtotal/)).toBeVisible();
    await page.getByRole("button", { name: /Place order/ }).click();
    await expect(page.getByRole("heading", { name: "Order confirmed" })).toBeVisible({ timeout: 5000 });
    for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Simulate next step" }).click();
    await expect(page.getByRole("heading", { name: "Delivered" })).toBeVisible();
    await page.getByRole("radio", { name: "5 stars" }).click();
    await page.getByRole("button", { name: "Submit rating" }).click();
    await expect(page.getByText(/You rated this order 5/)).toBeVisible();
  });

  test("ROAM: filters, blocked dates, reserve and cancel", async ({ page }) => {
    await fresh(page, "/play/stays/?view=web");
    await page.getByRole("button", { name: /Filters/ }).click();
    await page.getByRole("button", { name: "Villa" }).click();
    await page.getByRole("button", { name: /Show 1 stays/ }).click();
    await expect(page.locator(".rm-results-title")).toContainText("1 stay");
    await page.getByRole("button", { name: "Open Casa Sol" }).click();
    await expect(page.locator(".rm-breakdown").first()).toContainText("Total");
    await page.getByRole("button", { name: "Reserve" }).click();
    await page.getByRole("button", { name: "Confirm and pay" }).click();
    await expect(page.locator(".rm-err")).toContainText("short message");
    await page.getByLabel("Message to host").fill("Hello! Three of us for a quiet weekend.");
    await page.getByRole("button", { name: "Confirm and pay" }).click();
    await expect(page.getByText(/Your reservation is confirmed/)).toBeVisible({ timeout: 5000 });
    await page.getByRole("button", { name: "Cancel reservation" }).click();
    await page.getByRole("button", { name: "Cancel trip" }).click();
    await expect(page.locator(".rm-trip-status")).toHaveText("Cancelled");
  });
});

test.describe("mobile app journeys", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("CRAVE mobile: dish sheet, swipe to order, tracking", async ({ page }) => {
    await fresh(page, "/play/food/");
    await page.locator(".crm-rcard-img").first().click();
    await page.locator(".crm-dish").nth(2).click();
    await page.locator(".kit-sheet .cr-btn").click();
    await page.locator(".crm-cartbar").click();
    await page.getByRole("button", { name: /Checkout/ }).click();
    await page.getByRole("button", { name: /Swipe to order/ }).click();
    await expect(page.locator(".crm-track")).toBeVisible({ timeout: 5000 });
  });

  test("MONETA mobile: keypad pay with Face ID", async ({ page }) => {
    await fresh(page, "/play/finance/");
    await page.locator(".ph-tabs").getByRole("button", { name: "Pay" }).click();
    await page.locator(".mnm-recips button").first().click();
    await page.getByRole("button", { name: "4", exact: true }).click();
    await page.getByRole("button", { name: "2", exact: true }).click();
    await page.getByRole("button", { name: /Review \$42.00/ }).click();
    await page.getByRole("button", { name: /Confirm with Face ID/ }).click();
    await expect(page.locator(".mnm-done")).toContainText("$42.00", { timeout: 5000 });
  });

  test("ROAM mobile: map toggle and listing reserve bar", async ({ page }) => {
    await fresh(page, "/play/stays/");
    await page.getByRole("button", { name: /Map/ }).click();
    await expect(page.locator(".rmm-mapview")).toBeVisible();
    await page.locator(".rmm-mini").first().click();
    await expect(page.locator(".rmm-reserve")).toBeVisible();
  });

  test("COMMON mobile: story viewer and comments sheet", async ({ page }) => {
    await fresh(page, "/play/social/");
    await page.getByRole("button", { name: /Join 1 circle/ }).click();
    await page.locator(".cmm-stories .cm-story-btn").nth(1).click();
    await expect(page.getByRole("dialog", { name: /story/ })).toBeVisible();
    await page.getByRole("button", { name: "Close story" }).click();
    await page.locator(".cmm-post .cm-act").nth(1).click();
    await expect(page.getByRole("dialog", { name: "Comments" })).toBeVisible();
  });

  test("VITAL and FRAME mobile tabs render", async ({ page }) => {
    await fresh(page, "/play/health/");
    await page.locator(".ph-tabs").getByRole("button", { name: "Sleep" }).click();
    await expect(page.locator(".vtm-sleep")).toBeVisible();
    await fresh(page, "/play/streaming/");
    await page.getByRole("button", { name: "Rio" }).click();
    await page.locator(".ph-tabs").getByRole("button", { name: "Clips" }).click();
    await expect(page.locator(".frm-clips")).toBeVisible();
  });
});

test.describe("CRAVE fee-disclosure comparison", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const A = "/play/food/?view=mobile&compare=subtotal";
  const B = "/play/food/?view=mobile&compare=estimate";
  const money = async (page: Page, id: string) => Number((await page.getByTestId(id).innerText()).replace(/[^0-9.]/g, ""));

  test("both variants load from direct URLs with the same scenario cart", async ({ page }) => {
    await fresh(page, A);
    await expect(page.getByRole("navigation", { name: "Comparison variant" }).getByRole("link", { name: /Subtotal only/ })).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".crm-lines li")).toHaveCount(2);
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$19.00");
    await expect(page.getByTestId("estimate-total")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Checkout · $19.00" })).toBeVisible();

    await page.goto(B);
    await expect(page.getByRole("navigation", { name: "Comparison variant" }).getByRole("link", { name: /Estimated/ })).toHaveAttribute("aria-current", "page");
    await expect(page.locator(".crm-lines li")).toHaveCount(2);
    await expect(page.getByRole("heading", { name: "Estimated delivery total" })).toBeVisible();
    await expect(page.getByText(/Before optional tip/)).toBeVisible();
    await expect(page.getByTestId("estimate-total")).toHaveText("$21.95");
    await expect(page.getByTestId("cart-subtotal")).toHaveCount(0);
    for (const width of [320, 375, 430]) {
      await page.setViewportSize({ width, height: 812 });
      const ok = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      expect(ok, `comparison overflows at ${width}px`).toBeTruthy();
    }
  });

  test("variants keep separate stores and reset independently", async ({ page }) => {
    await fresh(page, A);
    await page.locator(".crm-lines li").first().getByRole("button", { name: "Increase" }).click();
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$33.50");

    await page.goto(B);
    await expect(page.getByTestId("estimate-total")).toHaveText("$21.95");
    await page.getByRole("button", { name: "Reset demo data" }).click();

    await page.goto(A);
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$33.50");
    await page.getByRole("button", { name: "Reset demo data" }).click();
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$19.00");

    // The ordinary prototype store is untouched by comparison sessions.
    await page.goto("/play/food/?view=mobile");
    await expect(page.locator(".crm-cartbar")).toHaveCount(0);
    const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("sre:food:")));
    expect(keys.filter((k) => k.endsWith(":cart") || k.endsWith(":promo"))).toEqual([]);
  });

  test("comparison links and fee breakdown work from the keyboard", async ({ page }) => {
    await fresh(page, B);
    const toggle = page.getByRole("button", { name: "Show fee breakdown" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Hide fee breakdown" })).toHaveAttribute("aria-expanded", "true");
    const rows = page.locator("#crm-est-rows");
    for (const term of ["Subtotal", "Delivery fee", "Service fee", "Estimated tax", "Courier tip"]) await expect(rows.getByText(term, { exact: false }).first()).toBeVisible();
    await expect(rows).toContainText("Optional, at checkout");

    const link = page.getByRole("navigation", { name: "Comparison variant" }).getByRole("link", { name: /Subtotal only/ });
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/compare=subtotal/);
    await expect(page.getByTestId("cart-subtotal")).toHaveText("$19.00");
  });

  test("estimate matches checkout before tip to the cent for quantities, promo and tips", async ({ page }) => {
    await fresh(page, B);
    const check = async (label: string) => {
      const est = await money(page, "estimate-total");
      await page.getByRole("button", { name: /^Checkout · est\./ }).click();
      for (const tip of ["No tip", "15% tip", "25% tip"]) {
        await page.getByRole("button", { name: tip }).click();
        const total = await money(page, "co-total");
        const t = await money(page, "co-tip");
        if (tip === "No tip") expect(t, label).toBe(0);
        expect(Math.round((total - t) * 100), `${label} · ${tip}`).toBe(Math.round(est * 100));
      }
      await page.getByRole("button", { name: "Back", exact: true }).click();
      return est;
    };

    expect(await check("scenario")).toBe(21.95);

    await page.locator(".crm-lines li").nth(1).getByRole("button", { name: "Increase" }).click();
    await page.locator(".crm-lines li").first().getByRole("button", { name: "Increase" }).click();
    await expect(page.getByTestId("estimate-total")).toHaveText("$43.89");
    expect(await check("quantities")).toBe(43.89);

    await page.getByRole("textbox", { name: "Promo code" }).fill("NOPE");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.locator("#crm-promo-err")).toHaveText(/isn.t valid/);
    await page.getByRole("textbox", { name: "Promo code" }).fill("CRAVE5");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByTestId("estimate-total")).toHaveText("$38.89");
    await page.getByRole("button", { name: "Show fee breakdown" }).click();
    await expect(page.locator("#crm-est-rows")).toContainText("CRAVE5");
    expect(await check("promo")).toBe(38.89);
  });
});

test.describe("ATELIER delivery-promise comparison", () => {
  const late = "/play/ecommerce/?view=mobile&compare=delivery-late";
  const early = "/play/ecommerce/?view=mobile&compare=delivery-early";

  test("both variants disclose the same delivery dates and totals", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await fresh(page, late);
    for (const variant of ["late", "early"] as const) {
      if (variant === "early") await page.goto(early);
      const app = phone(page);
      await expect(app.getByRole("heading", { name: "Everyday Carry Tote" })).toBeVisible();
      const promise = app.getByTestId("product-delivery-promise");
      await expect(promise).toHaveText(variant === "early"
        ? /Est\. Nov 25–Nov 27 · \$12 standard delivery/
        : /Delivery details at checkout/);
      await app.getByRole("button", { name: "Add to bag" }).press("Enter");
      await app.getByRole("navigation", { name: "ATELIER" }).getByRole("button", { name: /^Bag/ }).click();
      await expect(app.getByRole("heading", { name: "Bag 1 items" })).toBeVisible();
      await expect(app.getByText("Estimated arrival")).toHaveCount(0);
      await app.getByRole("button", { name: "Checkout", exact: true }).click();
      const arrival = app.getByTestId("atelier-arrival");
      const fee = app.getByTestId("atelier-delivery-fee");
      const total = app.getByTestId("atelier-order-total");
      await expect(arrival).toHaveText("Nov 25–Nov 27");
      await expect(fee).toHaveText("$12");
      await expect(total).toHaveText("$107");
      await app.getByRole("button", { name: /^Express/ }).click();
      await expect(arrival).toHaveText("Nov 23");
      await expect(fee).toHaveText("$28");
      await expect(total).toHaveText("$123");
      await app.getByRole("button", { name: /^White glove/ }).click();
      await expect(arrival).toHaveText("Dec 1–Dec 3");
      await expect(fee).toHaveText("$79");
      await expect(total).toHaveText("$174");
      await app.getByRole("button", { name: /^Standard/ }).click();
      await app.getByRole("button", { name: "Swipe to pay $107" }).press("Enter");
      await expect(app.getByRole("heading", { name: "Order placed" })).toBeVisible();
      await expect(app.locator(".atm-success-card")).toContainText("Nov 25–Nov 27");
    }
  });

  test("direct variants and the regular bag use isolated state", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 812 });
    await fresh(page, late);
    const app = phone(page);
    await app.getByRole("button", { name: "Add to bag" }).click();
    const comparison = page.getByRole("navigation", { name: "Comparison variant" });
    await comparison.getByRole("link", { name: "Product page" }).press("Enter");
    const bag = app.getByRole("navigation", { name: "ATELIER" }).getByRole("button", { name: /^Bag/ });
    await bag.click();
    await expect(app.getByRole("heading", { name: "Your bag is empty" })).toBeVisible();
    await page.getByRole("button", { name: "Reset demo data" }).click();
    await expect(app.getByRole("heading", { name: "Everyday Carry Tote" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await comparison.getByRole("link", { name: "Checkout" }).click();
    await bag.click();
    await expect(app.getByRole("heading", { name: "Bag 1 items" })).toBeVisible();
    await page.goto("/play/ecommerce/?view=mobile");
    await bag.click();
    await expect(app.getByRole("heading", { name: "Your bag is empty" })).toBeVisible();
  });

  test("the case study links both variants and labels user sessions as pending", async ({ page }) => {
    await page.goto("/work/ecommerce/");
    const panel = page.getByRole("region", { name: /delivery estimate on the product page/ });
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.getByRole("link", { name: /Open checkout/ })).toHaveAttribute("href", late);
    await expect(panel.getByRole("link", { name: /Open product page/ })).toHaveAttribute("href", early);
    await expect(panel.locator('iframe[src*="compare=delivery-early&embed=1"]')).toHaveCount(1);
    await expect(panel).toContainText("sessions pending");
  });
});
