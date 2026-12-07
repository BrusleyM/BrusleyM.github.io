import { heroMotion, type HeroSequenceConfig } from "./heroConfig.ts";
import { centreGridPosition, idleFrameForYaw, yawForIdleFrame, type GridPosition } from "./heroSequence.ts";

export type PlayerState = {
  position: GridPosition;
  target: GridPosition | null;
  idleFrame: number;
  idleDirection: 1 | -1;
  restedBeats: number;
};

export type VisibleFrame = { source: "idle"; index: number } | { source: "grid"; yaw: number; pitch: number };

export function initialPlayerState(config: HeroSequenceConfig): PlayerState {
  const centre = centreGridPosition(config);
  return { position: centre, target: null, idleFrame: idleFrameForYaw(config, centre.yaw), idleDirection: 1, restedBeats: 0 };
}

export function steerPlayer(config: HeroSequenceConfig, state: PlayerState, target: GridPosition): PlayerState {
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

export function visibleFrame(state: PlayerState): VisibleFrame {
  if (!state.target) return { source: "idle", index: state.idleFrame };
  return { source: "grid", yaw: Math.round(state.position.yaw), pitch: Math.round(state.position.pitch) };
}

export function isSameFrame(previous: VisibleFrame | null, next: VisibleFrame) {
  if (previous?.source === "idle" && next.source === "idle") return previous.index === next.index;
  if (previous?.source === "grid" && next.source === "grid") return previous.yaw === next.yaw && previous.pitch === next.pitch;
  return false;
}
