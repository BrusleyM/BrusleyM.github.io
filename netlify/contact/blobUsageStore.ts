import { isUsage } from "./quota.ts";
import type { UsageStore } from "./usageStore.ts";

const usageKey = "usage";
const storeTimeoutMs = 2000;

export type JsonBlobs = {
  getWithMetadata(key: string, options: { type: "json" }): Promise<{ data: unknown; etag?: string } | null>;
  setJSON(key: string, data: unknown, options: { onlyIfMatch: string } | { onlyIfNew: true }): Promise<{ modified: boolean }>;
};

function within<T>(milliseconds: number, work: Promise<T>) {
  let timer: ReturnType<typeof setTimeout>;
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("usage store timed out")), milliseconds);
  });
  return Promise.race([work, expired]).finally(() => clearTimeout(timer));
}

export function blobUsageStore(openBlobs: () => JsonBlobs, timeoutMs = storeTimeoutMs): UsageStore {
  return {
    async read() {
      const entry = await within(timeoutMs, openBlobs().getWithMetadata(usageKey, { type: "json" }));
      if (!entry) return { usage: null };
      if (!entry.etag) throw new Error("usage store returned no version");
      if (!isUsage(entry.data)) throw new Error("usage store holds damaged usage");
      return { usage: entry.data, version: entry.etag };
    },
    async replace(usage, version) {
      const condition = version ? { onlyIfMatch: version } : ({ onlyIfNew: true } as const);
      const { modified } = await within(timeoutMs, openBlobs().setJSON(usageKey, usage, condition));
      return modified;
    },
  };
}
