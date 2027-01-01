/**
 * MONETA payment recovery engine.
 *
 * Pure functions only (no React, no imports) so the same rules run in the
 * prototype and in the Node unit tests. The state model follows the usual
 * card and bank payment lifecycle: a submitted payment either succeeds, is
 * declined with a reason, needs the customer to verify it, or has no
 * confirmed outcome yet. Money is only treated as gone once the bank says so,
 * and nothing can be retried while an earlier attempt might still go through.
 */

export type PayStatus = "succeeded" | "declined" | "requires_action" | "unknown" | "cancelled";
export type DeclineCode = "insufficient_funds" | "limit_exceeded" | "recipient_rejected";

/** What the simulated bank does with the next payment. Prototype control only. */
export type Scenario =
  | "approve"
  | "decline_funds"
  | "decline_limit"
  | "decline_recipient"
  | "verify"
  | "unknown_then_success"
  | "unknown_then_fail"
  | "unknown_slow";

export type Attempt = {
  id: string;
  to: string;
  toName: string;
  from: string;
  amount: number;
  memo: string;
  status: PayStatus;
  scenario: Scenario;
  createdAt: number;
  decline?: DeclineCode;
  /** Status checks made while the outcome was unknown. */
  checks: number;
  /** Set when the outcome was unknown at first and the bank later confirmed it. */
  resolvedAfterUnknown?: boolean;
  verified?: boolean;
  cancelReason?: "customer";
  retryOf?: string;
  txnId?: string;
};

export type RecoveryKind =
  | "done"
  | "check_status"
  | "contact_support"
  | "verify"
  | "verify_expired"
  | "change_source"
  | "change_amount"
  | "check_recipient"
  | "retry"
  | "retry_pending"
  | "cancelled";

export type Recovery = {
  kind: RecoveryKind;
  title: string;
  message: string;
  /** Label of the main action button. Empty when there is nothing to do. */
  primary: string;
  secondary?: string;
  /** Whether a new attempt for this payment may be created from here. */
  canRetry: boolean;
  canCancel: boolean;
  /** Has money left the account: yes, no, or held until the bank confirms. */
  money: "moved" | "not_moved" | "held";
};

export const SCENARIOS: [Scenario, string][] = [
  ["approve", "Approved"],
  ["decline_funds", "Declined: not enough money"],
  ["decline_limit", "Declined: over daily limit"],
  ["decline_recipient", "Declined: recipient's bank rejected it"],
  ["verify", "Bank asks for verification"],
  ["unknown_then_success", "No response, then goes through"],
  ["unknown_then_fail", "No response, then fails"],
  ["unknown_slow", "No response for two checks, then goes through"],
];

export const DAILY_LIMIT = 2500;
export const VERIFY_WINDOW_MS = 15 * 60 * 1000;
export const SUPPORT_AFTER_CHECKS = 3;
export const UNRESOLVED: PayStatus[] = ["requires_action", "unknown"];

const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** First response from the simulated bank for a newly submitted payment. */
export function firstResponse(scenario: Scenario): Pick<Attempt, "status" | "decline"> {
  switch (scenario) {
    case "approve":
      return { status: "succeeded" };
    case "decline_funds":
      return { status: "declined", decline: "insufficient_funds" };
    case "decline_limit":
      return { status: "declined", decline: "limit_exceeded" };
    case "decline_recipient":
      return { status: "declined", decline: "recipient_rejected" };
    case "verify":
      return { status: "requires_action" };
    default:
      return { status: "unknown" };
  }
}

export const isUnresolved = (a: Attempt, now = Date.now()) =>
  a.status === "unknown" || (a.status === "requires_action" && now - a.createdAt <= VERIFY_WINDOW_MS);

/** The newer attempt that retried this one, if any. */
export const retryOf = (a: Attempt, all: Attempt[]) =>
  all.filter((x) => x.retryOf === a.id).sort((x, y) => y.createdAt - x.createdAt)[0];

/** An unresolved payment to the same recipient blocks a new one. */
export function blockingAttempt(all: Attempt[], to: string, now = Date.now()) {
  return all.filter((a) => a.to === to && isUnresolved(a, now)).sort((x, y) => y.createdAt - x.createdAt)[0];
}

export type SubmitCheck = { ok: true } | { ok: false; blocking: Attempt; reason: string };

export function canSubmit(all: Attempt[], to: string, now = Date.now()): SubmitCheck {
  const blocking = blockingAttempt(all, to, now);
  if (!blocking) return { ok: true };
  const reason =
    blocking.status === "unknown"
      ? `A ${money(blocking.amount)} payment to ${blocking.toName} hasn't been confirmed yet. Check its status before sending another.`
      : `A ${money(blocking.amount)} payment to ${blocking.toName} is waiting for you to verify it. Verify or cancel it first.`;
  return { ok: false, blocking, reason };
}

