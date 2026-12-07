import assert from "node:assert/strict";
import test from "node:test";
import { planExtraction, sampledFrameIndex, type ExtractionRequest } from "./heroExtractionPlan.ts";

const request: ExtractionRequest = {
  gridYaw: 9,
  idleFrames: 60,
  fadeFrames: 8,
  sourceSize: 1080,
  maxSize: 1200,
  videoFrameCount: 241,
};

function planned(overrides: Partial<ExtractionRequest> = {}) {
  const result = planExtraction({ ...request, ...overrides });
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error(result.reason);
  return result;
}

test("sampled frame indices span the first to the last video frame", () => {
  assert.equal(sampledFrameIndex(0, 9, 241), 0);
  assert.equal(sampledFrameIndex(8, 9, 241), 240);
  assert.equal(sampledFrameIndex(4, 9, 241), 120);
});

test("a single sample picks the middle frame", () => {
  assert.equal(sampledFrameIndex(0, 1, 241), 120);
});

test("the centre grid frame is the middle of the video so it can be the poster", () => {
  const plan = planned();
  assert.equal(plan.gridFrameIndices[(request.gridYaw - 1) / 2], 120);
  assert.equal(plan.gridFrameIndices.length, 9);
});

test("grid sampling never asks for a frame past the end of a short video", () => {
  const plan = planned({ videoFrameCount: 72 });
  assert.ok(plan.gridFrameIndices.every((index) => index >= 0 && index <= 71));
  assert.equal(plan.idleSourceIndices[plan.idleSourceIndices.length - 1], 71);
});

test("the frame size follows the decoded byte budget and the source size", () => {
  assert.equal(planned({ sourceSize: 2000, maxSize: 5000 }).size, 737);
  assert.equal(planned({ sourceSize: 500 }).size, 500);
  assert.equal(planned({ maxSize: 400 }).size, 400);
});

test("the poster keeps the contract size independent of the frame budget", () => {
  assert.equal(planned({ sourceSize: 2000, maxSize: 5000 }).posterSize, 1200);
  assert.equal(planned({ sourceSize: 500 }).posterSize, 500);
});

test("idle sampling reads the idle frames plus the cross-fade tail", () => {
  assert.equal(planned().idleSourceIndices.length, 68);
});

test("fade weights ramp strictly between zero and one", () => {
  const weights = planned().fadeWeights;
  assert.equal(weights.length, 8);
  assert.ok(weights.every((weight, index) => weight > 0 && weight < 1 && (index === 0 || weight > weights[index - 1])));
});

test("no loop fade yields no weights and idle frames only", () => {
  const plan = planned({ fadeFrames: 0 });
  assert.deepEqual(plan.fadeWeights, []);
  assert.equal(plan.idleSourceIndices.length, 60);
});

test("an even yaw column count is refused because there would be no centre frame", () => {
  assert.equal(planExtraction({ ...request, gridYaw: 8 }).ok, false);
});

test("a fade as long as the idle loop is refused", () => {
  assert.equal(planExtraction({ ...request, fadeFrames: 60 }).ok, false);
});

test("too many frames are refused", () => {
  assert.equal(planExtraction({ ...request, idleFrames: 600 }).ok, false);
});

test("a video with no readable frames is refused", () => {
  assert.equal(planExtraction({ ...request, videoFrameCount: 0 }).ok, false);
});

test("a frame size below the minimum is refused so the poster stays", () => {
  assert.equal(planExtraction({ ...request, sourceSize: 200 }).ok, false);
});

test("non-numeric inputs are refused", () => {
  assert.equal(planExtraction({ ...request, maxSize: Number.NaN }).ok, false);
});

test("a single yaw column with one idle frame is planned", () => {
  const plan = planned({ gridYaw: 1, idleFrames: 1, fadeFrames: 0 });
  assert.deepEqual(plan.gridFrameIndices, [120]);
});
