import { heroBurst, heroMotion, type ExplosionManifest, type HeroSequenceConfig } from "./heroConfig.ts";
import { centreGridPosition, idleFrameForYaw, yawForIdleFrame, type GridPosition } from "./heroSequence.ts";

export type PlayerState = {
  position: GridPosition;
  target: GridPosition | null;
  idleFrame: number;
  idleDirection: 1 | -1;
  restedBeats: number;
  burst: Burst | null;
};

export type Burst = { from: number; to: number; frames: number; seconds: number; openFrame: number | null; explosionWeight: number | null };

export type VisibleFrame = { source: "blend"; idleIndex: number; explosionWeight: number } | { source: "idle"; index: number } | { source: "burst"; index: number } | { source: "grid"; yaw: number; pitch: number };

export function initialPlayerState(config: HeroSequenceConfig): PlayerState {
  const centre = centreGridPosition(config);
  return { position: centre, target: null, idleFrame: idleFrameForYaw(config, centre.yaw), idleDirection: 1, restedBeats: 0, burst: null };
}

export function steerPlayer(config: HeroSequenceConfig, state: PlayerState, target: GridPosition): PlayerState {
  if (state.burst) return state;
  const position = state.target
    ? state.position
    : { yaw: yawForIdleFrame(config, state.idleFrame), pitch: centreGridPosition(config).pitch };
  return { ...state, position, target, restedBeats: 0 };
}

export function isSidewaysDrag(deltaX: number, deltaY: number) {
  return Math.abs(deltaX) >= heroMotion.dragThresholdPixels && Math.abs(deltaX) > Math.abs(deltaY);
}

export function releasePlayer(config: HeroSequenceConfig, state: PlayerState): PlayerState {
  if (!state.target) return state;
  return { ...state, target: null, idleFrame: idleFrameForYaw(config, state.position.yaw) };
}

export function beatPlayer(config: HeroSequenceConfig, state: PlayerState): PlayerState {
  if (state.burst) return state;
  if (!state.target) return spinOneFrame(config, state);
  const restedBeats = state.restedBeats + 1;
  if (restedBeats < heroMotion.pointerRestSeconds * heroMotion.idleFramesPerSecond) return { ...state, restedBeats };
  return releasePlayer(config, state);
}

function spinOneFrame(config: HeroSequenceConfig, state: PlayerState): PlayerState {
  if (config.idleFrames < 2) return state;
  const ahead = state.idleFrame + state.idleDirection;
  const idleDirection = ahead < 0 || ahead >= config.idleFrames ? (state.idleDirection === 1 ? -1 : 1) : state.idleDirection;
  return { ...state, idleDirection, idleFrame: state.idleFrame + idleDirection };
}

export function approach(current: number, target: number, ratePerSecond: number, elapsedSeconds: number) {
  const next = target + (current - target) * Math.exp(-ratePerSecond * elapsedSeconds);
  return Math.abs(next - target) < heroMotion.settleEpsilon ? target : next;
}

export function approachGridPosition(current: GridPosition, target: GridPosition, elapsedSeconds: number): GridPosition {
  return {
    yaw: approach(current.yaw, target.yaw, heroMotion.positionRatePerSecond, elapsedSeconds),
    pitch: approach(current.pitch, target.pitch, heroMotion.positionRatePerSecond, elapsedSeconds),
  };
}

export function advancePlayerState(state: PlayerState, elapsedSeconds: number): PlayerState {
  if (!state.target) return state;
  const step = Math.min(Math.max(elapsedSeconds, 0), heroMotion.longestStepSeconds);
  return { ...state, position: approachGridPosition(state.position, state.target, step) };
}

export function isEasing(state: PlayerState) {
  return state.target !== null && (state.position.yaw !== state.target.yaw || state.position.pitch !== state.target.pitch);
}

export function isTap(deltaX: number, deltaY: number) {
  return Math.hypot(deltaX, deltaY) <= heroBurst.tapSlopPixels;
}

