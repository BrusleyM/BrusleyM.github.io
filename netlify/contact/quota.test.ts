import assert from "node:assert/strict";
import { test } from "node:test";
import { isUsage, quotaLimits, reserveQuota, type Usage } from "./quota.ts";

const noon = Date.parse("2026-01-10T12:00:00Z");
const day = 24 * 60 * 60 * 1000;

function submit(usage: Usage | null, client: string, recipient: string, now = noon) {
  const reservation = reserveQuota(usage, { client, recipient }, now);
  assert.ok(reservation.allowed);
  return reservation;
}

function submitMany(count: number, usage: Usage | null = null) {
  for (let index = 0; index < count; index += 1) usage = submit(usage, `client${index}`, `person${index}`).usage;
  return usage as Usage;
}

test("a first submission reserves the owner email and a confirmation", () => {
  const { sendConfirmation, usage } = submit(null, "a", "ada");
  assert.equal(sendConfirmation, true);
  assert.equal(usage.emails, 2);
  assert.equal(usage.confirmations, 1);
});

test("one client is stopped after its limit and allowed again after the window", () => {
  let usage: Usage | null = null;
  for (let index = 0; index < quotaLimits.submissionsPerClient; index += 1) usage = submit(usage, "a", `p${index}`).usage;
  assert.equal(reserveQuota(usage, { client: "a", recipient: "z" }, noon).allowed, false);
  assert.equal(reserveQuota(usage, { client: "a", recipient: "z" }, noon + day).allowed, true);
});

test("the same recipient gets one confirmation per cooldown even from another client and across midnight", () => {
  const first = submit(null, "a", "ada");
  const second = submit(first.usage, "b", "ada", noon + day - 1);
  assert.equal(second.sendConfirmation, false);
  assert.equal(submit(second.usage, "c", "ada", noon + day).sendConfirmation, true);
});

test("confirmations stop at their daily cap while messages to the owner continue", () => {
  const usage: Usage = { day: "2026-01-10", emails: 25, confirmations: quotaLimits.confirmationsPerDay, recipients: {}, confirmedClients: {}, clients: {} };
  const next = submit(usage, "late", "late");
  assert.equal(next.sendConfirmation, false);
  assert.equal(next.usage.emails, 26);
});

test("total emails never exceed the daily cap and reset on the next day", () => {
  const usage = submitMany(quotaLimits.emailsPerDay - quotaLimits.confirmationsPerDay);
  assert.equal(usage.emails, quotaLimits.emailsPerDay);
  assert.equal(reserveQuota(usage, { client: "x", recipient: "x" }, noon).allowed, false);
  assert.equal(submit(usage, "x", "x", noon + day).usage.emails, 2);
});

test("the last remaining email of the day goes to the owner without a confirmation", () => {
  const usage: Usage = { day: "2026-01-10", emails: quotaLimits.emailsPerDay - 1, confirmations: 0, recipients: {}, confirmedClients: {}, clients: {} };
  const last = submit(usage, "a", "ada");
  assert.equal(last.sendConfirmation, false);
  assert.equal(last.usage.emails, quotaLimits.emailsPerDay);
});

test("expired clients and recipients are forgotten", () => {
  const { usage } = submit(null, "a", "ada");
  const later = submit(usage, "b", "bob", noon + 2 * day).usage;
  assert.deepEqual(Object.keys(later.clients), ["b"]);
  assert.deepEqual(Object.keys(later.recipients), ["bob"]);
});

test("one client gets one confirmation per cooldown however many addresses it names", () => {
  const first = submit(null, "a", "ada");
  const second = submit(first.usage, "a", "bob");
  assert.equal(second.sendConfirmation, false);
  assert.equal(submit(second.usage, "a", "cat", noon + day).sendConfirmation, true);
});

test("stored usage with missing or non numeric counts is not accepted", () => {
  const { usage } = submit(null, "a", "ada");
  assert.equal(isUsage(JSON.parse(JSON.stringify(usage))), true);
  const damaged = [null, {}, { ...usage, emails: undefined }, { ...usage, confirmations: "1" }, { ...usage, clients: { a: 5 } }];
  for (const value of damaged) assert.equal(isUsage(value), false, JSON.stringify(value));
});
