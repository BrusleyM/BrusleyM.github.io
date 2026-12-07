import type { ContactSubmission } from "../../src/lib/contactSubmission.ts";
import { site } from "../../src/data/site.ts";

export type OutgoingEmail = { from: string; to: string; replyTo?: string; subject: string; text: string };

export type EmailSender = { send(email: OutgoingEmail): Promise<void> };

export type Mailbox = { from: string; to: string };

export function enquiryForOwner({ from, to }: Mailbox, { name, email, message }: ContactSubmission): OutgoingEmail {
  return {
    from,
    to,
    replyTo: email,
    subject: "New portfolio enquiry",
    text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`,
  };
}

export function confirmationFor({ from }: Mailbox, visitorEmail: string): OutgoingEmail {
  return {
    from,
    to: visitorEmail,
    subject: "Your message was received",
    text: [
      `Thank you for getting in touch through ${site.url}.`,
      "Your message was received and I will reply as soon as I can.",
      "",
      "If you did not send a message, you can ignore this email.",
      "This address does not receive replies.",
      "",
      site.name,
    ].join("\n"),
  };
}
