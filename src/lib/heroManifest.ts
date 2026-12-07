import { heroLimits, type ExplosionManifest, type HeroSequenceConfig } from "./heroConfig.ts";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function parseHeroManifest(raw: unknown): HeroSequenceConfig | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { width, height, gridYaw, gridPitch, idleFrames, yawRangeDeg, pitchRangeDeg } = raw as Record<string, unknown>;

  if (!isPositiveInteger(width) || !isPositiveInteger(height)) return null;
  if (width !== height) return null;
  if (!isPositiveInteger(gridYaw) || !isPositiveInteger(gridPitch) || !isPositiveInteger(idleFrames)) return null;
  if (!isPositiveNumber(yawRangeDeg) || !isPositiveNumber(pitchRangeDeg)) return null;
  if (gridYaw * gridPitch + idleFrames > heroLimits.maxFrameCount) return null;

  return { width, height, gridYaw, gridPitch, idleFrames, yawRangeDeg, pitchRangeDeg };
}

export function parseExplosionManifest(raw: unknown, config: HeroSequenceConfig): ExplosionManifest | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { width, height, frames, idleFrame } = raw as Record<string, unknown>;

  if (!isPositiveInteger(width) || !isPositiveInteger(height) || !isPositiveInteger(frames)) return null;
  if (width * height * frames * heroLimits.bytesPerPixel > heroLimits.maxExplosionBytes) return null;
  if (typeof idleFrame !== "number" || !Number.isInteger(idleFrame) || idleFrame < 0 || idleFrame >= config.idleFrames) return null;

  return { width, height, frames, idleFrame };
}
