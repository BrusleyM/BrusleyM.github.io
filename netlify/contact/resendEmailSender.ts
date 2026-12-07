import type { EmailSender } from "./emails.ts";

const resendEmailsUrl = "https://api.resend.com/emails";
const sendTimeoutMs = 8000;

export function resendEmailSender(apiKey: string, fetchImpl: typeof fetch = fetch): EmailSender {
  return {
    async send({ from, to, replyTo, subject, text }) {
      const response = await fetchImpl(resendEmailsUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text }),
        redirect: "error",
        signal: AbortSignal.timeout(sendTimeoutMs),
      }).catch(() => {
        throw new Error("email provider unreachable");
      });
      if (!response.ok) throw new Error(`email provider answered ${response.status}`);
    },
  };
}
