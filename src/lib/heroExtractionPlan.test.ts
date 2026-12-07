import assert from "node:assert/strict";
import test from "node:test";
import { planExtraction, sampledFrameIndex, type ExtractionRequest } from "./heroExtractionPlan.ts";

const request: ExtractionRequest = {
  gridYaw: 9,
  idleFrames: 60,
  sourceSize: 1080,
  maxSize: 1200,
  videoFrameCount: 241,
  segmentStart: 0,
  segmentEnd: 240,
  nearSideTurns: "right",
};

function planned(overrides: Partial<ExtractionRequest> = {}) {
  const result = planExtraction({ ...request, ...overrides });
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
  const plan = planned({ videoFrameCount: 72, segmentEnd: 71 });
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

test("an even yaw column count is refused because there would be no centre frame", () => {
  assert.equal(planExtraction({ ...request, gridYaw: 8 }).ok, false);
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
  const plan = planned({ gridYaw: 1, idleFrames: 1 });
  assert.deepEqual(plan.gridFrameIndices, [120]);
});

test("a segment restricts every sampled frame to its range", () => {
  const plan = planned({ segmentStart: 80, segmentEnd: 189 });
  assert.ok(plan.gridFrameIndices.every((index) => index >= 80 && index <= 189));
  assert.equal(plan.gridFrameIndices[0], 80);
  assert.equal(plan.gridFrameIndices[8], 189);
  assert.ok(plan.idleSourceIndices.every((index) => index >= 80 && index <= 189));
});

test("a segment outside the video is refused", () => {
  assert.equal(planExtraction({ ...request, segmentStart: 100, segmentEnd: 300 }).ok, false);
  assert.equal(planExtraction({ ...request, segmentStart: 50, segmentEnd: 10 }).ok, false);
});

test("a segment ending on the last video frame is accepted", () => {
  const plan = planned({ segmentStart: 100, segmentEnd: 240 });
  assert.equal(plan.gridFrameIndices[8], 240);
});

test("a one-frame segment repeats that frame for every sample", () => {
  const plan = planned({ segmentStart: 50, segmentEnd: 50 });
  assert.ok(plan.gridFrameIndices.every((index) => index === 50));
  assert.ok(plan.idleSourceIndices.every((index) => index === 50));
});

test("a negative or fractional segment start is refused", () => {
  assert.equal(planExtraction({ ...request, segmentStart: -1 }).ok, false);
  assert.equal(planExtraction({ ...request, segmentStart: 1.5 }).ok, false);
});

test("idle frames are whole source frames spread evenly over the segment", () => {
  const plan = planned({ segmentStart: 19, segmentEnd: 101, idleFrames: 48 });
  assert.equal(plan.idleSourceIndices.length, 48);
  assert.equal(plan.idleSourceIndices[0], 19);
  assert.equal(plan.idleSourceIndices[47], 101);
  assert.equal(new Set(plan.idleSourceIndices).size, 48);
});

test("footage whose near side turns left is sampled backwards so higher indices turn it right", () => {
  const forward = planned({ segmentStart: 19, segmentEnd: 101, nearSideTurns: "right" });
  const backward = planned({ segmentStart: 19, segmentEnd: 101, nearSideTurns: "left" });
  assert.deepEqual(backward.gridFrameIndices, [...forward.gridFrameIndices].reverse());
  assert.deepEqual(backward.idleSourceIndices, [...forward.idleSourceIndices].reverse());
});

test("a near side that turns neither left nor right is refused", () => {
  assert.equal(planExtraction({ ...request, nearSideTurns: "up" }).ok, false);
});

test("the centre column samples the same source frame whichever way the near side turns", () => {
  const centre = (nearSideTurns: string) => planned({ segmentStart: 19, segmentEnd: 101, nearSideTurns }).gridFrameIndices[4];
  assert.equal(centre("left"), centre("right"));
});
