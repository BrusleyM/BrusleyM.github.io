import assert from "node:assert/strict";
import test from "node:test";
import { startHeroPlayer } from "./heroPlayer.ts";
import { testConfig } from "./testConfig.ts";

test("the canvas holds a frame as soon as the player has started", () => {
  Object.assign(globalThis, {
    document: { visibilityState: "visible", addEventListener: () => {}, removeEventListener: () => {} },
    IntersectionObserver: class {
      observe() {}
      disconnect() {}
    },
  });
  const draws: ImageBitmap[] = [];
  const canvas = { getContext: () => ({ drawImage: (bitmap: ImageBitmap) => draws.push(bitmap) }) };
  const idleFrames = Array.from({ length: testConfig.idleFrames }, () => ({ close: () => {} }) as ImageBitmap);
  startHeroPlayer({
    canvas: canvas as unknown as HTMLCanvasElement,
    hoverArea: null,
    config: testConfig,
    renderSize: 64,
    idleFrames,
    loadGridFrames: null,
  });
  assert.deepEqual(draws, [idleFrames[30]]);
});
