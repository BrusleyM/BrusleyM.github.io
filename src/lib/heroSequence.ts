import { heroLimits, type HeroSequenceConfig } from "./heroConfig.ts";

export type GridPosition = { yaw: number; pitch: number };

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

function finiteOrZero(value: number) {
  return Number.isFinite(value) ? value : 0;
}

export function centreGridPosition(config: HeroSequenceConfig): GridPosition {
  return { yaw: (config.gridYaw - 1) / 2, pitch: (config.gridPitch - 1) / 2 };
}

export function gridFramePath(pitch: number, yaw: number) {
  return `/hero/grid/g_${pitch}_${yaw}.webp`;
}

export function burstFramePath(index: number) {
  return `/hero/burst/b_${String(index).padStart(3, "0")}.webp`;
}

export function idleFramePath(index: number) {
  return `/hero/idle/i_${String(index).padStart(3, "0")}.webp`;
}

export function idleFramePaths(config: HeroSequenceConfig) {
  return Array.from({ length: config.idleFrames }, (_, index) => idleFramePath(index));
}

export function gridFramePaths(config: HeroSequenceConfig) {
  return Array.from({ length: config.gridPitch }, (_, pitch) =>
    Array.from({ length: config.gridYaw }, (_, yaw) => gridFramePath(pitch, yaw)),
  ).flat();
}

export function pointerToGridPosition(config: HeroSequenceConfig, normalizedX: number, normalizedY: number): GridPosition {
  const x = clamp(finiteOrZero(normalizedX), -1, 1);
  const y = clamp(finiteOrZero(normalizedY), -1, 1);
  return {
    yaw: ((x + 1) / 2) * (config.gridYaw - 1),
    pitch: ((y + 1) / 2) * (config.gridPitch - 1),
  };
}

function rescaleIndex(index: number, fromCount: number, toCount: number) {
  return fromCount > 1 ? (index * (toCount - 1)) / (fromCount - 1) : (toCount - 1) / 2;
}

export function yawForIdleFrame(config: HeroSequenceConfig, idleFrame: number) {
  return rescaleIndex(idleFrame, config.idleFrames, config.gridYaw);
}

export function idleFrameForYaw(config: HeroSequenceConfig, yaw: number) {
  return Math.round(rescaleIndex(yaw, config.gridYaw, config.idleFrames));
}

export function budgetSize(config: Pick<HeroSequenceConfig, "gridYaw" | "gridPitch" | "idleFrames">, includeGrid: boolean) {
  const frameCount = config.idleFrames + (includeGrid ? config.gridYaw * config.gridPitch : 0);
  return Math.floor(Math.sqrt(heroLimits.maxDecodedBytes / (heroLimits.bytesPerPixel * frameCount)));
}

export function renderSizeFor(
  config: HeroSequenceConfig,
  displayWidthCssPixels: number,
  devicePixelRatio: number,
  includeGrid: boolean,
) {
  const ratio = clamp(finiteOrZero(devicePixelRatio) || 1, 1, heroLimits.maxPixelRatio);
  const wanted = Math.ceil(finiteOrZero(displayWidthCssPixels) * ratio);
  return clamp(wanted > 0 ? wanted : config.width, 1, Math.max(1, Math.min(config.width, budgetSize(config, includeGrid))));
}

export type RenderPlan = { size: number; includeGrid: boolean };

export function planRender(
  config: HeroSequenceConfig,
  displayWidthCssPixels: number,
  devicePixelRatio: number,
): RenderPlan | null {
  const includeGrid = [true, false].find((withGrid) => budgetSize(config, withGrid) >= heroLimits.minRenderSize);
  if (includeGrid === undefined) return null;
  return { size: renderSizeFor(config, displayWidthCssPixels, devicePixelRatio, includeGrid), includeGrid };
}
