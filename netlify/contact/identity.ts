import { createHmac } from "node:crypto";

export function clientNetwork(ip: string) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const groups = (part: string | undefined) => (part ? part.split(":") : []);
  const zeros = tail === undefined ? [] : Array(Math.max(0, 8 - groups(head).length - groups(tail).length)).fill("0");
  return [...groups(head), ...zeros, ...groups(tail)]
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(":");
}

export function mailboxOf(email: string) {
  const [local, domain] = email.toLowerCase().replace(/\+[^@]*@/, "@").split("@");
  if (domain !== "gmail.com" && domain !== "googlemail.com") return `${local}@${domain}`;
  return `${local.replaceAll(".", "")}@gmail.com`;
}

export const fingerprintWith = (secret: string) => (value: string) =>
  createHmac("sha256", secret).update(value).digest("hex");
