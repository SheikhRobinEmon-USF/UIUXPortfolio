"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "../../kit/icons";
import { useToast, spring } from "../../kit/ui";
import { usd, useMoneta } from "./data";
import { FaceId } from "./shared";
import { SCENARIOS, UNRESOLVED, VERIFY_WINDOW_MS, recoveryFor, retryOf, type Attempt, type RecoveryKind, type Scenario } from "./payments";

/** Short status label used in payment lists. */
export function statusLabel(a: Attempt, now = Date.now()) {
  if (a.status === "succeeded") return "Sent";
  if (a.status === "declined") return "Declined";
  if (a.status === "cancelled") return "Cancelled";
  if (a.status === "unknown") return "Awaiting confirmation";
  return now - a.createdAt > VERIFY_WINDOW_MS ? "Verification expired" : "Needs verification";
}

const tone: Record<RecoveryKind, "ok" | "warn" | "bad" | "info"> = {
  done: "ok",
  check_status: "warn",
  contact_support: "warn",
  retry_pending: "warn",
  verify: "info",
  verify_expired: "bad",
  change_source: "bad",
  change_amount: "bad",
  check_recipient: "bad",
  retry: "bad",
  cancelled: "info",
};
const glyph = { ok: "check", warn: "clock", bad: "info", info: "lock" } as const;

