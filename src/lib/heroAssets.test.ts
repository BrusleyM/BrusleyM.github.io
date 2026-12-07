import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseHeroManifest } from "./heroManifest.ts";
import { gridFramePaths, idleFramePaths } from "./heroSequence.ts";

const publicDirectory = fileURLToPath(new URL("../../public", import.meta.url));

test("the committed hero manifest follows the file contract", () => {
  const manifest = JSON.parse(readFileSync(`${publicDirectory}/hero/manifest.json`, "utf8"));
  assert.notEqual(parseHeroManifest(manifest), null);
});

test("every frame the committed hero manifest names exists on disk", () => {
  const config = parseHeroManifest(JSON.parse(readFileSync(`${publicDirectory}/hero/manifest.json`, "utf8")));
  assert.notEqual(config, null);
  if (!config) return;
  const missing = [...gridFramePaths(config), ...idleFramePaths(config), "/hero/poster.webp"].filter(
    (path) => !existsSync(`${publicDirectory}${path}`),
  );
  assert.deepEqual(missing, []);
});
