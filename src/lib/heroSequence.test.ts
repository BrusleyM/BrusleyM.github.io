import assert from "node:assert/strict";
import test from "node:test";
import {
  blendLayers,
  centreGridPosition,
  gridFramePath,
  gridFramePaths,
  idleFrameIndex,
  idleFramePath,
  idleFramePaths,
  layerWeights,
  pointerToGridPosition,
  renderSizeFor,
} from "./heroSequence.ts";
import { testConfig } from "./testConfig.ts";

test("the pointer in the middle of the frame maps to the centre grid frame", () => {
  assert.deepEqual(centreGridPosition(testConfig), { yaw: 4, pitch: 2 });
  assert.deepEqual(pointerToGridPosition(testConfig, 0, 0), centreGridPosition(testConfig));
});

test("the pointer at the corners maps to the corner grid frames", () => {
  assert.deepEqual(pointerToGridPosition(testConfig, -1, -1), { yaw: 0, pitch: 0 });
  assert.deepEqual(pointerToGridPosition(testConfig, 1, 1), { yaw: 8, pitch: 4 });
});

test("a pointer far outside the frame is clamped to the grid edge", () => {
  assert.deepEqual(pointerToGridPosition(testConfig, 5, -7), { yaw: 8, pitch: 0 });
});

test("a non-finite pointer coordinate maps to the centre instead of poisoning the position", () => {
  assert.deepEqual(pointerToGridPosition(testConfig, Number.NaN, Number.POSITIVE_INFINITY).yaw, 4);
  assert.equal(pointerToGridPosition(testConfig, Number.NaN, Number.NaN).pitch, 2);
});

test("the grid size comes from the config instead of fixed numbers", () => {
  const small = { ...testConfig, gridYaw: 3, gridPitch: 3 };
  assert.deepEqual(pointerToGridPosition(small, 1, 1), { yaw: 2, pitch: 2 });
  assert.equal(gridFramePaths(small).length, 9);
});

test("a position exactly on a grid frame yields one fully opaque layer", () => {
  assert.deepEqual(blendLayers(testConfig, { yaw: 3, pitch: 2 }), [{ yaw: 3, pitch: 2, alpha: 1 }]);
});

test("a position on the last grid frame stays inside the grid", () => {
  assert.deepEqual(blendLayers(testConfig, { yaw: 8, pitch: 4 }), [{ yaw: 8, pitch: 4, alpha: 1 }]);
});

test("a position halfway between two frames blends them with equal weight", () => {
  const layers = blendLayers(testConfig, { yaw: 3.5, pitch: 2 });
  assert.equal(layers.length, 2);
  assert.equal(layers[0].alpha, 1);
  assert.ok(Math.abs(layers[1].alpha - 0.5) < 1e-9);
});

test("blended layers reproduce the bilinear weights of the four surrounding frames", () => {
  const weights = layerWeights(blendLayers(testConfig, { yaw: 3.25, pitch: 1.75 }));
  assert.ok(Math.abs((weights.get("2_3") ?? 0) - 0.75 * 0.75) < 1e-9);
  assert.ok(Math.abs((weights.get("1_4") ?? 0) - 0.25 * 0.25) < 1e-9);
  const total = [...weights.values()].reduce((sum, weight) => sum + weight, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("a non-finite grid position still yields a valid single layer", () => {
  const layers = blendLayers(testConfig, { yaw: Number.NaN, pitch: Number.NaN });
  assert.equal(layers.length, 1);
  assert.equal(layers[0].alpha, 1);
});

test("the idle loop wraps around after the last idle frame", () => {
  assert.equal(idleFrameIndex(testConfig, 0, 10), 0);
  assert.equal(idleFrameIndex(testConfig, 5.9, 10), 59);
  assert.equal(idleFrameIndex(testConfig, 6, 10), 0);
});

test("frame paths follow the file contract", () => {
  assert.equal(gridFramePath(2, 4), "/hero/grid/g_2_4.webp");
  assert.equal(idleFramePath(7), "/hero/idle/i_007.webp");
  assert.equal(idleFramePaths(testConfig).length, 60);
  assert.equal(gridFramePaths(testConfig).length, 45);
});

test("the render size follows the display size and pixel ratio but never exceeds the source", () => {
  assert.equal(renderSizeFor(testConfig, 500, 1), 500);
  assert.equal(renderSizeFor(testConfig, 500, 2), 750);
  assert.equal(renderSizeFor(testConfig, 2000, 1), 1200);
});

test("an unmeasurable display falls back to the source size", () => {
  assert.equal(renderSizeFor(testConfig, 0, 1), 1200);
  assert.equal(renderSizeFor(testConfig, Number.NaN, Number.NaN), 1200);
});