/** What the customer should do next for one attempt. */
export function recoveryFor(a: Attempt, all: Attempt[] = [a], now = Date.now()): Recovery {
  const amt = money(a.amount);
  const newer = retryOf(a, all);
  if (newer && isUnresolved(newer, now))
    return {
      kind: "retry_pending",
      title: "A retry is still in progress",
      message: `You already tried this ${amt} payment again. Check that attempt before doing anything else.`,
      primary: "Check the newer attempt",
      canRetry: false,
      canCancel: false,
      money: "not_moved",
    };
  if (newer && newer.status === "succeeded")
    return {
      kind: "done",
      title: "Sent on a later attempt",
      message: `This attempt failed, but your retry of ${amt} to ${a.toName} went through.`,
      primary: "",
      canRetry: false,
      canCancel: false,
      money: "not_moved",
    };

  switch (a.status) {
    case "succeeded":
      return {
        kind: "done",
        title: a.resolvedAfterUnknown ? "Confirmed by your bank" : "Payment sent",
        message: a.resolvedAfterUnknown
          ? `Your ${amt} payment to ${a.toName} went through. Don't send it again.`
          : a.verified
            ? `You verified the payment and ${amt} is on its way to ${a.toName}.`
            : `${amt} is on its way to ${a.toName}.`,
        primary: "",
        canRetry: false,
        canCancel: false,
        money: "moved",
      };
    case "unknown":
      if (a.checks >= SUPPORT_AFTER_CHECKS)
        return {
          kind: "contact_support",
          title: "Still no confirmation",
          message: `We've checked ${a.checks} times and your bank hasn't confirmed this ${amt} payment. The money stays on hold until it does. Don't send it again.`,
          primary: "Check payment status",
          secondary: "Contact support",
          canRetry: false,
          canCancel: false,
          money: "held",
        };
      return {
        kind: "check_status",
        title: "Payment status pending",
        message:
          a.checks === 0
            ? "We haven't received confirmation of your payment yet. Check its status before attempting another payment."
            : `Still waiting for your bank. Checked ${a.checks} ${a.checks === 1 ? "time" : "times"} so far. Check again before attempting another payment.`,
        primary: "Check payment status",
        canRetry: false,
        canCancel: false,
        money: "held",
      };
    case "requires_action":
      if (now - a.createdAt > VERIFY_WINDOW_MS)
        return {
          kind: "verify_expired",
          title: "Verification expired",
          message: `The ${amt} payment to ${a.toName} wasn't verified in time, so it wasn't sent. You can start it again.`,
          primary: "Start again",
          canRetry: true,
          canCancel: false,
          money: "not_moved",
        };
      return {
        kind: "verify",
        title: "Verify this payment",
        message: `Your bank needs to confirm it's you before sending ${amt} to ${a.toName}. Nothing has been sent yet.`,
        primary: "Verify with Face ID",
        secondary: "Cancel payment",
        canRetry: false,
        canCancel: true,
        money: "not_moved",
      };
    case "cancelled":
      return {
        kind: "cancelled",
        title: "Payment cancelled",
        message: `You cancelled the ${amt} payment to ${a.toName}. No money moved.`,
        primary: "Start again",
        canRetry: true,
        canCancel: false,
        money: "not_moved",
      };
    case "declined":
      if (a.resolvedAfterUnknown)
        return {
          kind: "retry",
          title: "Payment didn't go through",
          message: `Your bank confirmed the ${amt} payment failed. The hold has been released, so it's safe to try again.`,
          primary: "Try again",
          canRetry: true,
          canCancel: false,
          money: "not_moved",
        };
      if (a.decline === "insufficient_funds")
        return {
          kind: "change_source",
          title: "Payment declined",
          message: `There wasn't enough money in the account for ${amt}. No money moved. Pay from another account or send less.`,
          primary: "Choose another account",
          secondary: "Change amount",
          canRetry: true,
          canCancel: false,
          money: "not_moved",
        };
      if (a.decline === "limit_exceeded")
        return {
          kind: "change_amount",
          title: "Over your daily limit",
          message: `${amt} is more than your ${money(DAILY_LIMIT)} daily sending limit allows today. No money moved.`,
          primary: "Change amount",
          canRetry: true,
          canCancel: false,
          money: "not_moved",
        };
      return {
        kind: "check_recipient",
        title: "Recipient's bank rejected it",
        message: `${a.toName}'s bank didn't accept the payment. No money moved. Trying again won't help until their details are updated.`,
        primary: "Check recipient details",
        canRetry: false,
        canCancel: false,
        money: "not_moved",
      };
  }
}

/** The bank's answer to a status check on an unknown payment. */
export function checkStatus(a: Attempt): Attempt {
  if (a.status !== "unknown") return a;
  const checks = a.checks + 1;
  if (a.scenario === "unknown_slow" && checks < 3) return { ...a, checks };
  if (a.scenario === "unknown_then_fail") return { ...a, checks, status: "declined", resolvedAfterUnknown: true };
  if (a.scenario === "unknown_then_success" || a.scenario === "unknown_slow")
    return { ...a, checks, status: "succeeded", resolvedAfterUnknown: true };
  return { ...a, checks };
}

export function verify(a: Attempt, now = Date.now()): Attempt {
  if (a.status !== "requires_action" || now - a.createdAt > VERIFY_WINDOW_MS) return a;
  return { ...a, status: "succeeded", verified: true };
}

export function cancel(a: Attempt): Attempt {
  if (a.status !== "requires_action") return a;
  return { ...a, status: "cancelled", cancelReason: "customer" };
}

/** KPIs from the plan: recovery rate and blocked duplicate attempts. */
export function metrics(all: Attempt[], duplicatesBlocked: number) {
  const roots = all.filter((a) => !a.retryOf);
  const chainEnd = (a: Attempt): Attempt => {
    const n = retryOf(a, all);
    return n ? chainEnd(n) : a;
  };
  const troubled = roots.filter((a) => a.status !== "succeeded" || a.resolvedAfterUnknown || a.verified);
  const recovered = troubled.filter((a) => chainEnd(a).status === "succeeded");
  return {
    payments: roots.length,
    needingRecovery: troubled.length,
    recovered: recovered.length,
    recoveryRate: troubled.length ? recovered.length / troubled.length : null,
    duplicatesBlocked,
  };
}
