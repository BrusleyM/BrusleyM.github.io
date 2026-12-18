export type ContactStatus = "idle" | "sending" | "sent" | "failed" | "unconfirmed";

type ContactStatusView = { label: string; icon: "arrow" | "spinner" | "tick"; note: string; isError: boolean };

const ready = { label: "Send enquiry", icon: "arrow" } as const;

export const contactStatusViews: Record<ContactStatus, ContactStatusView> = {
  idle: { ...ready, note: "", isError: false },
  sending: { label: "Sending…", icon: "spinner", note: "Sending your message…", isError: false },
  sent: { label: "Message sent — thank you", icon: "tick", note: "I’ll get back to you as soon as possible.", isError: false },
  failed: { ...ready, note: "Your message was not sent. Your text is still here, so please try again later.", isError: true },
  unconfirmed: { ...ready, note: "I could not confirm that your message was sent. Your text is still here.", isError: true },
};
