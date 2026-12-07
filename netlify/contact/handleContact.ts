import { findContactErrors, honeypotField, normaliseSubmission, type ContactSubmission } from "../../src/lib/contactSubmission.ts";
import { confirmationFor, enquiryForOwner, type EmailSender, type Mailbox } from "./emails.ts";
import { clientNetwork, mailboxOf } from "./identity.ts";
import { reserveQuota, type Requester } from "./quota.ts";
import type { UsageStore } from "./usageStore.ts";

export const maxBodyBytes = 32 * 1024;
const reservationAttempts = 3;

export type ContactDependencies = {
  allowedOrigin: string;
  clientIp: string;
  mail: (Mailbox & { sender: EmailSender }) | null;
  usage: UsageStore;
  fingerprint: (value: string) => string;
  now: () => number;
  log: (event: string) => void;
};

async function readBodyWithin(request: Request, limit: number) {
  if (!request.body) return "";
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  const reader = request.body.getReader();
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    size += chunk.value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(chunk.value, { stream: true });
  }
  return text + decoder.decode();
}

function parseFields(body: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(body);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function reserve(usage: UsageStore, requester: Requester, now: () => number) {
  for (let attempt = 0; attempt < reservationAttempts; attempt += 1) {
    const stored = await usage.read();
    const reservation = reserveQuota(stored.usage, requester, now());
    if (!reservation.allowed || (await usage.replace(reservation.usage, stored.version))) return reservation;
  }
  throw new Error("usage store is contended");
}

async function deliver(submission: ContactSubmission, dependencies: ContactDependencies): Promise<number> {
  const { mail, usage, fingerprint, clientIp, now, log } = dependencies;
  if (!mail) {
    log("contact-not-configured");
    return 503;
  }

  let reservation;
  try {
    reservation = await reserve(
      usage,
      { client: fingerprint(clientNetwork(clientIp)), recipient: fingerprint(mailboxOf(submission.email)) },
      now,
    );
  } catch {
    log("contact-usage-store-failed");
    return 503;
  }
  if (!reservation.allowed) {
    log("contact-quota-reached");
    return 429;
  }

  try {
    await mail.sender.send(enquiryForOwner(mail, submission));
  } catch (error) {
    log(`contact-enquiry-failed ${error instanceof Error ? error.message : ""}`);
    return 502;
  }

  if (reservation.sendConfirmation) {
    try {
      await mail.sender.send(confirmationFor(mail, submission.email));
    } catch (error) {
      log(`contact-confirmation-failed ${error instanceof Error ? error.message : ""}`);
    }
  }
  return 200;
}

async function statusFor(request: Request, dependencies: ContactDependencies): Promise<number> {
  if (request.method !== "POST") return 405;
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return 415;

  const body = await readBodyWithin(request, maxBodyBytes);
  if (body === null) return 413;
  const fields = parseFields(body);
  if (!fields) return 400;
  if (fields[honeypotField]) return 200;

  const submission = normaliseSubmission({ name: fields.name, email: fields.email, message: fields.message });
  if (Object.keys(findContactErrors(submission)).length) return 422;
  return deliver(submission, dependencies);
}

export async function handleContact(request: Request, dependencies: ContactDependencies): Promise<Response> {
  const headers: Record<string, string> = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", Vary: "Origin" };
  if (request.headers.get("origin") !== dependencies.allowedOrigin) {
    return Response.json({ ok: false }, { status: 403, headers });
  }
  headers["Access-Control-Allow-Origin"] = dependencies.allowedOrigin;

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        ...headers,
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "600",
      },
    });
  }

  const status = await statusFor(request, dependencies).catch(() => {
    dependencies.log("contact-unexpected-error");
    return 500;
  });
  return Response.json({ ok: status === 200 }, { status, headers });
}
