"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import {
  ContactErrors,
  ContactField,
  contactLimits,
  findContactErrors,
  honeypotField,
  normaliseSubmission,
} from "@/lib/contactSubmission";
import { contactStatusViews, ContactStatus } from "@/lib/contactStatus";
import { Arrow, Tick } from "./Icons";

const sendTimeoutMs = 30000;

const statusIcons = {
  arrow: <Arrow />,
  spinner: <span className="spinner" aria-hidden="true" />,
  tick: <Tick />,
};

const idsFor = (name: ContactField) => ({ label: `contact-${name}-label`, error: `contact-${name}-error` });

export function ContactForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<ContactStatus>("idle");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) form.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
  }, [errors]);

  if (!site.formEndpoint) return null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending" || status === "sent") return;
    const data = new FormData(event.currentTarget);
    const submission = normaliseSubmission({ name: data.get("name"), email: data.get("email"), message: data.get("message") });
    const found = findContactErrors(submission);
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus("sending");
    try {
      const response = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...submission, [honeypotField]: data.get(honeypotField) }),
        signal: AbortSignal.timeout(sendTimeoutMs),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("unconfirmed");
    }
  };

  const sent = status === "sent";
  const view = contactStatusViews[status];
  const fieldProps = (name: ContactField) => ({
    name,
    required: true,
    "aria-labelledby": idsFor(name).label,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? idsFor(name).error : undefined,
    maxLength: contactLimits[name].max,
  });
  return (
    <form ref={form} className="contact-form" onSubmit={submit} noValidate>
      <label className={errors.name ? "has-error" : ""}>
        <span id={idsFor("name").label}>Name</span>
        <input {...fieldProps("name")} autoComplete="name" placeholder="Your name" />
        {errors.name && <small id={idsFor("name").error}>{errors.name}</small>}
      </label>
      <label className={errors.email ? "has-error" : ""}>
        <span id={idsFor("email").label}>Email</span>
        <input {...fieldProps("email")} type="email" autoComplete="email" placeholder="you@company.com" />
        {errors.email && <small id={idsFor("email").error}>{errors.email}</small>}
      </label>
      <label className={errors.message ? "has-error" : ""}>
        <span id={idsFor("message").label}>Project / Message</span>
        <textarea {...fieldProps("message")} rows={5} placeholder="Tell me what you're building..." />
        {errors.message && <small id={idsFor("message").error}>{errors.message}</small>}
      </label>
      <div className="form-honeypot" aria-hidden="true">
        <input name={honeypotField} tabIndex={-1} autoComplete="off" />
      </div>
      <p className="form-privacy">
        Your name, email address and message are emailed to me so that I can reply, and you may get a confirmation
        email. Netlify and Resend process them, and Resend keeps copies for a limited time. To stop abuse, scrambled
        copies of your network address and email address may be kept for at least a day.
      </p>
      <button className="button primary submit" type="submit" aria-disabled={sent || status === "sending"}>
        {view.label}
        {statusIcons[view.icon]}
      </button>
      <p className={view.isError ? "form-note error" : "form-note"} role="status">
        {view.note}
      </p>
    </form>
  );
}
