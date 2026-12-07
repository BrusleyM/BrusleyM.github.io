import assert from "node:assert/strict";
import { test } from "node:test";
import { resendEmailSender } from "./resendEmailSender.ts";

const email = { from: "contact@mail.example", to: "ada@example.com", replyTo: "eve@example.com", subject: "Hi", text: "Body" };

test("an email is posted to Resend with the key and a time limit", async () => {
  const calls: [string, RequestInit][] = [];
  await resendEmailSender("test-key", (async (url: string, init: RequestInit) => {
    calls.push([url, init]);
    return new Response("{}", { status: 200 });
  }) as typeof fetch).send(email);

  const [[url, init]] = calls;
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(new Headers(init.headers).get("authorization"), "Bearer test-key");
  assert.deepEqual(JSON.parse(String(init.body)), {
    from: email.from,
    to: [email.to],
    reply_to: email.replyTo,
    subject: "Hi",
    text: "Body",
  });
  assert.ok(init.signal instanceof AbortSignal);
});

test("provider refusals and network failures are reported without addresses or the provider text", async () => {
  const refusing = (async () => new Response("ada@example.com is blocked", { status: 422 })) as typeof fetch;
  await assert.rejects(resendEmailSender("test-key", refusing).send(email), { message: "email provider answered 422" });

  const offline = (async () => {
    throw new Error("connect failed for ada@example.com");
  }) as typeof fetch;
  await assert.rejects(resendEmailSender("test-key", offline).send(email), { message: "email provider unreachable" });
});
