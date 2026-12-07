import assert from "node:assert/strict";
import test from "node:test";
import {
  advancePlayerState,
  approach,
  approachGridPosition,
  beatPlayer,
  initialPlayerState,
  isEasing,
  isSameFrame,
  releasePlayer,
  steerPlayer,
  visibleFrame,
  type PlayerState,
} from "./heroPlayerState.ts";
import { heroMotion } from "./heroConfig.ts";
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

test("the player starts idle on the frame matching the centre column", () => {
  const state = initialPlayerState(testConfig);
  assert.equal(isEasing(state), false);
  assert.deepEqual(visibleFrame(state), { source: "idle", index: 30 });
});

test("every idle beat moves exactly one frame and turns around at both ends", () => {
  const config = { ...testConfig, idleFrames: 3 };
  let state = initialPlayerState(config);
  const played = [state.idleFrame];
  for (let beat = 0; beat < 6; beat += 1) {
    state = beatPlayer(config, state);
    played.push(state.idleFrame);
  }
  assert.deepEqual(played, [1, 2, 1, 0, 1, 2, 1]);
});

test("a single idle frame never moves", () => {
  const config = { ...testConfig, idleFrames: 1 };
  assert.equal(beatPlayer(config, initialPlayerState(config)).idleFrame, 0);
});

test("steering starts from the pose the idle loop was showing", () => {
  const idle = { ...initialPlayerState(testConfig), idleFrame: 59 };
  const steered = steerPlayer(testConfig, idle, { yaw: 0, pitch: 2 });
  assert.deepEqual(steered.position, { yaw: 8, pitch: 2 });
  assert.deepEqual(visibleFrame(steered), { source: "grid", yaw: 8, pitch: 2 });
});

test("a moving pointer retargets without resetting the position", () => {
  const first = advancePlayerState(steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 4 }), 0.05);
  assert.deepEqual(steerPlayer(testConfig, first, { yaw: 0, pitch: 0 }).position, first.position);
});

test("a steered player eases toward the pointer and settles exactly", () => {
  let state = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 4 });
  assert.equal(isEasing(state), true);
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  assert.equal(isEasing(state), false);
  assert.deepEqual(state.position, { yaw: 8, pitch: 4 });
});

function beats(state: PlayerState, count: number) {
  let next = state;
  for (let beat = 0; beat < count; beat += 1) next = beatPlayer(testConfig, next);
  return next;
}

const restBeats = heroMotion.pointerRestSeconds * heroMotion.idleFramesPerSecond;

test("the core holds the pointer pose while the rest delay has not passed", () => {
  const steered = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 });
  const waiting = beats(steered, restBeats - 1);
  assert.deepEqual(waiting.target, { yaw: 8, pitch: 2 });
  assert.deepEqual(visibleFrame(waiting), visibleFrame(steered));
});

test("a resting pointer hands the core back to the spin from the angle on screen", () => {
  let state = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 });
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  const rested = beats(state, restBeats);
  assert.equal(rested.target, null);
  assert.deepEqual(visibleFrame(rested), { source: "idle", index: 59 });
  assert.equal(beatPlayer(testConfig, rested).idleFrame, 58);
});

test("moving the pointer again restarts the rest delay", () => {
  const steered = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 });
  const moved = steerPlayer(testConfig, beats(steered, restBeats - 1), { yaw: 0, pitch: 2 });
  assert.deepEqual(beats(moved, restBeats - 1).target, { yaw: 0, pitch: 2 });
});

test("releasing the pointer resumes the idle loop from the pose on screen", () => {
  let state = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 });
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  const released = releasePlayer(testConfig, state);
  assert.deepEqual(visibleFrame(released), { source: "idle", index: 59 });
  assert.equal(isEasing(released), false);
  assert.equal(beatPlayer(testConfig, released).idleFrame, 58);
});

test("releasing a player that was never steered changes nothing", () => {
  const state = initialPlayerState(testConfig);
  assert.equal(releasePlayer(testConfig, state), state);
});

test("the same frame is recognised and anything else needs drawing", () => {
  assert.equal(isSameFrame(null, { source: "idle", index: 0 }), false);
  assert.equal(isSameFrame({ source: "idle", index: 4 }, { source: "idle", index: 4 }), true);
  assert.equal(isSameFrame({ source: "idle", index: 4 }, { source: "grid", yaw: 4, pitch: 0 }), false);
  assert.equal(isSameFrame({ source: "grid", yaw: 4, pitch: 0 }, { source: "grid", yaw: 5, pitch: 0 }), false);
});

test("a very long gap is clamped so easing does not jump", () => {
  const steered = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 });
  assert.ok(advancePlayerState(steered, 60).position.yaw < 8);
});

test("a negative elapsed time is ignored", () => {
  const steered = steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 });
  assert.deepEqual(advancePlayerState(steered, -5).position, steered.position);
});

test("a yaw-only player moves a stray pitch back onto its single pitch row", () => {
  const yawOnly = { ...testConfig, gridPitch: 1 };
  let state: PlayerState = {
    ...initialPlayerState(yawOnly),
    position: { yaw: 4, pitch: 2 },
    target: pointerToGridPosition(yawOnly, 1, 1),
  };
  for (let step = 0; step < 600; step += 1) state = advancePlayerState(state, 1 / 60);
  assert.deepEqual(state.position, { yaw: 8, pitch: 0 });
  assert.equal(isEasing(state), false);
});
