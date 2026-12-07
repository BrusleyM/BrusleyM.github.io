import assert from "node:assert/strict";
import { test } from "node:test";
import { contactLimits, findContactErrors, normaliseSubmission } from "./contactSubmission.ts";

const valid = { name: "Ada Lovelace", email: "ada@example.com", message: "I have a project for you." };
const errorsFor = (change: Partial<typeof valid>) => Object.keys(findContactErrors({ ...valid, ...change }));

test("a complete submission has no errors", () => {
  assert.deepEqual(errorsFor({}), []);
});

test("names with line breaks or control characters are refused so they cannot add headers", () => {
  for (const name of ["Ada\nBcc: x@example.com", "Ada\u0000", "Ada\u2028B", "", "a".repeat(contactLimits.name.max + 1)]) {
    assert.deepEqual(errorsFor({ name }), ["name"], JSON.stringify(name));
  }
});

test("addresses that could name several recipients or a display name are refused", () => {
  const refused = [
    "ada@example",
    "ada@@example.com",
    "ada@example.com,eve@example.com",
    "ada@example.com eve@example.com",
    "Ada <ada@example.com>",
    "ada@example.com\r\nBcc: eve@example.com",
    ".ada@example.com",
    "a..da@example.com",
    "ada@-example.com",
    `${"a".repeat(contactLimits.email.localMax + 1)}@example.com`,
  ];
  for (const email of refused) assert.deepEqual(errorsFor({ email }), ["email"], JSON.stringify(email));
});

test("messages must be within the length limits and free of hidden control characters", () => {
  assert.deepEqual(errorsFor({ message: "too short" }), ["message"]);
  assert.deepEqual(errorsFor({ message: "a".repeat(contactLimits.message.max + 1) }), ["message"]);
  assert.deepEqual(errorsFor({ message: "a valid line\u0007 with a bell" }), ["message"]);
  assert.deepEqual(errorsFor({ message: "first line\n\tsecond line" }), []);
});

test("normalising trims, unifies line breaks and drops values that are not text", () => {
  assert.deepEqual(normaliseSubmission({ name: "  Ada ", email: 5, message: "one\r\ntwo\r" }), {
    name: "Ada",
    email: "",
    message: "one\ntwo",
  });
});
