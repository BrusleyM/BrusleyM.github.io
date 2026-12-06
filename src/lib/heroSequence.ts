export const heroSequence = {
  size: 1200,
  gridYaw: 9,
  gridPitch: 5,
  idleFrames: 60,
  idleFramesPerSecond: 10,
  positionRatePerSecond: 8,
  mixRatePerSecond: 6,
} as const;

export const posterPath = "/hero/poster.webp";

export type GridPosition = { yaw: number; pitch: number };

export type FrameLayer = { yaw: number; pitch: number; alpha: number };

const minimumLayerWeight = 0.001;

export const centreGridPosition: GridPosition = {
  yaw: (heroSequence.gridYaw - 1) / 2,
  pitch: (heroSequence.gridPitch - 1) / 2,
};

export function gridFramePath(pitch: number, yaw: number) {
  return `/hero/grid/g_${pitch}_${yaw}.webp`;
}

export function idleFramePath(index: number) {
  return `/hero/idle/i_${String(index).padStart(3, "0")}.webp`;
}

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

export function pointerToGridPosition(normalizedX: number, normalizedY: number): GridPosition {
  const x = clamp(normalizedX, -1, 1);
  const y = clamp(normalizedY, -1, 1);
  return {
    yaw: ((x + 1) / 2) * (heroSequence.gridYaw - 1),
    pitch: ((y + 1) / 2) * (heroSequence.gridPitch - 1),
  };
}

export function approach(current: number, target: number, ratePerSecond: number, elapsedSeconds: number) {
  return target + (current - target) * Math.exp(-ratePerSecond * elapsedSeconds);
}

export function approachGridPosition(current: GridPosition, target: GridPosition, elapsedSeconds: number): GridPosition {
  return {
    yaw: approach(current.yaw, target.yaw, heroSequence.positionRatePerSecond, elapsedSeconds),
    pitch: approach(current.pitch, target.pitch, heroSequence.positionRatePerSecond, elapsedSeconds),
  };
}

export function idleFrameIndex(elapsedSeconds: number) {
  return Math.floor(elapsedSeconds * heroSequence.idleFramesPerSecond) % heroSequence.idleFrames;
}

export function blendLayers(position: GridPosition): FrameLayer[] {
  const lastYaw = heroSequence.gridYaw - 1;
  const lastPitch = heroSequence.gridPitch - 1;
  const yaw = clamp(position.yaw, 0, lastYaw);
  const pitch = clamp(position.pitch, 0, lastPitch);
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
