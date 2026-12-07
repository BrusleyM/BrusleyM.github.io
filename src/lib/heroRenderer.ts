import { isSameFrame, visibleFrame, type PlayerState, type VisibleFrame } from "./heroPlayerState.ts";

export type HeroRenderer = {
  attachGrid: (grid: ImageBitmap[][]) => void;
  render: (state: PlayerState) => void;
  dispose: () => void;
};

export function createHeroRenderer(canvas: HTMLCanvasElement, size: number, idleFrames: ImageBitmap[]): HeroRenderer | null {
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  let grid: ImageBitmap[][] | null = null;
  let lastDrawn: VisibleFrame | null = null;

  return {
    attachGrid: (frames) => {
      grid = frames;
    },
    render: (state) => {
      const next = visibleFrame(state);
      if (isSameFrame(lastDrawn, next)) return;
      const bitmap = next.source === "idle" ? idleFrames[next.index] : grid?.[next.pitch]?.[next.yaw];
      if (!bitmap) return;
      lastDrawn = next;
      context.drawImage(bitmap, 0, 0, size, size);
    },
    dispose: () => {
      for (const frame of idleFrames) frame.close();
      for (const row of grid ?? []) for (const frame of row) frame.close();
      grid = null;
    },
  };
}
