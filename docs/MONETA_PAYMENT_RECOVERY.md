# MONETA · Payment failure recovery

Week 5 plan item 7. It extends MONETA's send-money flow so a failed or unconfirmed payment gets a clear next step, and so nobody can pay twice while an earlier attempt might still go through.

## Problem

A single "Something went wrong, try again" message is unsafe for payments. A payment can fail in several ways:

- **Declined.** The bank refused it, and no money moved.
- **Needs verification.** The bank wants the customer to confirm it's them.
- **Outcome unknown.** The bank hasn't answered yet, so the money may or may not have moved.

If people retry in the third case, they can send the money twice.

## States and recovery actions

The rules live in [`source/components/apps/moneta/payments.ts`](../source/components/apps/moneta/payments.ts). They are pure TypeScript, shared by the prototype and the unit tests.

| Bank response | Person sees | Primary action | Retry |
| --- | --- | --- | --- |
| Approved | Payment sent | Done | Not needed |
| Declined: insufficient funds | Payment declined | Choose another account (or change amount) | Allowed, linked to the declined attempt |
| Declined: over the $2,500 daily limit | Over your daily limit | Change amount | Allowed |
| Declined: recipient's bank | Recipient's bank rejected it | Check recipient details | Not offered |
| Verification required | Verify this payment | Verify with Face ID, or cancel | Blocked until verified, cancelled or expired (15 min) |
| Outcome unknown | Payment status pending, money on hold | Check payment status; support after 3 checks | Blocked until the bank confirms |
| Unknown, then failed | Payment didn't go through, hold released | Try again | Allowed |

Rules:

1. Money only leaves the account when the bank approves. An unknown outcome places a hold shown as a pending transaction. If the bank later reports a failure, the hold is released.
2. A new payment to a person is refused before the review step while an earlier payment to them is unknown or waiting for verification. The screen links to that payment's status.
3. A retry is a new attempt with `retryOf` pointing at the failed one. The history then shows every attempt.

## Prototype control

The review step has a labelled **Prototype control · bank response** select. It chooses what the simulated bank does with the next payment, then resets to "Approved". It isn't part of the product design.

## KPIs

Both are computed by `metrics()` and counted in the prototype. No one has used it yet, so there are no results.

- **Recovery rate:** payments that hit a problem and later succeeded (the same attempt or a linked retry), out of all payments that hit a problem.
- **Duplicate attempts blocked:** new payments refused because an earlier one to the same person was unresolved.

## Acceptance

- [`tests/fixtures/payment-states.json`](../source/tests/fixtures/payment-states.json) holds 15 payment-state fixtures.
- [`tests/payments.unit.mts`](../source/tests/payments.unit.mts) checks each fixture's recovery action, plus the duplicate guard, status checks, verification, cancellation and the metrics (`npm run test:static`).
- [`tests/payments.spec.ts`](../source/tests/payments.spec.ts) loads each fixture into the web prototype and checks the heading, primary action, money status and retry guard. It also runs these flows end to end:
  - unknown, then a blocked duplicate, then confirmed
  - unknown, then failed, then the hold released and one retry
  - declined, then sent from another account
  - verification, then cancellation
  - the mobile duplicate guard

## Limits

The bank is simulated. The states follow the common card and bank payment lifecycle (for example Stripe's PaymentIntent statuses), but no real payment provider is connected. Nothing has been tested with users.
