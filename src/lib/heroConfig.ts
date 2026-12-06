export type HeroSequenceConfig = {
  width: number;
  height: number;
  gridYaw: number;
  gridPitch: number;
  idleFrames: number;
  yawRangeDeg: number;
  pitchRangeDeg: number;
};

export const heroPaths = {
  manifest: "/hero/manifest.json",
  poster: "/hero/poster.webp",
} as const;

export const posterSize = 1200;

export const heroMotion = {
  idleFramesPerSecond: 10,
  positionRatePerSecond: 8,
  mixRatePerSecond: 6,
  settleEpsilon: 0.002,
  longestStepSeconds: 0.25,
} as const;

export const heroLimits = {
  maxFrameCount: 400,
  maxDecodedBytes: 150_000_000,
  bytesPerPixel: 4,
  minRenderSize: 320,
  maxPixelRatio: 1.5,
  loadConcurrency: 6,
  lowMemoryGigabytes: 4,
  narrowTouchWidth: 768,
} as const;

export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
export const hoverCapableQuery = "(hover: hover) and (pointer: fine)";
export const coarsePointerQuery = "(pointer: coarse)";
