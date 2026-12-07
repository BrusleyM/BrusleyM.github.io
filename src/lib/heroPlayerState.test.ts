import assert from "node:assert/strict";
import test from "node:test";
import {
  advancePlayerState,
  approach,
  approachGridPosition,
  describeFrame,
  initialPlayerState,
  isEasing,
  needsRedraw,
} from "./heroPlayerState.ts";
import { pointerToGridPosition } from "./heroSequence.ts";
import { testConfig } from "./testConfig.ts";

test("approaching a target never overshoots and converges over time", () => {
  const afterShortStep = approach(0, 10, 8, 0.016);
  assert.ok(afterShortStep > 0 && afterShortStep < 10);
  assert.equal(approach(0, 10, 8, 5), 10);
});

test("approaching with no elapsed time keeps the current value", () => {
  assert.equal(approach(3, 10, 8, 0), 3);
});

test("two half steps land on the same value as one full step", () => {
  const oneStep = approach(0, 10, 8, 0.2);
  const twoSteps = approach(approach(0, 10, 8, 0.1), 10, 8, 0.1);
  assert.ok(Math.abs(oneStep - twoSteps) < 1e-9);
});

test("approaching a grid position moves both axes toward the target", () => {
  const next = approachGridPosition({ yaw: 4, pitch: 2 }, { yaw: 8, pitch: 0 }, 0.05);
  assert.ok(next.yaw > 4 && next.yaw < 8);
  assert.ok(next.pitch < 2 && next.pitch > 0);
});

test("the player starts settled on the centre frame with no grid mix", () => {
  const state = initialPlayerState(testConfig);
  assert.equal(state.mix, 0);
  assert.equal(isEasing(state), false);
  assert.deepEqual(state.position, { yaw: 4, pitch: 2 });
});

test("a pointer target starts easing and eventually settles exactly", () => {
  let state = { ...initialPlayerState(testConfig), target: { yaw: 8, pitch: 4 }, mixTarget: 1 };
  assert.equal(isEasing(state), true);
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  assert.equal(isEasing(state), false);
  assert.equal(state.mix, 1);
  assert.deepEqual(state.position, { yaw: 8, pitch: 4 });
});

test("releasing the pointer fades the mix back to zero and settles", () => {
  let state = { ...initialPlayerState(testConfig), mix: 1, mixTarget: 0 };
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  assert.equal(state.mix, 0);
  assert.equal(isEasing(state), false);
});

test("a very long gap is clamped so the idle clock does not jump", () => {
  const state = advancePlayerState(initialPlayerState(testConfig), 60);
  assert.ok(state.idleSeconds <= 0.25);
});

test("a negative elapsed time is ignored", () => {
  const state = advancePlayerState(initialPlayerState(testConfig), -5);
  assert.equal(state.idleSeconds, 0);
});

test("the first frame always needs drawing", () => {
  assert.equal(needsRedraw(null, describeFrame(testConfig, initialPlayerState(testConfig))), true);
});

test("an unchanged settled frame does not need redrawing", () => {
  const frame = describeFrame(testConfig, initialPlayerState(testConfig));
  assert.equal(needsRedraw(frame, { ...frame }), false);
});

test("a new idle frame needs drawing", () => {
  const state = initialPlayerState(testConfig);
  const before = describeFrame(testConfig, state);
  const after = describeFrame(testConfig, { ...state, idleSeconds: 0.1 });
  assert.equal(needsRedraw(before, after), true);
});

test("grid position changes are ignored while the grid is fully faded out", () => {
  const state = initialPlayerState(testConfig);
  const before = describeFrame(testConfig, state);
  const after = describeFrame(testConfig, { ...state, position: { yaw: 7, pitch: 1 } });
  assert.equal(needsRedraw(before, after), false);
});

test("grid position changes need drawing once the grid is visible", () => {
  const state = { ...initialPlayerState(testConfig), mix: 1 };
  const before = describeFrame(testConfig, state);
  const after = describeFrame(testConfig, { ...state, position: { yaw: 5, pitch: 2 } });
  assert.equal(needsRedraw(before, after), true);
});

test("a change smaller than the epsilon does not need drawing", () => {
  const state = { ...initialPlayerState(testConfig), mix: 1 };
  const before = describeFrame(testConfig, state);
  const after = describeFrame(testConfig, { ...state, position: { yaw: 4.0005, pitch: 2 } });
  assert.equal(needsRedraw(before, after), false);
});

test("a yaw-only player moves a stray pitch back onto its single pitch row", () => {
  const yawOnly = { ...testConfig, gridPitch: 1 };
  let state = {
    ...initialPlayerState(yawOnly),
    position: { yaw: 4, pitch: 2 },
    target: pointerToGridPosition(yawOnly, 1, 1),
    mixTarget: 1,
    mix: 1,
  };
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  assert.deepEqual(state.position, { yaw: 8, pitch: 0 });
  assert.equal(isEasing(state), false);
});
