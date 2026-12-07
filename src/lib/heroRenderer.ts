import { isSameFrame, visibleFrame, type PlayerState, type VisibleFrame } from "./heroPlayerState.ts";

export type HeroRenderer = {
  attachGrid: (grid: ImageBitmap[][]) => void;
  attachBurst: (frames: ImageBitmap[], width: number, height: number, spinWidth: number) => boolean;
  render: (state: PlayerState) => void;
  dispose: () => void;
};

export function createHeroRenderer(
  canvas: HTMLCanvasElement,
  size: number,
  idleFrames: ImageBitmap[],
  burstCanvas: HTMLCanvasElement | null = null,
): HeroRenderer | null {
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const burstContext = burstCanvas?.getContext("2d") ?? null;

  let grid: ImageBitmap[][] | null = null;
  let burst: ImageBitmap[] = [];
  let lastDrawn: VisibleFrame | null = null;
  let spinArea = { inset: 0, side: 0 };

  const drawBurstFrame = (index: number) => {
    const bitmap = burst[index];
    if (!bitmap || !burstContext || !burstCanvas) return;
    burstContext.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    burstContext.drawImage(bitmap, 0, 0, burstCanvas.width, burstCanvas.height);
  };

  const drawBlend = (spinFrame: ImageBitmap, explosionFrame: ImageBitmap, explosionWeight: number) => {
    const { inset, side } = spinArea;
    context.clearRect(0, 0, size, size);
    context.globalAlpha = 1 - explosionWeight;
    context.drawImage(spinFrame, 0, 0, size, size);
    context.globalCompositeOperation = "lighter";
    context.globalAlpha = explosionWeight;
    context.drawImage(explosionFrame, inset, inset, side, side, 0, 0, size, size);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  };

  return {
    attachGrid: (frames) => {
      grid = frames;
    },
    attachBurst: (frames, width, height, spinWidth) => {
      burst = frames;
      spinArea = { inset: (width - spinWidth) / 2, side: spinWidth };
      if (!burstCanvas || !burstContext) return false;
      burstCanvas.width = width;
      burstCanvas.height = height;
      return true;
    },
    render: (state) => {
      const next = visibleFrame(state);
      if (isSameFrame(lastDrawn, next)) return;
      if (next.source === "blend") {
        const spinFrame = idleFrames[next.idleIndex];
        if (!spinFrame || !burst[0]) return;
        lastDrawn = next;
        drawBlend(spinFrame, burst[0], next.explosionWeight);
        return;
      }
      if (next.source === "burst") {
        lastDrawn = next;
        drawBurstFrame(next.index);
        return;
      }
      const bitmap = next.source === "idle" ? idleFrames[next.index] : grid?.[next.pitch]?.[next.yaw];
      if (!bitmap) return;
      lastDrawn = next;
      context.drawImage(bitmap, 0, 0, size, size);
    },
    dispose: () => {
      for (const frame of idleFrames) frame.close();
      for (const row of grid ?? []) for (const frame of row) frame.close();
      for (const frame of burst) frame.close();
      burst = [];
      grid = null;
    },
  };
}
