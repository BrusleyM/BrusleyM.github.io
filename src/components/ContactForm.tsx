"use client";

import { FormEvent, useState } from "react";
import { site } from "@/data/site";
import { Arrow } from "./Icons";

type Fields = "name" | "email" | "message";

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

  if (!site.formEndpoint && !site.email) return null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <label className={errors.name ? "has-error" : ""}>
        <span>Name</span>
        <input name="name" placeholder="Your name" aria-invalid={!!errors.name} />
        {errors.name && <small>{errors.name}</small>}
      </label>
      <label className={errors.email ? "has-error" : ""}>
        <span>Email</span>
        <input name="email" type="email" placeholder="you@company.com" aria-invalid={!!errors.email} />
        {errors.email && <small>{errors.email}</small>}
      </label>
      <label className={errors.message ? "has-error" : ""}>
        <span>Project / Message</span>
        <textarea name="message" rows={5} placeholder="Tell me what you're building..." aria-invalid={!!errors.message} />
        {errors.message && <small>{errors.message}</small>}
      </label>
      <button className="button primary submit" type="submit" disabled={sent || status === "sending"}>
        {sent ? "Message ready — thank you" : status === "sending" ? "Sending…" : "Send enquiry"} {!sent && <Arrow />}
      </button>
      <p className="form-note">
        {sent
          ? "I’ll get back to you as soon as possible."
          : status === "failed"
            ? "Something went wrong. Please try again."
            : "Your details are only used to reply to this enquiry."}
      </p>
    </form>
  );
}
