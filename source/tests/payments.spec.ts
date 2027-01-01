import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

type Fixture = { id: string; label: string; attempts: Record<string, unknown>[]; focus: string; expect: { kind: string; title: string; primary: string; canRetry: boolean; money: string } };
const fixtures: Fixture[] = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/payment-states.json"), "utf8"));

async function open(page: Page, url: string, attempts?: Record<string, unknown>[]) {
  await page.goto(url);
  await page.evaluate((list) => {
    localStorage.clear();
    sessionStorage.setItem("sre:intro", "1");
    if (list) {
      const now = Date.now();
      const seeded = list.map(({ ageMinutes, ...a }) => ({ ...a, createdAt: now - Number(ageMinutes) * 60_000 }));
      localStorage.setItem("sre:finance:payments", JSON.stringify(seeded));
    }
  }, attempts ?? null);
  await page.goto(url);
}

const moneyText = { moved: "Money has left your account", held: "on hold until your bank confirms", not_moved: "No money has left your account" };

async function startPayment(page: Page, amount: string, response: string) {
  await page.getByRole("button", { name: /Send money/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Maya Rivera/ }).click();
  await page.getByLabel("Amount in dollars").fill(amount);
  await page.getByRole("button", { name: "Review" }).click();
  await page.getByLabel("Simulated bank response").selectOption(response);
  await page.getByRole("button", { name: new RegExp(`Send \\$${amount}`) }).click();
}

const balance = (page: Page, name: string) => page.locator(".mn-acct").filter({ hasText: name }).locator("b").innerText();

