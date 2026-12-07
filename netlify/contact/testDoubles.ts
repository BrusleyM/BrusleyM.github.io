import type { EmailSender, OutgoingEmail } from "./emails.ts";
import type { Usage } from "./quota.ts";
import type { UsageStore } from "./usageStore.ts";

export function recordingSender({ failOn = 0 } = {}): EmailSender & { sent: OutgoingEmail[] } {
  const sent: OutgoingEmail[] = [];
  let calls = 0;
  return {
    sent,
    async send(email) {
      calls += 1;
      if (calls === failOn) throw new Error("email provider answered 500");
      sent.push(email);
    },
  };
}

export function memoryUsageStore({ conflicts = 0, broken = false } = {}): UsageStore & { current(): Usage | null } {
  let usage: Usage | null = null;
  let version = 0;
  return {
    current: () => usage,
    async read() {
      if (broken) throw new Error("store unavailable for ada@example.com");
      return { usage, version: usage ? String(version) : undefined };
    },
    async replace(next, expected) {
      if (conflicts > 0) {
        conflicts -= 1;
        return false;
      }
      if (expected !== (usage ? String(version) : undefined)) return false;
      usage = next;
      version += 1;
      return true;
    },
  };
}
