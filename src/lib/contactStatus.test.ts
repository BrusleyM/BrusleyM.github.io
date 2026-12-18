import assert from "node:assert/strict";
import { test } from "node:test";
import { contactStatusViews } from "./contactStatus.ts";

test("only a failed or unconfirmed send is shown as an error", () => {
  const errors = Object.entries(contactStatusViews).filter(([, view]) => view.isError).map(([status]) => status);
  assert.deepEqual(errors, ["failed", "unconfirmed"]);
});

test("the button shows a spinner while sending and a tick once sent", () => {
  assert.equal(contactStatusViews.sending.icon, "spinner");
  assert.equal(contactStatusViews.sent.icon, "tick");
});
