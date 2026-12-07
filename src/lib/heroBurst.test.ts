import assert from "node:assert/strict";
import test from "node:test";
import { heroBurst, heroMotion } from "./heroConfig.ts";
import {
  advanceBurst,
  beatPlayer,
  burstPhase,
  initialPlayerState,
  isTap,
  startBurst,
  steerPlayer,
  visibleFrame,
  type PlayerState,
} from "./heroPlayerState.ts";
import { testConfig } from "./testConfig.ts";

const explosion = { frames: 10, idleFrame: 5 };
const step = 0.01;
const longestBurstSeconds = 30;

function played(state: PlayerState) {
  const frames: string[] = [];
  let next = state;
  for (let seconds = 0; next.burst && seconds < longestBurstSeconds; seconds += step) {
    next = advanceBurst(next, step);
    const frame = visibleFrame(next);
    const label = frame.source === "grid" ? "grid" : `${frame.source} ${frame.index}`;
    if (frames.at(-1) !== label) frames.push(label);
  }
  return { frames, end: next };
}

test("a burst eases the spin to the matching frame, opens, holds and closes in reverse", () => {
  const { frames, end } = played(startBurst(testConfig, initialPlayerState(testConfig), explosion));
  const opening = Array.from({ length: 10 }, (_, index) => `burst ${index}`);
  const burst = frames.filter((frame) => frame.startsWith("burst"));
  assert.deepEqual(burst, [...opening, ...opening.slice(0, -1).reverse()]);
  const alignment = frames.slice(0, frames.indexOf("burst 0")).map((frame) => Number(frame.split(" ")[1]));
  assert.equal(alignment.at(-1), 5);
  assert.deepEqual(alignment, [...alignment].sort((a, b) => b - a));
  assert.equal(end.burst, null);
  assert.deepEqual(visibleFrame(end), { source: "idle", index: 5 });
});

test("a stalled screen still shows the assembled frame before the spin returns", () => {
  let state = startBurst(testConfig, { ...initialPlayerState(testConfig), idleFrame: 5 }, explosion);
  const drawn: string[] = [];
  for (let seconds = 0; state.burst && seconds < longestBurstSeconds; seconds += heroMotion.longestStepSeconds) {
    state = advanceBurst(state, heroMotion.longestStepSeconds);
    const frame = visibleFrame(state);
    if (frame.source !== "grid") drawn.push(`${frame.source} ${frame.index}`);
  }
  assert.equal(state.burst, null);
  assert.deepEqual(drawn.slice(-2), ["burst 0", "idle 5"]);
});

test("the fully open frame is held for the configured time", () => {
  let state = startBurst(testConfig, { ...initialPlayerState(testConfig), idleFrame: 5 }, explosion);
  let heldSeconds = 0;
  while (state.burst) {
    state = advanceBurst(state, step);
    if (state.burst?.openFrame === 9) heldSeconds += step;
  }
  assert.ok(heldSeconds >= heroBurst.holdSeconds && heldSeconds <= heroBurst.holdSeconds + 2 / heroBurst.framesPerSecond + 2 * step);
});

test("a second click, a pointer or a beat cannot interrupt a burst", () => {
  const bursting = startBurst(testConfig, initialPlayerState(testConfig), explosion);
  const later = advanceBurst(bursting, 0.2);
  assert.equal(startBurst(testConfig, later, explosion), later);
  assert.equal(steerPlayer(testConfig, later, { yaw: 0, pitch: 0 }), later);
  assert.equal(beatPlayer(testConfig, later), later);
});

test("a burst started while the pointer steers begins from the pose on screen", () => {
  const steered = { ...steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 2 }), position: { yaw: 8, pitch: 2 } };
  const bursting = startBurst(testConfig, steered, explosion);
  assert.equal(bursting.target, null);
  assert.deepEqual(visibleFrame(bursting), { source: "idle", index: 59 });
});

test("the core reports whether it is spinning, aligning or open", () => {
  let state = initialPlayerState(testConfig);
  assert.equal(burstPhase(state), null);
  state = startBurst(testConfig, state, explosion);
  assert.equal(burstPhase(state), "align");
  while (state.burst?.openFrame === null) state = advanceBurst(state, step);
  assert.equal(burstPhase(state), "open");
});

test("a press that barely moves is a tap and a drag is not", () => {
  assert.equal(isTap(3, 4), true);
  assert.equal(isTap(heroBurst.tapSlopPixels + 1, 0), false);
});
