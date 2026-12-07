import { heroMotion, type HeroSequenceConfig } from "./heroConfig.ts";
import { describeFrame, needsRedraw, type DrawnFrame, type PlayerState } from "./heroPlayerState.ts";
import { blendLayers } from "./heroSequence.ts";

export type HeroRenderer = {
  attachGrid: (grid: ImageBitmap[][]) => void;
  render: (state: PlayerState) => void;
  dispose: () => void;
};

export function createHeroRenderer(
  canvas: HTMLCanvasElement,
  config: HeroSequenceConfig,
  size: number,
  idleFrames: ImageBitmap[],
): HeroRenderer | null {
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const compositeCanvas = document.createElement("canvas");
  compositeCanvas.width = size;
  compositeCanvas.height = size;
  const compositeContext = compositeCanvas.getContext("2d");
  if (!context || !compositeContext) return null;

  let grid: ImageBitmap[][] | null = null;
  let lastDrawn: DrawnFrame | null = null;

  const drawGridComposite = (state: PlayerState) => {
    if (!grid) return;
    compositeContext.clearRect(0, 0, size, size);
    for (const layer of blendLayers(config, state.position)) {
      compositeContext.globalAlpha = layer.alpha;
      compositeContext.drawImage(grid[layer.pitch][layer.yaw], 0, 0, size, size);
    }
    compositeContext.globalAlpha = 1;
  };

  return {
    attachGrid: (frames) => {
      grid = frames;
      lastDrawn = null;
    },
    render: (state) => {
      const next = describeFrame(config, state);
      if (!needsRedraw(lastDrawn, next)) return;
      lastDrawn = next;
      context.globalAlpha = 1;
      context.drawImage(idleFrames[next.idleIndex], 0, 0, size, size);
      if (!grid || state.mix <= heroMotion.settleEpsilon) return;
      drawGridComposite(state);
      context.globalAlpha = state.mix;
      context.drawImage(compositeCanvas, 0, 0, size, size);
      context.globalAlpha = 1;
    },
    dispose: () => {
      for (const frame of idleFrames) frame.close();
      for (const row of grid ?? []) for (const frame of row) frame.close();
      grid = null;
    },
  };
}
