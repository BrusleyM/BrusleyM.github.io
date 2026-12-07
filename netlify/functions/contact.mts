import { getStore } from "@netlify/blobs";
import { site } from "../../src/data/site.ts";
import { blobUsageStore } from "../contact/blobUsageStore.ts";
import { handleContact } from "../contact/handleContact.ts";
import { fingerprintWith } from "../contact/identity.ts";
import { resendEmailSender } from "../contact/resendEmailSender.ts";

function mailFromEnvironment() {
  const { RESEND_API_KEY: apiKey, CONTACT_TO: to, CONTACT_FROM: from } = process.env;
  return apiKey && to && from ? { to, from, sender: resendEmailSender(apiKey) } : null;
}

export default async function contact(request: Request, context: { ip: string }) {
  return handleContact(request, {
    allowedOrigin: site.url,
    clientIp: context.ip,
    mail: mailFromEnvironment(),
    usage: blobUsageStore(() => getStore({ name: "contact-limits", consistency: "strong" })),
    fingerprint: fingerprintWith(process.env.RESEND_API_KEY ?? ""),
    now: Date.now,
    log: (event) => console.warn(event),
  });
}

export const config = {
  path: "/api/contact",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