test.describe("MONETA payment recovery", () => {
  for (const f of fixtures)
    test(`state ${f.id}: ${f.label}`, async ({ page }) => {
      await open(page, "/play/finance/?view=web", f.attempts);
      await page.locator(`[data-payment="${f.focus}"]`).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.getByRole("heading", { name: f.expect.title })).toBeVisible();
      await expect(dialog.locator(".mn-pr")).toHaveAttribute("data-kind", f.expect.kind);
      await expect(dialog.locator(".mn-pr-money")).toContainText(moneyText[f.expect.money as keyof typeof moneyText]);
      if (f.expect.primary) await expect(dialog.getByRole("button", { name: f.expect.primary, exact: true })).toBeEnabled();
      else await expect(dialog.getByRole("button", { name: "Done", exact: true })).toBeVisible();
      const guarded = !f.expect.canRetry && (f.expect.money === "held" || f.expect.kind === "verify");
      if (guarded) {
        await expect(dialog.getByRole("button", { name: "Send again" })).toBeDisabled();
        await expect(dialog.getByText("Retry remains unavailable until the previous attempt has a confirmed outcome.")).toBeVisible();
      } else await expect(dialog.getByRole("button", { name: "Send again" })).toHaveCount(0);
      await page.waitForTimeout(700); // let the dialog finish animating before measuring contrast
      const axe = await new AxeBuilder({ page }).include(".mn-pr").include(".mn-paylist").analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
    });

  test("an unconfirmed payment holds the money, blocks a duplicate and resolves on a status check", async ({ page }) => {
    await open(page, "/play/finance/?view=web");
    const before = await balance(page, "Everyday");
    await startPayment(page, "125", "unknown_then_success");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Payment status pending" })).toBeVisible({ timeout: 6000 });
    await expect(dialog.getByText("$125.00 on hold until your bank confirms")).toBeVisible();
    await dialog.getByRole("button", { name: "Check later" }).click();
    await expect(page.locator(".mn-pay-flag")).toHaveText("1 needs attention");
    expect(await balance(page, "Everyday")).not.toBe(before);

    // A second payment to the same person is refused before review.
    await page.getByRole("button", { name: /Send money/ }).click();
    await expect(dialog.getByRole("button", { name: /Maya Rivera/ })).toContainText("Payment pending");
    await dialog.getByRole("button", { name: /Maya Rivera/ }).click();
    await expect(dialog.getByRole("alert")).toContainText("hasn't been confirmed yet");
    await dialog.getByLabel("Amount in dollars").fill("125");
    await expect(dialog.getByRole("button", { name: "Review" })).toBeDisabled();
    await dialog.getByRole("button", { name: "Check payment status" }).click();
    await dialog.getByRole("button", { name: "Check payment status" }).click();
    await expect(dialog.getByRole("heading", { name: "Confirmed by your bank" })).toBeVisible({ timeout: 4000 });
    await dialog.getByRole("button", { name: "Done" }).click();

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sre:finance:payments") || "[]"));
    expect(stored).toHaveLength(1);
    expect(stored[0].status).toBe("succeeded");
    expect(await page.evaluate(() => Number(localStorage.getItem("sre:finance:payments-blocked")))).toBeGreaterThan(0);
    expect(await page.locator(".mn-txn").filter({ hasText: "To Maya Rivera" }).count()).toBe(1);
  });

  test("a failed unknown payment releases the hold and can then be retried once", async ({ page }) => {
    await open(page, "/play/finance/?view=web");
    const before = await balance(page, "Everyday");
    await startPayment(page, "80", "unknown_then_fail");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Check payment status" }).click();
    await expect(dialog.getByRole("heading", { name: "Payment didn't go through" })).toBeVisible({ timeout: 4000 });
    await dialog.getByRole("button", { name: "Not now" }).click();
    await expect.poll(() => balance(page, "Everyday")).toBe(before);
    await page.locator('[data-payment]').first().click();
    await dialog.getByRole("button", { name: "Try again" }).click();
    await expect(dialog.getByRole("heading", { name: "Payment sent" })).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sre:finance:payments") || "[]"));
    expect(stored.map((a: { status: string }) => a.status).sort()).toEqual(["declined", "succeeded"]);
    expect(stored.find((a: { status: string }) => a.status === "succeeded").retryOf).toBe(stored.find((a: { status: string }) => a.status === "declined").id);
  });

  test("a declined payment can be sent from another account without moving money twice", async ({ page }) => {
    await open(page, "/play/finance/?view=web");
    const before = await balance(page, "Everyday");
    await startPayment(page, "300", "decline_funds");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Payment declined" })).toBeVisible({ timeout: 6000 });
    await dialog.getByRole("button", { name: "Choose another account" }).click();
    await dialog.getByRole("button", { name: "Pay $300.00 from High-yield savings" }).click();
    await expect(dialog.getByRole("heading", { name: "Payment sent" })).toBeVisible();
    await dialog.getByRole("button", { name: "Done" }).click();
    expect(await balance(page, "Everyday")).toBe(before);
    await expect(page.locator('[data-payment]')).toHaveCount(2);
  });

  test("a payment that needs verification sends only after Face ID, or can be cancelled", async ({ page }) => {
    await open(page, "/play/finance/?view=web");
    await startPayment(page, "60", "verify");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Verify this payment" })).toBeVisible({ timeout: 6000 });
    await dialog.getByRole("button", { name: "Verify with Face ID" }).click();
    await expect(dialog.getByRole("heading", { name: "Payment sent" })).toBeVisible({ timeout: 4000 });
    await dialog.getByRole("button", { name: "Done" }).click();

    await startPayment(page, "45", "verify");
    await dialog.getByRole("button", { name: "Cancel payment" }).click();
    await expect(dialog.getByRole("heading", { name: "Payment cancelled" })).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sre:finance:payments") || "[]"));
    expect(stored.map((a: { status: string }) => a.status).sort()).toEqual(["cancelled", "succeeded"]);
  });

  test("mobile: an unconfirmed payment blocks a second one to the same person", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/play/finance/");
    const pay = async () => {
      await page.locator(".ph-tabs").getByRole("button", { name: "Pay" }).click();
      await page.locator(".mnm-recips button").first().click();
      await page.getByRole("button", { name: "5", exact: true }).click();
      await page.getByRole("button", { name: "0", exact: true }).click();
      await page.getByRole("button", { name: /Review \$50.00/ }).click();
    };
    await pay();
    await page.getByLabel("Simulated bank response").selectOption("unknown_slow");
    await page.getByRole("button", { name: /Confirm with Face ID/ }).click();
    await expect(page.getByRole("heading", { name: "Payment status pending" })).toBeVisible({ timeout: 6000 });
    await page.getByRole("button", { name: "Check payment status" }).click();
    await expect(page.getByText("Checked 1 time so far")).toBeVisible({ timeout: 4000 });
    await page.getByRole("button", { name: "Check later" }).click();
    await expect(page.locator(".mn-paylist")).toContainText("Awaiting confirmation");
    await pay();
    await expect(page.locator(".mnm-outcome > .mn-pr-note")).toContainText("hasn't been confirmed yet");
    await expect(page.getByRole("button", { name: "Send again" })).toBeDisabled();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sre:finance:payments") || "[]"));
    expect(stored).toHaveLength(1);
  });
});

test("the MONETA case study documents the recovery states without claiming results", async ({ page }) => {
  await page.goto("/work/finance/");
  const panel = page.locator(".c-feature");
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByRole("heading", { level: 2 })).toContainText("what should the person do next");
  await expect(panel.locator("tbody tr")).toHaveCount(7);
  await expect(panel).toContainText("not with users");
  await expect(panel.getByRole("link", { name: /15 payment-state fixtures/ })).toBeVisible();
  await page.goto("/work/food/");
  await expect(page.locator(".c-feature")).toHaveCount(0);
});
