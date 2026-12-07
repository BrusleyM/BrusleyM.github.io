import {
  advancePlayerState,
  beatPlayer,
  initialPlayerState,
  isEasing,
  isSameFrame,
  releasePlayer,
  steerPlayer,
  visibleFrame,
  type PlayerState,
} from "./heroPlayerState.ts";
import type { HeroSequenceConfig } from "./heroConfig.ts";
import { closeBitmaps } from "./heroFrameLoader.ts";
import { createHeroRenderer } from "./heroRenderer.ts";
import { createHeroScheduler } from "./heroScheduler.ts";
import { pointerToGridPosition, type GridPosition } from "./heroSequence.ts";

export type HeroPlayerOptions = {
  canvas: HTMLCanvasElement;
  coreArea: Element | null;
  config: HeroSequenceConfig;
  renderSize: number;
  idleFrames: ImageBitmap[];
  loadGridFrames: (() => Promise<ImageBitmap[][] | null>) | null;
};

export function startHeroPlayer(options: HeroPlayerOptions) {
  const { canvas, coreArea, config, renderSize, idleFrames, loadGridFrames } = options;
  const renderer = createHeroRenderer(canvas, renderSize, idleFrames);
  if (!renderer) {
    closeBitmaps(idleFrames);
    return null;
  }

  let state: PlayerState = initialPlayerState(config);
  let pointerTarget: GridPosition | null = null;
  let gridRequested = false;
  let gridReady = false;
  let stopped = false;
  renderer.render(state);

  const scheduler = createHeroScheduler({
    visibilityTarget: canvas,
    beat: () => {
      const previous = visibleFrame(state);
      state = beatPlayer(config, state);
      return !isSameFrame(previous, visibleFrame(state));
    },
    tick: (elapsedSeconds) => {
      state = advancePlayerState(state, elapsedSeconds);
      renderer.render(state);
      return isEasing(state);
    },
  });

  const steerTowardPointer = () => {
    if (!gridReady || !pointerTarget) return;
    state = steerPlayer(config, state, pointerTarget);
    scheduler.wake();
  };

  const requestGrid = async () => {
    if (!loadGridFrames || gridRequested) return;
    gridRequested = true;
    const frames = await loadGridFrames();
    if (!frames) return;
    if (stopped) {
      for (const row of frames) closeBitmaps(row);
      return;
    }
    renderer.attachGrid(frames);
    gridReady = true;
    steerTowardPointer();
  };

  const followPointer = (event: Event) => {
    const pointer = event as PointerEvent;
    void requestGrid();
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
    pointerTarget = pointerToGridPosition(
      config,
      ((pointer.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((pointer.clientY - bounds.top) / bounds.height) * 2 - 1,
    );
    steerTowardPointer();
  };

  const releasePointer = () => {
    pointerTarget = null;
    state = releasePlayer(config, state);
    scheduler.wake();
  };

  const releaseLiftedPointer = (event: Event) => {
    if ((event as PointerEvent).pointerType !== "mouse") releasePointer();
  };

  const pointerListeners = [
    ["pointermove", followPointer],
    ["pointerup", releaseLiftedPointer],
    ["pointercancel", releasePointer],
    ["pointerleave", releasePointer],
  ] as const;
  for (const [type, listener] of pointerListeners) coreArea?.addEventListener(type, listener);

  return {
    stop: () => {
      stopped = true;
      for (const [type, listener] of pointerListeners) coreArea?.removeEventListener(type, listener);
      scheduler.stop();
      renderer.dispose();
    },
  };
}

export type HeroPlayer = NonNullable<ReturnType<typeof startHeroPlayer>>;
