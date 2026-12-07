export type ContactField = "name" | "email" | "message";

export type ContactSubmission = Record<ContactField, string>;

export type ContactErrors = Partial<Record<ContactField, string>>;

export const honeypotField = "leave_blank";

export const contactLimits = {
  name: { max: 100 },
  email: { max: 254, localMax: 64 },
  message: { min: 10, max: 4000 },
};

const localPart = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const domain = /^([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
const anyControlCharacter = /[\p{Cc}\u2028\u2029]/u;
const controlCharacterOtherThanLineBreakOrTab = /(?![\n\t])\p{Cc}/u;

function isEmailAddress(value: string) {
  const at = value.lastIndexOf("@");
  const local = value.slice(0, at);
  return (
    at > 0 &&
    value.length <= contactLimits.email.max &&
    local.length <= contactLimits.email.localMax &&
    localPart.test(local) &&
    domain.test(value.slice(at + 1))
  );
}

export function normaliseSubmission(raw: Record<ContactField, unknown>): ContactSubmission {
  const text = (value: unknown) => (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "");
  return { name: text(raw.name), email: text(raw.email), message: text(raw.message) };
}

export function findContactErrors({ name, email, message }: ContactSubmission): ContactErrors {
  const errors: ContactErrors = {};
  if (!name) errors.name = "Please enter your name";
  else if (name.length > contactLimits.name.max || anyControlCharacter.test(name)) errors.name = "Use a shorter, single-line name";
  if (!isEmailAddress(email)) errors.email = "Enter a valid email address";
  if (message.length < contactLimits.message.min) errors.message = "Tell me a little more";
  else if (message.length > contactLimits.message.max) errors.message = "Please shorten your message";
  else if (controlCharacterOtherThanLineBreakOrTab.test(message)) errors.message = "Remove unusual characters";
  return errors;
}
