import assert from "node:assert/strict";
import test from "node:test";
import {
  blendLayers,
  type FrameLayer,
  centreGridPosition,
  gridFramePath,
  gridFramePaths,
  idleFrameIndex,
  idleFramePath,
  idleFramePaths,
  pointerToGridPosition,
  planRender,
  renderSizeFor,
} from "./heroSequence.ts";
import { testConfig } from "./testConfig.ts";

function layerWeights(layers: FrameLayer[]) {
  const weights = new Map<string, number>();
  let remaining = 1;
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    const layer = layers[index];
    weights.set(`${layer.pitch}_${layer.yaw}`, remaining * layer.alpha);
    remaining *= 1 - layer.alpha;
  }
  return weights;
}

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

test("the render size follows the display size and pixel ratio but never exceeds the source or the byte budget", () => {
  assert.equal(renderSizeFor(testConfig, 500, 1, true), 500);
  assert.equal(renderSizeFor(testConfig, 500, 2, true), 597);
  assert.equal(renderSizeFor(testConfig, 2000, 1, false), 790);
});

test("the render size follows a pixel ratio of up to three", () => {
  const wide = { ...testConfig, width: 2000, height: 2000, gridYaw: 1, gridPitch: 1, idleFrames: 4 };
  assert.equal(renderSizeFor(wide, 300, 3, true), 900);
  assert.equal(renderSizeFor(wide, 300, 4, true), 900);
});

test("an unmeasurable display falls back to the largest size the budget allows", () => {
  assert.equal(renderSizeFor(testConfig, 0, 1, false), 790);
  assert.equal(renderSizeFor(testConfig, Number.NaN, Number.NaN, false), 790);
});

test("a large manifest shrinks the render size to stay within the decoded byte budget", () => {
  const large = { ...testConfig, width: 4000, height: 4000, idleFrames: 100, gridYaw: 15, gridPitch: 15 };
  const size = renderSizeFor(large, 3000, 1.5, true);
  assert.ok(size < 4000);
  assert.ok(size * size * 4 * (100 + 225) <= 150_000_000);
});

test("the grid frames only count toward the budget on hover-capable devices", () => {
  const large = { ...testConfig, width: 4000, height: 4000, idleFrames: 100, gridYaw: 15, gridPitch: 15 };
  assert.ok(renderSizeFor(large, 3000, 1.5, false) > renderSizeFor(large, 3000, 1.5, true));
});

test("a hover-capable device with a normal manifest plans the grid at a budgeted size", () => {
  assert.deepEqual(planRender(testConfig, 500, 1, true), { size: 500, includeGrid: true });
  assert.equal(planRender(testConfig, 500, 2, true)?.size, 597);
});

test("a device without hover never plans the grid", () => {
  assert.equal(planRender(testConfig, 500, 1, false)?.includeGrid, false);
});

test("a hover-capable device falls back to idle only when the grid would shrink frames below the minimum", () => {
  const heavyGrid = { ...testConfig, gridYaw: 20, gridPitch: 17 };
  assert.equal(planRender(heavyGrid, 500, 1, true)?.includeGrid, false);
});

test("a manifest too heavy even for idle frames plans nothing so the poster stays", () => {
  const absurd = { ...testConfig, idleFrames: 1_000_000_000 };
  assert.equal(planRender(absurd, 500, 1, true), null);
  assert.equal(planRender(absurd, 500, 1, false), null);
});

const yawOnlyConfig = { ...testConfig, gridPitch: 1 };

test("a yaw-only grid has its centre on pitch zero", () => {
  assert.deepEqual(centreGridPosition(yawOnlyConfig), { yaw: 4, pitch: 0 });
});

test("vertical pointer movement is ignored on a yaw-only grid", () => {
  assert.equal(pointerToGridPosition(yawOnlyConfig, 0.5, -1).pitch, 0);
  assert.equal(pointerToGridPosition(yawOnlyConfig, 0.5, 1).pitch, 0);
  assert.equal(pointerToGridPosition(yawOnlyConfig, 0.5, 1).yaw, pointerToGridPosition(yawOnlyConfig, 0.5, -1).yaw);
});

test("a yaw-only grid blends only frames from its single pitch row", () => {
  const layers = blendLayers(yawOnlyConfig, { yaw: 3.5, pitch: 0 });
  assert.equal(layers.length, 2);
  assert.ok(layers.every((layer) => layer.pitch === 0));
});

test("a yaw-only grid lists one path per yaw column", () => {
  const paths = gridFramePaths(yawOnlyConfig);
  assert.equal(paths.length, 9);
  assert.equal(paths[0], "/hero/grid/g_0_0.webp");
  assert.equal(paths[8], "/hero/grid/g_0_8.webp");
});

test("a yaw-only grid leaves room in the budget for larger frames than a full grid", () => {
  const yawOnly = planRender(yawOnlyConfig, 2000, 1.5, true);
  const full = planRender(testConfig, 2000, 1.5, true);
  assert.deepEqual(yawOnly, { size: 737, includeGrid: true });
  assert.deepEqual(full, { size: 597, includeGrid: true });
});
