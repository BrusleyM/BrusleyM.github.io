import { planExtraction } from "../src/lib/heroExtractionPlan.ts";

const [gridYaw, idleFrames, sourceSize, maxSize, videoFrameCount, segmentStart, segmentEnd] = process.argv
  .slice(2, 9)
  .map(Number);
const plan = planExtraction({
  gridYaw,
  idleFrames,
  sourceSize,
  maxSize,
  videoFrameCount,
  segmentStart,
  segmentEnd,
  nearSideTurns: process.argv[9],
});

if (!plan.ok) {
  console.error(`error: ${plan.reason}`);
  process.exit(1);
}

console.log(plan.size);
console.log(plan.posterSize);
console.log(plan.gridFrameIndices.join(" "));
console.log(plan.idleSourceIndices.join(" "));