export function startBurst(
  config: HeroSequenceConfig,
  state: PlayerState,
  explosion: Pick<ExplosionManifest, "frames" | "idleFrame">,
): PlayerState {
  if (state.burst) return state;
  const released = releasePlayer(config, state);
  const burst = { from: released.idleFrame, to: explosion.idleFrame, frames: explosion.frames, seconds: 0, openFrame: null, explosionWeight: null };
  return { ...released, burst };
}

function openSecondsFor(frames: number) {
  return (frames / heroBurst.framesPerSecond) * 2 + heroBurst.holdSeconds;
}

function openFrameAt(frames: number, secondsOpen: number) {
  const travelSeconds = frames / heroBurst.framesPerSecond;
  if (secondsOpen >= openSecondsFor(frames)) return null;
  const closingSeconds = secondsOpen - travelSeconds - heroBurst.holdSeconds;
  const index =
    closingSeconds < 0
      ? Math.floor(secondsOpen * heroBurst.framesPerSecond)
      : frames - 1 - Math.floor(closingSeconds * heroBurst.framesPerSecond);
  return Math.min(frames - 1, Math.max(0, index));
}

export function advanceBurst(state: PlayerState, elapsedSeconds: number): PlayerState {
  const burst = state.burst;
  if (!burst) return state;
  const seconds = burst.seconds + Math.min(Math.max(elapsedSeconds, 0), 1 / heroBurst.framesPerSecond);
  const alignSeconds = Math.max(heroBurst.minimumAlignSeconds, Math.abs(burst.to - burst.from) / heroBurst.alignFramesPerSecond);

  if (seconds < alignSeconds) {
    const progress = seconds / alignSeconds;
    const eased = progress * progress * (3 - 2 * progress);
    return { ...state, idleFrame: Math.round(burst.from + (burst.to - burst.from) * eased), burst: { ...burst, seconds } };
  }

  const held = { ...state, idleFrame: burst.to };
  const stage = (openFrame: number | null, explosionWeight: number | null) => ({
    ...held,
    burst: { ...burst, seconds, openFrame, explosionWeight },
  });
  const secondsBlending = seconds - alignSeconds;
  if (secondsBlending < heroBurst.blendSeconds) return stage(null, secondsBlending / heroBurst.blendSeconds);

  const secondsOpen = secondsBlending - heroBurst.blendSeconds;
  const openFrame = openFrameAt(burst.frames, secondsOpen);
  if (openFrame !== null) return stage(openFrame, null);
  if (burst.openFrame !== 0) return stage(0, null);

  const explosionWeight = 1 - (secondsOpen - openSecondsFor(burst.frames)) / heroBurst.blendSeconds;
  return explosionWeight > 0 ? stage(0, Math.min(1, explosionWeight)) : { ...held, burst: null };
}

export function burstPhase(state: PlayerState) {
  if (!state.burst) return null;
  return state.burst.openFrame === null || state.burst.explosionWeight !== null ? "align" : "open";
}

export function visibleFrame(state: PlayerState): VisibleFrame {
  const burst = state.burst;
  if (burst && burst.explosionWeight !== null) return { source: "blend", idleIndex: burst.to, explosionWeight: burst.explosionWeight };
  if (burst && burst.openFrame !== null) return { source: "burst", index: burst.openFrame };
  if (!state.target) return { source: "idle", index: state.idleFrame };
  return { source: "grid", yaw: Math.round(state.position.yaw), pitch: Math.round(state.position.pitch) };
}

export function isSameFrame(previous: VisibleFrame | null, next: VisibleFrame) {
  if (!previous || previous.source !== next.source) return false;
  if (previous.source === "blend" || next.source === "blend") {
    return previous.source === "blend" && next.source === "blend" && previous.explosionWeight === next.explosionWeight;
  }
  if (previous.source === "grid" || next.source === "grid") {
    return previous.source === "grid" && next.source === "grid" && previous.yaw === next.yaw && previous.pitch === next.pitch;
  }
  return previous.index === next.index;
}
