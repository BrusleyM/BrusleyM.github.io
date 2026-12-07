import { planExtraction } from "../src/lib/heroExtractionPlan.ts";

const [gridYaw, idleFrames, fadeFrames, sourceSize, maxSize, videoFrameCount] = process.argv.slice(2).map(Number);
const plan = planExtraction({ gridYaw, idleFrames, fadeFrames, sourceSize, maxSize, videoFrameCount });

if (!plan.ok) {
  console.error(`error: ${plan.reason}`);
  process.exit(1);
}

console.log(plan.size);
console.log(plan.posterSize);
console.log(plan.gridFrameIndices.join(" "));
console.log(plan.idleSourceIndices.join(" "));
console.log(plan.fadeWeights.map((weight) => weight.toFixed(4)).join(" "));
