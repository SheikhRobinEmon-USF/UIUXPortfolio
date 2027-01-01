import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { recoveryFor, canSubmit, checkStatus, verify, cancel, firstResponse, metrics, type Attempt } from "../components/apps/moneta/payments.ts";

type Fixture = { id: string; attempts: (Omit<Attempt, "createdAt"> & { ageMinutes: number })[]; focus: string; expect: Record<string, unknown> };
const fixtures: Fixture[] = JSON.parse(fs.readFileSync(new URL("./fixtures/payment-states.json", import.meta.url), "utf8"));
const NOW = Date.UTC(2026, 10, 21, 15, 0);
const load = (f: Fixture) => f.attempts.map(({ ageMinutes, ...a }) => ({ ...a, createdAt: NOW - ageMinutes * 60_000 }) as Attempt);

test("15 payment-state fixtures", () => assert.equal(fixtures.length, 15));

for (const f of fixtures)
  test(`recovery action: ${f.id}`, () => {
    const all = load(f);
    const r = recoveryFor(all.find((a) => a.id === f.focus)!, all, NOW);
    assert.deepEqual({ kind: r.kind, title: r.title, primary: r.primary, canRetry: r.canRetry, money: r.money }, f.expect);
  });

test("an unconfirmed or unverified payment blocks a new one to the same person", () => {
  for (const id of ["unknown", "unknown-checked", "unknown-support", "verify", "retry-pending"]) {
    const all = load(fixtures.find((f) => f.id === id)!);
    const check = canSubmit(all, "maya", NOW);
    assert.equal(check.ok, false, id);
    assert.equal(canSubmit(all, "sam", NOW).ok, true, `${id}: other recipients are unaffected`);
  }
  for (const id of ["sent", "declined-funds", "cancelled", "verify-expired", "unknown-failed", "retry-succeeded"])
    assert.equal(canSubmit(load(fixtures.find((f) => f.id === id)!), "maya", NOW).ok, true, id);
});

test("status checks resolve unknown payments the way the bank answers", () => {
  const base = load(fixtures.find((f) => f.id === "unknown")!)[0];
  assert.equal(checkStatus({ ...base, scenario: "unknown_then_success" }).status, "succeeded");
  const failed = checkStatus({ ...base, scenario: "unknown_then_fail" });
  assert.equal(failed.status, "declined");
  assert.equal(failed.resolvedAfterUnknown, true);
  let slow: Attempt = { ...base, scenario: "unknown_slow" };
  slow = checkStatus(slow);
  assert.equal(slow.status, "unknown");
  slow = checkStatus(slow);
  assert.equal(slow.status, "unknown");
  assert.equal(checkStatus(slow).status, "succeeded");
  const sent = load(fixtures[0])[0];
  assert.equal(checkStatus(sent), sent, "checking a settled payment changes nothing");
});

test("verification and cancellation only apply to payments waiting for verification", () => {
  const waiting = load(fixtures.find((f) => f.id === "verify")!)[0];
  assert.equal(verify(waiting, NOW).status, "succeeded");
  assert.equal(cancel(waiting).status, "cancelled");
  const expired = load(fixtures.find((f) => f.id === "verify-expired")!)[0];
  assert.equal(verify(expired, NOW).status, "requires_action", "an expired verification can't be completed");
  const sent = load(fixtures[0])[0];
  assert.equal(cancel(sent).status, "succeeded", "a sent payment can't be cancelled");
});

test("first responses map every scenario to a status", () => {
  assert.equal(firstResponse("approve").status, "succeeded");
  assert.equal(firstResponse("decline_limit").decline, "limit_exceeded");
  assert.equal(firstResponse("verify").status, "requires_action");
  assert.equal(firstResponse("unknown_slow").status, "unknown");
});

test("metrics count recovered payments and blocked duplicates", () => {
  const all = [...load(fixtures.find((f) => f.id === "retry-succeeded")!), ...load(fixtures.find((f) => f.id === "unknown-confirmed")!).map((a) => ({ ...a, id: "p9" })), ...load(fixtures[0]).map((a) => ({ ...a, id: "p10" })), ...load(fixtures.find((f) => f.id === "declined-recipient")!).map((a) => ({ ...a, id: "p11" }))];
  const m = metrics(all, 2);
  assert.equal(m.payments, 4);
  assert.equal(m.needingRecovery, 3);
  assert.equal(m.recovered, 2);
  assert.equal(m.duplicatesBlocked, 2);
});
