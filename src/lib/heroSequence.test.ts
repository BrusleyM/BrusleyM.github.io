import assert from "node:assert/strict";
import test from "node:test";
import {
  approach,
  blendLayers,
  centreGridPosition,
  gridFramePath,
  idleFrameIndex,
  idleFramePath,
  pointerToGridPosition,
} from "./heroSequence.ts";

test("the pointer in the middle of the frame maps to the centre grid frame", () => {
  assert.deepEqual(pointerToGridPosition(0, 0), centreGridPosition);
  assert.deepEqual(centreGridPosition, { yaw: 4, pitch: 2 });
});

test("the pointer at the corners maps to the corner grid frames", () => {
  assert.deepEqual(pointerToGridPosition(-1, -1), { yaw: 0, pitch: 0 });
  assert.deepEqual(pointerToGridPosition(1, 1), { yaw: 8, pitch: 4 });
});

test("a pointer far outside the frame is clamped to the grid edge", () => {
  assert.deepEqual(pointerToGridPosition(5, -7), { yaw: 8, pitch: 0 });
});

test("approaching a target never overshoots and converges over time", () => {
  const afterShortStep = approach(0, 10, 8, 0.016);
  assert.ok(afterShortStep > 0 && afterShortStep < 10);
  assert.ok(Math.abs(approach(0, 10, 8, 5) - 10) < 0.001);
});

test("approaching with no elapsed time keeps the current value", () => {
  assert.equal(approach(3, 10, 8, 0), 3);
});

test("a position exactly on a grid frame yields one fully opaque layer", () => {
  assert.deepEqual(blendLayers({ yaw: 3, pitch: 2 }), [{ yaw: 3, pitch: 2, alpha: 1 }]);
});

test("a position on the last grid frame stays inside the grid", () => {
  assert.deepEqual(blendLayers({ yaw: 8, pitch: 4 }), [{ yaw: 8, pitch: 4, alpha: 1 }]);
});

test("a position halfway between two frames blends them with equal weight", () => {
  const layers = blendLayers({ yaw: 3.5, pitch: 2 });
  assert.equal(layers.length, 2);
  assert.equal(layers[0].alpha, 1);
  assert.ok(Math.abs(layers[1].alpha - 0.5) < 1e-9);
});

test("blended layers reproduce the bilinear weights of the four surrounding frames", () => {
  const position = { yaw: 3.25, pitch: 1.75 };
  const layers = blendLayers(position);
  let remaining = 1;
  const weights = new Map<string, number>();
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    const layer = layers[index];
    weights.set(`${layer.pitch}_${layer.yaw}`, remaining * layer.alpha);
    remaining *= 1 - layer.alpha;
  }
  assert.ok(Math.abs((weights.get("2_3") ?? 0) - 0.75 * 0.75) < 1e-9);
  assert.ok(Math.abs((weights.get("1_4") ?? 0) - 0.25 * 0.25) < 1e-9);
});

test("the idle loop wraps around after the last idle frame", () => {
  assert.equal(idleFrameIndex(0), 0);
  assert.equal(idleFrameIndex(5.9), 59);
  assert.equal(idleFrameIndex(6), 0);
});

test("frame paths follow the file contract", () => {
  assert.equal(gridFramePath(2, 4), "/hero/grid/g_2_4.webp");
  assert.equal(idleFramePath(7), "/hero/idle/i_007.webp");
});
