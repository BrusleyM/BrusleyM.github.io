import assert from "node:assert/strict";
import test from "node:test";
import { parseExplosionManifest, parseHeroManifest } from "./heroManifest.ts";
import { testConfig } from "./testConfig.ts";

test("a manifest that follows the file contract is accepted unchanged", () => {
  assert.deepEqual(parseHeroManifest({ ...testConfig }), testConfig);
});

test("a missing or non-object manifest is rejected", () => {
  assert.equal(parseHeroManifest(null), null);
  assert.equal(parseHeroManifest("manifest"), null);
  assert.equal(parseHeroManifest(undefined), null);
});

test("a manifest with non-square frames is rejected", () => {
  assert.equal(parseHeroManifest({ ...testConfig, height: 800 }), null);
});

test("a manifest missing a field is rejected", () => {
  assert.equal(parseHeroManifest({ ...testConfig, idleFrames: undefined }), null);
});

test("a manifest with a non-integer or non-positive count is rejected", () => {
  assert.equal(parseHeroManifest({ ...testConfig, gridYaw: 9.5 }), null);
  assert.equal(parseHeroManifest({ ...testConfig, gridPitch: 0 }), null);
  assert.equal(parseHeroManifest({ ...testConfig, idleFrames: -1 }), null);
  assert.equal(parseHeroManifest({ ...testConfig, width: "1200" }), null);
});

test("a manifest with an invalid angle range is rejected", () => {
  assert.equal(parseHeroManifest({ ...testConfig, yawRangeDeg: 0 }), null);
  assert.equal(parseHeroManifest({ ...testConfig, pitchRangeDeg: Number.NaN }), null);
});

test("a manifest that would load an unreasonable number of frames is rejected", () => {
  assert.equal(parseHeroManifest({ ...testConfig, idleFrames: 500 }), null);
});

test("a yaw-only manifest with a single pitch row is accepted", () => {
  assert.deepEqual(parseHeroManifest({ ...testConfig, gridPitch: 1 }), { ...testConfig, gridPitch: 1 });
});

const explosion = { width: 860, height: 516, frames: 48, idleFrame: 4 };

test("an explosion manifest within the decoded byte budget is accepted unchanged", () => {
  assert.deepEqual(parseExplosionManifest(explosion, testConfig), explosion);
});

test("an explosion manifest that is malformed, over budget or off the idle loop is rejected", () => {
  assert.equal(parseExplosionManifest(null, testConfig), null);
  assert.equal(parseExplosionManifest({ ...explosion, frames: 0 }, testConfig), null);
  assert.equal(parseExplosionManifest({ ...explosion, frames: 200 }, testConfig), null);
  assert.equal(parseExplosionManifest({ ...explosion, idleFrame: testConfig.idleFrames }, testConfig), null);
  assert.equal(parseExplosionManifest({ ...explosion, idleFrame: -1 }, testConfig), null);
});
