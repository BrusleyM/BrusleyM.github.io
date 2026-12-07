import { parseLoopMode, planExtraction } from "../src/lib/heroExtractionPlan.ts";

const [gridYaw, idleFrames, fadeFrames, sourceSize, maxSize, videoFrameCount, segmentStart, segmentEnd] = process.argv
  .slice(2, 10)
  .map(Number);
const loopMode = parseLoopMode(process.argv[10]);
if (!loopMode) {
  console.error("error: the loop mode must be pingpong or crossfade");
  process.exit(1);
}
const plan = planExtraction({
  gridYaw,
  idleFrames,
  fadeFrames,
  sourceSize,
  maxSize,
  videoFrameCount,
  segmentStart,
  segmentEnd,
  loopMode,
});

if (!plan.ok) {
  console.error(`error: ${plan.reason}`);
  process.exit(1);
}

console.log(plan.size);
console.log(plan.posterSize);
console.log(plan.gridFrameIndices.join(" "));
console.log(plan.idleSourceIndices.join(" "));
console.log(plan.fadeWeights.map((weight) => weight.toFixed(4)).join(" "));
