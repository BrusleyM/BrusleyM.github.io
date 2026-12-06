import {
  approachGridPosition,
  approach,
  blendLayers,
  centreGridPosition,
  gridFramePath,
  heroSequence,
  idleFrameIndex,
  idleFramePath,
  pointerToGridPosition,
  type GridPosition,
} from "./heroSequence.ts";

export type GridFrames = HTMLImageElement[][];

export type CyanCorePlayer = {
  attachGrid: (grid: GridFrames) => void;
  stop: () => void;
};

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

const lowMemoryGigabytes = 4;
const narrowTouchWidth = 768;
const longestFrameSeconds = 0.1;
const hiddenMixThreshold = 0.005;

export function deviceCanPlaySequence() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const hints = navigator as NavigatorHints;
  if (hints.connection?.saveData) return false;
  const narrowTouch = matchMedia("(pointer: coarse)").matches && window.innerWidth < narrowTouchWidth;
  return !(narrowTouch && (hints.deviceMemory ?? Infinity) <= lowMemoryGigabytes);
}

async function loadImage(path: string) {
  const image = new Image();
  image.decoding = "async";
  image.src = path;
  await image.decode();
  return image;
}

export async function loadIdleFrames() {
  try {
    return await Promise.all(Array.from({ length: heroSequence.idleFrames }, (_, index) => loadImage(idleFramePath(index))));
  } catch {
    return null;
  }
}

export async function loadGridFrames(): Promise<GridFrames | null> {
  try {
    return await Promise.all(
      Array.from({ length: heroSequence.gridPitch }, (_, pitch) =>
        Promise.all(Array.from({ length: heroSequence.gridYaw }, (_, yaw) => loadImage(gridFramePath(pitch, yaw)))),
      ),
    );
  } catch {
    return null;
  }
}

export function startPlayer(canvas: HTMLCanvasElement, hoverArea: Element, idleFrames: HTMLImageElement[]): CyanCorePlayer {
  const context = canvas.getContext("2d");
  if (!context) return { attachGrid: () => {}, stop: () => {} };

  let grid: GridFrames | null = null;
  let position: GridPosition = centreGridPosition;
  let target: GridPosition = centreGridPosition;
  let mix = 0;
  let mixTarget = 0;
  let idleSeconds = 0;
  let lastTimestamp = 0;
  let animationFrame = 0;
  let onScreen = false;

  const draw = () => {
    context.globalAlpha = 1;
    context.drawImage(idleFrames[idleFrameIndex(idleSeconds)], 0, 0, canvas.width, canvas.height);
    if (!grid || mix < hiddenMixThreshold) return;
    for (const layer of blendLayers(position)) {
      context.globalAlpha = layer.alpha * mix;
      context.drawImage(grid[layer.pitch][layer.yaw], 0, 0, canvas.width, canvas.height);
    }
    context.globalAlpha = 1;
  };

  const tick = (timestamp: number) => {
    animationFrame = requestAnimationFrame(tick);
    const elapsed = Math.min((timestamp - lastTimestamp) / 1000, longestFrameSeconds);
    lastTimestamp = timestamp;
    idleSeconds += elapsed;
    position = approachGridPosition(position, target, elapsed);
    mix = approach(mix, mixTarget, heroSequence.mixRatePerSecond, elapsed);
    draw();
  };

  const synchronize = () => {
    const shouldRun = onScreen && document.visibilityState === "visible";
    if (shouldRun && !animationFrame) {
      lastTimestamp = performance.now();
      animationFrame = requestAnimationFrame(tick);
    } else if (!shouldRun && animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
  };

  const followPointer = (event: Event) => {
    const pointer = event as PointerEvent;
    if (pointer.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    target = pointerToGridPosition(
      ((pointer.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((pointer.clientY - bounds.top) / bounds.height) * 2 - 1,
    );
    mixTarget = grid ? 1 : 0;
  };

  const releasePointer = () => {
    mixTarget = 0;
  };

  const observer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    synchronize();
  });

  observer.observe(canvas);
  document.addEventListener("visibilitychange", synchronize);
  hoverArea.addEventListener("pointermove", followPointer);
  hoverArea.addEventListener("pointerleave", releasePointer);

  return {
    attachGrid: (frames) => {
      grid = frames;
    },
    stop: () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      observer.disconnect();
      document.removeEventListener("visibilitychange", synchronize);
      hoverArea.removeEventListener("pointermove", followPointer);
      hoverArea.removeEventListener("pointerleave", releasePointer);
    },
  };
}
