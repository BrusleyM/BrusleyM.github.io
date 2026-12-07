"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { Arrow } from "./Icons";

type Fields = "name" | "email" | "message";

const idsFor = (name: Fields) => ({ label: `contact-${name}-label`, error: `contact-${name}-error` });

function validate(data: FormData) {
  const errors: Partial<Record<Fields, string>> = {};
  if (!String(data.get("name") || "").trim()) errors.name = "Please enter your name";
  if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") || ""))) errors.email = "Enter a valid email address";
  if (String(data.get("message") || "").trim().length < 10) errors.message = "Tell me a little more";
  return errors;
}

export function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) form.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
  }, [errors]);

  if (!site.formEndpoint && !site.email) return null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending" || status === "sent") return;
    const data = new FormData(event.currentTarget);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) return;

    if (!site.formEndpoint) {
      const subject = encodeURIComponent(`Enquiry from ${data.get("name")}`);
      const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  const sent = status === "sent";
  const note = {
    idle: "Your details are only used to reply to this enquiry.",
    sending: "Sending your enquiry…",
    sent: "I’ll get back to you as soon as possible.",
    failed: "Something went wrong. Please try again.",
  }[status];
  const fieldProps = (name: Fields) => ({
    name,
    required: true,
    "aria-labelledby": idsFor(name).label,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? idsFor(name).error : undefined,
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
      <button className="button primary submit" type="submit" aria-disabled={sent || status === "sending"}>
        {sent ? "Message ready — thank you" : status === "sending" ? "Sending…" : "Send enquiry"} {!sent && <Arrow />}
      </button>
      <p className="form-note" role="status">
        {note}
      </p>
    </form>
  );
}
