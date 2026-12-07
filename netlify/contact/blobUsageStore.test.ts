import assert from "node:assert/strict";
import { test } from "node:test";
import { blobUsageStore, type JsonBlobs } from "./blobUsageStore.ts";
import type { Usage } from "./quota.ts";

const usage: Usage = { day: "2026-01-10", emails: 1, confirmations: 0, recipients: {}, confirmedClients: {}, clients: {} };

function blobs(entry: Awaited<ReturnType<JsonBlobs["getWithMetadata"]>>) {
  const conditions: unknown[] = [];
  const store: JsonBlobs = {
    getWithMetadata: async () => entry,
    setJSON: async (_key, _data, options) => {
      conditions.push(options);
      return { modified: true };
    },
  };
  return { store, conditions };
}

test("the first write only succeeds if nothing was stored and later writes only over the version read", async () => {
  const empty = blobs(null);
  assert.deepEqual(await blobUsageStore(() => empty.store).read(), { usage: null });
  await blobUsageStore(() => empty.store).replace(usage);
  await blobUsageStore(() => empty.store).replace(usage, "v7");
  assert.deepEqual(empty.conditions, [{ onlyIfNew: true }, { onlyIfMatch: "v7" }]);
});

test("stored usage comes back with its version and an entry without one is refused", async () => {
  assert.deepEqual(await blobUsageStore(() => blobs({ data: usage, etag: "v1" }).store).read(), { usage, version: "v1" });
  await assert.rejects(blobUsageStore(() => blobs({ data: usage }).store).read());
  await assert.rejects(blobUsageStore(() => blobs({ data: { day: usage.day }, etag: "v1" }).store).read());
});

test("a store that never answers is given up on", async () => {
  const silent: JsonBlobs = { getWithMetadata: () => new Promise(() => {}), setJSON: () => new Promise(() => {}) };
  await assert.rejects(blobUsageStore(() => silent, 20).read(), { message: "usage store timed out" });
  await assert.rejects(blobUsageStore(() => silent, 20).replace(usage), { message: "usage store timed out" });
});

test("a store that cannot be opened fails the read instead of the whole function", async () => {
  const unavailable = blobUsageStore(() => {
    throw new Error("blobs are not configured");
  });
  await assert.rejects(unavailable.read(), { message: "blobs are not configured" });
});