/** Prototype-only control for the simulated bank's next response. */
export function BankResponse({ mobile = false }: { mobile?: boolean }) {
  const s = useMoneta();
  return (
    <label className={`mn-proto ${mobile ? "dark" : ""}`}>
      <span>Prototype control · bank response</span>
      <select value={s.scenario} onChange={(e) => s.setScenario(e.target.value as Scenario)} aria-label="Simulated bank response">
        {SCENARIOS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

/**
 * Outcome and recovery screen for one payment attempt. It always shows the
 * latest stored state, so the web and mobile apps stay in step.
 */
export function PaymentOutcome({ id, onDone, onEdit, mobile = false }: { id: string; onDone: () => void; onEdit: (a: Attempt) => void; mobile?: boolean }) {
  const s = useMoneta();
  const toast = useToast();
  const [shown, setShown] = useState(id);
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [picking, setPicking] = useState(false);
  const [note, setNote] = useState("");
  const a = s.payments.find((p) => p.id === shown);
  if (!a) return null;
  const r = recoveryFor(a, s.payments);
  const t = tone[r.kind];
  const from = s.accounts.find((x) => x.id === a.from);
  const others = s.accounts.filter((x) => x.id !== a.from && (x.kind === "Checking" || x.kind === "Savings") && x.balance >= a.amount);
  const btn = mobile ? "mnm-btn" : "mn-btn";
  const ghost = mobile ? "mnm-btn ghost" : "mn-btn ghost";
  const unresolved = UNRESOLVED.includes(a.status) && r.kind !== "verify_expired";

  const retry = (changes: Partial<Pick<Attempt, "from" | "amount">> = {}) => {
    const res = s.pay({ to: a.to, amount: changes.amount ?? a.amount, from: changes.from ?? a.from, memo: a.memo, retryOf: a.id });
    if ("blocked" in res) {
      setNote(res.reason);
      return;
    }
    setPicking(false);
    setNote("");
    setShown(res.attempt.id);
  };
  const check = () => {
    setBusy(true);
    setNote("");
    setTimeout(() => {
      const next = s.checkPayment(a.id);
      setBusy(false);
      if (next?.status === "unknown") setNote("Your bank still hasn't confirmed it. The money stays on hold.");
    }, 1200);
  };
  const primary = () => {
    switch (r.kind) {
      case "check_status":
      case "contact_support":
        return check();
      case "verify":
        return setVerifying(true);
      case "change_source":
        return setPicking(true);
      case "change_amount":
        return onEdit(a);
      case "check_recipient":
        return setNote(`Ask ${a.toName.split(" ")[0]} to confirm their bank details, then update the contact. Nothing was sent.`);
      case "retry_pending":
        return setShown(retryOf(a, s.payments)!.id);
      case "retry":
      case "cancelled":
      case "verify_expired":
        return retry();
    }
  };
  const secondary = () => {
    if (r.kind === "verify") s.cancelPayment(a.id);
    else if (r.kind === "change_source") onEdit(a);
    else if (r.kind === "contact_support") toast(`Support request sent · ref ${a.id}`, { icon: "chat" });
  };

  return (
    <div className={`mn-pr ${mobile ? "mobile" : ""}`} data-kind={r.kind}>
      <AnimatePresence mode="wait">
        <motion.span key={t} className={`mn-pr-icon ${t}`} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
          <Icon name={glyph[t]} size={30} stroke={2.2} />
        </motion.span>
      </AnimatePresence>
      <h2 aria-live="polite">{r.title}</h2>
      <p className="mn-pr-amt">{usd(a.amount)}</p>
      <p className="mn-pr-to">to {a.toName} · from {from?.name} ·· {from?.mask}</p>
      <p className="mn-pr-msg">{r.message}</p>
      <p className={`mn-pr-money ${r.money}`}>
        {r.money === "moved" ? "Money has left your account" : r.money === "held" ? `${usd(a.amount)} on hold until your bank confirms` : "No money has left your account"}
      </p>
      {note && <p className="mn-pr-note" role="status">{note}</p>}

      {picking && (
        <div className="mn-pr-pick" role="group" aria-label="Pay from another account">
          {others.length ? (
            others.map((x) => (
              <button key={x.id} className={ghost} onClick={() => retry({ from: x.id })}>
                Pay {usd(a.amount)} from {x.name}
              </button>
            ))
          ) : (
            <p className="mn-pr-note">No other account has {usd(a.amount)} available. Try a smaller amount.</p>
          )}
        </div>
      )}

      <AnimatePresence>
        {verifying && (
          <FaceId
            onDone={() => {
              s.verifyPayment(a.id);
              setVerifying(false);
            }}
          />
        )}
      </AnimatePresence>

      {!verifying && !picking && (
        <div className="mn-pr-actions">
          {r.primary ? (
            <button className={btn} onClick={primary} disabled={busy}>
              {busy ? "Checking with your bank…" : r.primary}
            </button>
          ) : (
            <button className={btn} onClick={onDone}>Done</button>
          )}
          {r.secondary && (
            <button className={ghost} onClick={secondary} disabled={busy}>{r.secondary}</button>
          )}
          {r.primary && !unresolved && <button className={mobile ? "mnm-link" : "mn-link"} onClick={onDone}>Not now</button>}
        </div>
      )}
      {unresolved && (
        <div className="mn-pr-guard">
          <button className={ghost} disabled aria-describedby={`guard-${a.id}`}>Send again</button>
          <p id={`guard-${a.id}`}>Retry remains unavailable until the previous attempt has a confirmed outcome.</p>
          <button className={mobile ? "mnm-link" : "mn-link"} onClick={onDone}>Check later</button>
        </div>
      )}
    </div>
  );
}

/** Recent payment attempts, with the ones that need action first. */
export function PaymentList({ open, mobile = false, limit = 5 }: { open: (a: Attempt) => void; mobile?: boolean; limit?: number }) {
  const s = useMoneta();
  if (!s.payments.length) return null;
  const now = Date.now();
  const rank = (a: Attempt) => (UNRESOLVED.includes(a.status) && recoveryFor(a, s.payments, now).kind !== "verify_expired" ? 0 : 1);
  const list = [...s.payments].sort((x, y) => rank(x) - rank(y) || y.createdAt - x.createdAt).slice(0, limit);
  const attention = s.payments.filter((a) => rank(a) === 0).length;
  return (
    <section className={mobile ? "mnm-section mn-paylist dark" : "mn-card mn-paylist"} aria-label="Recent payments">
      <header className="mn-head">
        <h2>Payments</h2>
        {attention > 0 && <span className="mn-pay-flag">{attention} need{attention === 1 ? "s" : ""} attention</span>}
      </header>
      {list.map((a) => {
        const label = statusLabel(a, now);
        return (
          <button key={a.id} className="mn-payrow" data-payment={a.id} onClick={() => open(a)}>
            <span className="grow"><strong>{a.toName}</strong><small>{new Date(a.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</small></span>
            <b>{usd(a.amount)}</b>
            <span className={`mn-paychip ${a.status}`}>{label}</span>
          </button>
        );
      })}
    </section>
  );
}
