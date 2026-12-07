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
  explosion: "/hero/explosion.json",
} as const;

export const posterSize = 1200;

export const heroMotion = {
  idleFramesPerSecond: 10,
  pointerRestSeconds: 1.5,
  dragThresholdPixels: 8,
  positionRatePerSecond: 8,
  settleEpsilon: 0.002,
  longestStepSeconds: 0.25,
} as const;

export const heroBurst = {
  framesPerSecond: 20,
  holdSeconds: 1.2,
  alignFramesPerSecond: 30,
  minimumAlignSeconds: 0.5,
  blendSeconds: 0.2,
  tapSlopPixels: 8,
} as const;

export type ExplosionManifest = { width: number; height: number; frames: number; idleFrame: number };

export const heroLimits = {
  maxFrameCount: 400,
  maxDecodedBytes: 150_000_000,
  maxExplosionBytes: 90_000_000,
  bytesPerPixel: 4,
  minRenderSize: 320,
  maxPixelRatio: 3,
  loadConcurrency: 6,
  lowMemoryGigabytes: 4,
  narrowTouchWidth: 768,
} as const;

export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
export const coarsePointerQuery = "(pointer: coarse)";
