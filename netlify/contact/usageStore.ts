import type { Usage } from "./quota.ts";

export type StoredUsage = { usage: Usage | null; version?: string };

export type UsageStore = {
  read(): Promise<StoredUsage>;
  replace(usage: Usage, version?: string): Promise<boolean>;
};
