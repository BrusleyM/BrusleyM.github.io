import {
  advanceBurst,
  advancePlayerState,
  beatPlayer,
  burstPhase,
  initialPlayerState,
  isEasing,
  isSameFrame,
  isSidewaysDrag,
  isTap,
  releasePlayer,
  startBurst,
  steerPlayer,
  visibleFrame,
  type PlayerState,
} from "./heroPlayerState.ts";
import type { HeroSequenceConfig } from "./heroConfig.ts";
import { closeBitmaps, type Burst } from "./heroFrameLoader.ts";
import { createHeroRenderer } from "./heroRenderer.ts";
import { createHeroScheduler } from "./heroScheduler.ts";
import { pointerToGridPosition } from "./heroSequence.ts";

export type HeroPlayerOptions = {
  canvas: HTMLCanvasElement;
  coreArea: Element | null;
  config: HeroSequenceConfig;
  renderSize: number;
  idleFrames: ImageBitmap[];
  loadGridFrames: (() => Promise<ImageBitmap[][] | null>) | null;
  burstCanvas: HTMLCanvasElement | null;
  loadBurst: (() => Promise<Burst | null>) | null;
  onBurstChange?: (bursting: boolean) => void;
};

export function startHeroPlayer(options: HeroPlayerOptions) {
  const { canvas, coreArea, config, renderSize, idleFrames, loadGridFrames, burstCanvas, loadBurst, onBurstChange } = options;
  const renderer = createHeroRenderer(canvas, renderSize, idleFrames, burstCanvas);
  if (!renderer) {
    closeBitmaps(idleFrames);
    return null;
  }

  let state: PlayerState = initialPlayerState(config);
  let pressedAt: { x: number; y: number } | null = null;
  let gridRequested = false;
  let gridReady = false;
  let stopped = false;
  let clickedAt: { x: number; y: number } | null = null;
  let explosion: Burst["manifest"] | null = null;
  let burstRequested = false;
  let burstWanted = false;
  let burstFailed = false;
  let shownPhase: ReturnType<typeof burstPhase> = null;
  renderer.render(state);

  const showBurstPhase = () => {
    const phase = burstPhase(state);
    if (phase === shownPhase) return;
    if ((phase === null) !== (shownPhase === null)) onBurstChange?.(phase !== null);
    shownPhase = phase;
    if (phase) coreArea?.setAttribute("data-burst", phase);
    else coreArea?.removeAttribute("data-burst");
  };

  const scheduler = createHeroScheduler({
    visibilityTarget: canvas,
    beat: () => {
      const previous = visibleFrame(state);
      state = beatPlayer(config, state);
      return !isSameFrame(previous, visibleFrame(state));
    },
    tick: (elapsedSeconds) => {
      state = advanceBurst(advancePlayerState(state, elapsedSeconds), elapsedSeconds);
      renderer.render(state);
      showBurstPhase();
      return isEasing(state) || state.burst !== null;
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
    scheduler.wake();
  };

  const takeApart = () => {
    if (!explosion) return;
    state = startBurst(config, state, explosion);
    renderer.render(state);
    showBurstPhase();
    scheduler.wake();
  };

  const requestBurst = async () => {
    if (!loadBurst || burstRequested || (burstFailed && !burstWanted)) return;
    burstRequested = true;
    const burst = await loadBurst();
    if (!burst) {
      burstFailed = true;
      burstRequested = false;
      burstWanted = false;
      return;
    }
    if (stopped) {
      closeBitmaps(burst.frames);
      return;
    }
    if (!renderer.attachBurst(burst.frames, burst.manifest.width, burst.manifest.height, config.width)) return;
    explosion = burst.manifest;
    if (burstWanted && scheduler.isRunnable()) takeApart();
    burstWanted = false;
  };

  const clickCore = (event: Event) => {
    const click = event as MouseEvent;
    const dragged = click.detail !== 0 && clickedAt !== null && !isTap(click.clientX - clickedAt.x, click.clientY - clickedAt.y);
    if (dragged || state.burst) return;
    if (explosion) {
      takeApart();
      return;
    }
    burstWanted = true;
    void requestBurst();
  };

  const prepareBurst = (event: Event) => {
    const { pointerType } = event as PointerEvent;
    if (pointerType !== "touch" && pointerType !== "pen") void requestBurst();
  };

  const followPointer = (event: Event) => {
    const pointer = event as PointerEvent;
    if (state.burst) return;
    if (pressedAt && !isSidewaysDrag(pointer.clientX - pressedAt.x, pointer.clientY - pressedAt.y)) return;
    pressedAt = null;
    void requestGrid();
    if (!gridReady) return;
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
    const target = pointerToGridPosition(
      config,
      ((pointer.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((pointer.clientY - bounds.top) / bounds.height) * 2 - 1,
    );
    state = steerPlayer(config, state, target);
    scheduler.wake();
  };

  const releasePointer = () => {
    pressedAt = null;
    state = releasePlayer(config, state);
    scheduler.wake();
  };

  const rememberPress = (event: Event) => {
    const pointer = event as PointerEvent;
    clickedAt = { x: pointer.clientX, y: pointer.clientY };
    if (pointer.pointerType !== "mouse") pressedAt = { x: pointer.clientX, y: pointer.clientY };
  };

  const releaseLiftedPointer = (event: Event) => {
    if ((event as PointerEvent).pointerType !== "mouse") releasePointer();
  };

  const pointerListeners = [
    ["pointerenter", prepareBurst],
    ["focusin", prepareBurst],
    ["pointerdown", rememberPress],
    ["click", clickCore],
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
      coreArea?.removeAttribute("data-burst");
    },
  };
}

export type HeroPlayer = NonNullable<ReturnType<typeof startHeroPlayer>>;
