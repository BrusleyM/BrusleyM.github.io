import { heroLimits, type HeroSequenceConfig } from "./heroConfig.ts";

export type GridPosition = { yaw: number; pitch: number };

export type FrameLayer = { yaw: number; pitch: number; alpha: number };

const minimumLayerWeight = 0.001;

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

export function idleFrameIndex(config: HeroSequenceConfig, idleSeconds: number, framesPerSecond: number) {
  return Math.floor(idleSeconds * framesPerSecond) % config.idleFrames;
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
  hoverCapable: boolean,
): RenderPlan | null {
  const candidates = hoverCapable ? [true, false] : [false];
  const includeGrid = candidates.find((withGrid) => budgetSize(config, withGrid) >= heroLimits.minRenderSize);
  if (includeGrid === undefined) return null;
  return { size: renderSizeFor(config, displayWidthCssPixels, devicePixelRatio, includeGrid), includeGrid };
}

export function blendLayers(config: HeroSequenceConfig, position: GridPosition): FrameLayer[] {
  const lastYaw = config.gridYaw - 1;
  const lastPitch = config.gridPitch - 1;
  const yaw = clamp(finiteOrZero(position.yaw), 0, lastYaw);
  const pitch = clamp(finiteOrZero(position.pitch), 0, lastPitch);
  const yawLow = Math.min(Math.floor(yaw), lastYaw);
  const pitchLow = Math.min(Math.floor(pitch), lastPitch);
  const yawHigh = Math.min(yawLow + 1, lastYaw);
  const pitchHigh = Math.min(pitchLow + 1, lastPitch);
  const yawFraction = yaw - yawLow;
  const pitchFraction = pitch - pitchLow;

  const weighted = [
    { yaw: yawLow, pitch: pitchLow, weight: (1 - yawFraction) * (1 - pitchFraction) },
    { yaw: yawHigh, pitch: pitchLow, weight: yawFraction * (1 - pitchFraction) },
    { yaw: yawLow, pitch: pitchHigh, weight: (1 - yawFraction) * pitchFraction },
    { yaw: yawHigh, pitch: pitchHigh, weight: yawFraction * pitchFraction },
  ]
    .filter((layer) => layer.weight > minimumLayerWeight)
    .sort((a, b) => b.weight - a.weight);

  let accumulated = 0;
  return weighted.map((layer) => {
    accumulated += layer.weight;
    return { yaw: layer.yaw, pitch: layer.pitch, alpha: layer.weight / accumulated };
  });
}
