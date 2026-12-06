import { heroMotion, type HeroSequenceConfig } from "./heroConfig.ts";
import { centreGridPosition, idleFrameIndex, type GridPosition } from "./heroSequence.ts";

export type PlayerState = {
  position: GridPosition;
  target: GridPosition;
  mix: number;
  mixTarget: number;
  idleSeconds: number;
};

export type DrawnFrame = { idleIndex: number; position: GridPosition; mix: number };

export function initialPlayerState(config: HeroSequenceConfig): PlayerState {
  const centre = centreGridPosition(config);
  return { position: centre, target: centre, mix: 0, mixTarget: 0, idleSeconds: 0 };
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
  const step = Math.min(Math.max(elapsedSeconds, 0), heroMotion.longestStepSeconds);
  return {
    ...state,
    position: approachGridPosition(state.position, state.target, step),
    mix: approach(state.mix, state.mixTarget, heroMotion.mixRatePerSecond, step),
    idleSeconds: state.idleSeconds + step,
  };
}

export function isEasing(state: PlayerState) {
  const mixMoving = state.mix !== state.mixTarget;
  const positionMoving = state.mix > 0 && (state.position.yaw !== state.target.yaw || state.position.pitch !== state.target.pitch);
  return mixMoving || positionMoving;
}

export function describeFrame(config: HeroSequenceConfig, state: PlayerState): DrawnFrame {
  return {
    idleIndex: idleFrameIndex(config, state.idleSeconds, heroMotion.idleFramesPerSecond),
    position: state.position,
    mix: state.mix,
  };
}

export function needsRedraw(previous: DrawnFrame | null, next: DrawnFrame) {
  if (!previous) return true;
  if (previous.idleIndex !== next.idleIndex) return true;
  if (Math.abs(previous.mix - next.mix) > heroMotion.settleEpsilon) return true;
  if (previous.mix === 0 && next.mix === 0) return false;
  return (
    Math.abs(previous.position.yaw - next.position.yaw) > heroMotion.settleEpsilon ||
    Math.abs(previous.position.pitch - next.position.pitch) > heroMotion.settleEpsilon
  );
}
