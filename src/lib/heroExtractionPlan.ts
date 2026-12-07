import { heroLimits, posterSize } from "./heroConfig.ts";
import { budgetSize } from "./heroSequence.ts";

export type ExtractionRequest = {
  gridYaw: number;
  idleFrames: number;
  fadeFrames: number;
  sourceSize: number;
  maxSize: number;
  videoFrameCount: number;
};

export type ExtractionPlan = {
  ok: true;
  size: number;
  posterSize: number;
  gridFrameIndices: number[];
  idleSourceIndices: number[];
  fadeWeights: number[];
};

export type ExtractionRefusal = { ok: false; reason: string };

function isPositiveInteger(value: number) {
  return Number.isInteger(value) && value > 0;
}

export function sampledFrameIndex(sampleIndex: number, sampleCount: number, videoFrameCount: number) {
  if (sampleCount === 1) return Math.floor(videoFrameCount / 2);
  return Math.round(((videoFrameCount - 1) * sampleIndex) / (sampleCount - 1));
}

function sampledIndices(sampleCount: number, videoFrameCount: number) {
  return Array.from({ length: sampleCount }, (_, index) => sampledFrameIndex(index, sampleCount, videoFrameCount));
}

export function planExtraction(request: ExtractionRequest): ExtractionPlan | ExtractionRefusal {
  const { gridYaw, idleFrames, fadeFrames, sourceSize, maxSize, videoFrameCount } = request;

  if (!isPositiveInteger(gridYaw) || gridYaw % 2 === 0) return { ok: false, reason: "the yaw column count must be an odd positive integer so the centre frame is the poster" };
  if (!isPositiveInteger(idleFrames)) return { ok: false, reason: "the idle frame count must be a positive integer" };
  if (!Number.isInteger(fadeFrames) || fadeFrames < 0 || fadeFrames >= idleFrames) return { ok: false, reason: "the loop fade must be an integer from zero up to one less than the idle frame count" };
  if (!isPositiveInteger(videoFrameCount)) return { ok: false, reason: "the video has no readable frames" };
  if (!isPositiveInteger(sourceSize) || !isPositiveInteger(maxSize)) return { ok: false, reason: "the source and maximum sizes must be positive integers" };

  const totalFrames = gridYaw + idleFrames;
  if (totalFrames > heroLimits.maxFrameCount) return { ok: false, reason: `${totalFrames} frames exceed the limit of ${heroLimits.maxFrameCount}` };

  const size = Math.min(budgetSize({ gridYaw, gridPitch: 1, idleFrames }, true), maxSize, sourceSize);
  if (size < heroLimits.minRenderSize) return { ok: false, reason: `frame size ${size} is below the minimum of ${heroLimits.minRenderSize}` };

  return {
    ok: true,
    size,
    posterSize: Math.min(posterSize, sourceSize),
    gridFrameIndices: sampledIndices(gridYaw, videoFrameCount),
    idleSourceIndices: sampledIndices(idleFrames + fadeFrames, videoFrameCount),
    fadeWeights: Array.from({ length: fadeFrames }, (_, index) => (index + 1) / (fadeFrames + 1)),
  };
}
