import assert from "node:assert/strict";
import { test } from "node:test";
import { honeypotField } from "../../src/lib/contactSubmission.ts";
import type { OutgoingEmail } from "./emails.ts";
import { handleContact, maxBodyBytes, type ContactDependencies } from "./handleContact.ts";
import { memoryUsageStore, recordingSender } from "./testDoubles.ts";

const origin = "https://portfolio.example";
const visitor = { name: "Ada Lovelace", email: "ada@example.com", message: "Please see https://spam.example/offer today." };

function setup(overrides: Partial<ContactDependencies> = {}, sender = recordingSender()) {
  const logged: string[] = [];
  const usage = memoryUsageStore();
  const dependencies: ContactDependencies = {
    allowedOrigin: origin,
    clientIp: "203.0.113.7",
    mail: { from: "Portfolio <contact@mail.example>", to: "owner@example.com", sender },
    usage,
    fingerprint: (value) => `#${value.length}:${[...value].reverse().join("")}`,
    now: () => Date.parse("2026-01-10T12:00:00Z"),
    log: (event) => logged.push(event),
    ...overrides,
  };
  return { dependencies, sender, usage, logged };
}

function post(body: unknown, headers: Record<string, string> = {}, method = "POST") {
  return new Request("https://functions.example/api/contact", {
    method,
    headers: { origin, "content-type": "application/json", ...headers },
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
}

test("a valid enquiry reaches the owner with the visitor as reply-to and the visitor gets a confirmation", async () => {
  const { dependencies, sender } = setup();
  const response = await handleContact(post(visitor), dependencies);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  const [toOwner, toVisitor] = sender.sent as OutgoingEmail[];
  assert.equal(toOwner.to, "owner@example.com");
  assert.equal(toOwner.replyTo, visitor.email);
  assert.ok(toOwner.text.includes(visitor.message));
  assert.equal(toVisitor.to, visitor.email);
  assert.equal(toVisitor.replyTo, undefined);
});

test("the confirmation carries nothing the visitor typed and never the owner address", async () => {
  const { dependencies, sender } = setup();
  await handleContact(post(visitor), dependencies);
  const { subject, text } = sender.sent[1];

  for (const secret of [visitor.name, "Ada", visitor.message, "spam.example", visitor.email, "owner@example.com"]) {
    assert.ok(!`${subject}\n${text}`.includes(secret), secret);
  }
});

test("other origins and requests without an origin are refused without CORS headers", async () => {
  for (const headers of [{ origin: "https://evil.example" }, { origin: `${origin}.evil.example` }, { origin: "" }]) {
    const { dependencies, sender } = setup();
    const response = await handleContact(post(visitor, headers), dependencies);
    assert.equal(response.status, 403);
    assert.equal(response.headers.get("access-control-allow-origin"), null);
    assert.equal(sender.sent.length, 0);
  }
});

test("a preflight from the site is allowed", async () => {
  const response = await handleContact(post(null, {}, "OPTIONS"), setup().dependencies);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-methods"), "POST");
});

test("wrong method, content type, size, shape and values are refused and send nothing", async () => {
  const cases: [Request, number][] = [
    [post(null, {}, "GET"), 405],
    [post(visitor, { "content-type": "application/x-www-form-urlencoded" }), 415],
    [post(visitor, { "content-type": "application/jsonp" }), 415],
    [post(" ".repeat(maxBodyBytes + 1)), 413],
    [post("{not json"), 400],
    [post("[1,2]"), 400],
    [post("null"), 400],
    [post({ ...visitor, email: "ada@example.com,eve@example.com" }), 422],
    [post({ ...visitor, name: ["Ada"] }), 422],
  ];
  for (const [request, status] of cases) {
    const { dependencies, sender, usage } = setup();
    const response = await handleContact(request, dependencies);
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { ok: false });
    assert.equal(sender.sent.length, 0);
    assert.equal(usage.current(), null);
  }
});

test("a filled honeypot looks successful but sends and records nothing", async () => {
  const { dependencies, sender, usage } = setup();
  const response = await handleContact(post({ ...visitor, [honeypotField]: "bot" }), dependencies);
  assert.equal(response.status, 200);
  assert.equal(sender.sent.length, 0);
  assert.equal(usage.current(), null);
});

test("a client over its limit is refused", async () => {
  const { dependencies, sender } = setup();
  const statuses = [];
  for (let index = 0; index < 6; index += 1) {
    statuses.push((await handleContact(post({ ...visitor, email: `p${index}@example.com` }), dependencies)).status);
  }
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
  assert.equal(sender.sent.length, 6);
});

test("a concurrent write is retried against the newer usage", async () => {
  const usage = memoryUsageStore({ conflicts: 2 });
  const { dependencies, sender } = setup({ usage });
  assert.equal((await handleContact(post(visitor), dependencies)).status, 200);
  assert.equal(sender.sent.length, 2);
});

test("nothing is sent when the usage store is down or stays contended", async () => {
  for (const usage of [memoryUsageStore({ conflicts: 100 }), memoryUsageStore({ broken: true })]) {
    const { dependencies, sender } = setup({ usage });
    assert.equal((await handleContact(post(visitor), dependencies)).status, 503);
    assert.equal(sender.sent.length, 0);
  }
});

test("a missing configuration answers unavailable without touching usage", async () => {
  const { dependencies, usage } = setup({ mail: null });
  assert.equal((await handleContact(post(visitor), dependencies)).status, 503);
  assert.equal(usage.current(), null);
});

test("a failed enquiry is reported as failed and no confirmation is sent", async () => {
  const sender = recordingSender({ failOn: 1 });
  const { dependencies, logged } = setup({}, sender);
  assert.equal((await handleContact(post(visitor), dependencies)).status, 502);
  assert.equal(sender.sent.length, 0);
  assert.deepEqual(logged, ["contact-enquiry-failed email provider answered 500"]);
});

test("a failed confirmation still reports success because the enquiry arrived", async () => {
  const sender = recordingSender({ failOn: 2 });
  const { dependencies } = setup({}, sender);
  assert.equal((await handleContact(post(visitor), dependencies)).status, 200);
  assert.equal(sender.sent.length, 1);
});

test("logs never contain what the visitor typed or any address", async () => {
  const { dependencies, logged } = setup({}, recordingSender({ failOn: 1 }));
  await handleContact(post(visitor), dependencies);
  await handleContact(post(visitor), setup({ usage: memoryUsageStore({ broken: true }), log: (e) => logged.push(e) }).dependencies);
  assert.doesNotMatch(logged.join("\n"), /@|Ada|spam\.example|203\.0\.113/);
});

test("every answer is uncacheable and not content sniffed", async () => {
  const requests = [post(visitor), post(visitor, { origin: "https://evil.example" }), post(null, {}, "OPTIONS"), post(null, {}, "GET")];
  for (const request of requests) {
    const { headers } = await handleContact(request, setup().dependencies);
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(headers.get("cache-control"), "no-store");
  }
});

test("an upload that breaks off gets the same generic answer", async () => {
  const body = new ReadableStream({ pull: (controller) => controller.error(new Error("aborted by ada@example.com")) });
  const request = new Request("https://functions.example/api/contact", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body,
    duplex: "half",
  } as RequestInit);
  const { dependencies, logged } = setup();
  const response = await handleContact(request, dependencies);

  assert.equal(response.status, 500);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(await response.json(), { ok: false });
  assert.deepEqual(logged, ["contact-unexpected-error"]);
});
