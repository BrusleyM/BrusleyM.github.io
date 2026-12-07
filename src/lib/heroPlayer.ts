import { advancePlayerState, initialPlayerState, isEasing, type PlayerState } from "./heroPlayerState.ts";
import type { HeroSequenceConfig } from "./heroConfig.ts";
import { closeBitmaps } from "./heroFrameLoader.ts";
import { createHeroRenderer } from "./heroRenderer.ts";
import { createHeroScheduler } from "./heroScheduler.ts";
import { pointerToGridPosition } from "./heroSequence.ts";

export type HeroPlayerOptions = {
  canvas: HTMLCanvasElement;
  hoverArea: Element | null;
  config: HeroSequenceConfig;
  renderSize: number;
  idleFrames: ImageBitmap[];
  loadGridFrames: (() => Promise<ImageBitmap[][] | null>) | null;
};

export function startHeroPlayer(options: HeroPlayerOptions) {
  const { canvas, hoverArea, config, renderSize, idleFrames, loadGridFrames } = options;
  const renderer = createHeroRenderer(canvas, config, renderSize, idleFrames);
  if (!renderer) {
    closeBitmaps(idleFrames);
    return null;
  }

  let state: PlayerState = initialPlayerState(config);
  let pointerInside = false;
  let gridRequested = false;
  let gridReady = false;
  let stopped = false;

  const scheduler = createHeroScheduler({
    visibilityTarget: canvas,
    tick: (elapsedSeconds) => {
      state = advancePlayerState(state, elapsedSeconds);
      renderer.render(state);
      return isEasing(state);
    },
  });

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
    if (pointerInside) state = { ...state, mixTarget: 1 };
    scheduler.wake();
  };

  const followPointer = (event: Event) => {
    const pointer = event as PointerEvent;
    if (pointer.pointerType === "touch") return;
    pointerInside = true;
    void requestGrid();
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
    state = {
      ...state,
      target: pointerToGridPosition(
        config,
        ((pointer.clientX - bounds.left) / bounds.width) * 2 - 1,
        ((pointer.clientY - bounds.top) / bounds.height) * 2 - 1,
      ),
      mixTarget: gridReady ? 1 : 0,
    };
    scheduler.wake();
  };

  const releasePointer = () => {
    pointerInside = false;
    state = { ...state, mixTarget: 0 };
    scheduler.wake();
  };

  hoverArea?.addEventListener("pointerenter", followPointer);
  hoverArea?.addEventListener("pointermove", followPointer);
  hoverArea?.addEventListener("pointerleave", releasePointer);

  return {
    stop: () => {
      stopped = true;
      hoverArea?.removeEventListener("pointerenter", followPointer);
      hoverArea?.removeEventListener("pointermove", followPointer);
      hoverArea?.removeEventListener("pointerleave", releasePointer);
      scheduler.stop();
      renderer.dispose();
    },
  };
}

export type HeroPlayer = NonNullable<ReturnType<typeof startHeroPlayer>>;
