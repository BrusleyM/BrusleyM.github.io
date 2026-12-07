import assert from "node:assert/strict";
import test from "node:test";
import { initialPlayerState, steerPlayer, type PlayerState } from "./heroPlayerState.ts";
import { createHeroRenderer } from "./heroRenderer.ts";
import { testConfig } from "./testConfig.ts";

function bitmapNamed(name: string) {
  return { name, close: () => {} } as unknown as ImageBitmap;
}

function recordingRenderer({ withGrid = true } = {}) {
  const draws: { name: string; alpha: number }[] = [];
  const composites: { operation: string; source: number[] }[] = [];
  const context = {
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    clearRect: () => {},
    drawImage: (bitmap: { name: string }, ...area: number[]) => {
      draws.push({ name: bitmap.name, alpha: context.globalAlpha });
      composites.push({ operation: context.globalCompositeOperation, source: area.length > 4 ? area.slice(0, 4) : [] });
    },
  };
  const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  const idle = Array.from({ length: testConfig.idleFrames }, (_, index) => bitmapNamed(`idle ${index}`));
  const burstCanvas = { width: 0, height: 0, getContext: () => ({ clearRect: () => {}, drawImage: () => {} }) };
  const renderer = createHeroRenderer(canvas, 64, idle, burstCanvas as unknown as HTMLCanvasElement);
  if (!renderer) throw new Error("the renderer needs a context");
  const grid = Array.from({ length: testConfig.gridPitch }, (_, pitch) =>
    Array.from({ length: testConfig.gridYaw }, (_, yaw) => bitmapNamed(`grid ${pitch} ${yaw}`)),
  );
  if (withGrid) renderer.attachGrid(grid);
  return { renderer, draws, composites, context, grid };
}

function steeredTo(yaw: number, pitch: number): PlayerState {
  return { ...steerPlayer(testConfig, initialPlayerState(testConfig), { yaw: 8, pitch: 4 }), position: { yaw, pitch } };
}

test("any position between frames is drawn as the single nearest fully opaque frame", () => {
  const { renderer, draws } = recordingRenderer();
  renderer.render(steeredTo(3.4, 1.6));
  assert.deepEqual(draws, [{ name: "grid 2 3", alpha: 1 }]);
});

test("easing within one frame does not redraw it", () => {
  const { renderer, draws } = recordingRenderer();
  renderer.render(steeredTo(3.1, 2));
  renderer.render(steeredTo(3.4, 2));
  assert.equal(draws.length, 1);
});

test("an idle player draws exactly its idle frame", () => {
  const { renderer, draws } = recordingRenderer();
  renderer.render(initialPlayerState(testConfig));
  assert.deepEqual(draws, [{ name: "idle 30", alpha: 1 }]);
});

test("a grid frame asked for before the grid arrives is drawn once it does", () => {
  const { renderer, draws, grid } = recordingRenderer({ withGrid: false });
  renderer.render(steeredTo(3, 2));
  assert.equal(draws.length, 0);
  renderer.attachGrid(grid);
  renderer.render(steeredTo(3, 2));
  assert.deepEqual(draws, [{ name: "grid 2 3", alpha: 1 }]);
});

test("a blend adds the handoff frame and the matching part of the first explosion frame at complementary strengths", () => {
  const { renderer, draws, composites, context } = recordingRenderer();
  renderer.attachBurst([bitmapNamed("burst 0")], 672, 672, 640);
  const burst = { from: 5, to: 5, frames: 1, seconds: 0, openFrame: null, explosionWeight: 0.25 };
  renderer.render({ ...initialPlayerState(testConfig), idleFrame: 5, burst });
  assert.deepEqual(draws, [
    { name: "idle 5", alpha: 0.75 },
    { name: "burst 0", alpha: 0.25 },
  ]);
  assert.deepEqual(composites, [
    { operation: "source-over", source: [] },
    { operation: "lighter", source: [16, 16, 640, 640] },
  ]);
  assert.deepEqual([context.globalAlpha, context.globalCompositeOperation], [1, "source-over"]);
});

test("the spin frame that follows a blend is drawn once and fully opaque", () => {
  const { renderer, draws, composites } = recordingRenderer();
  renderer.attachBurst([bitmapNamed("burst 0")], 672, 672, 640);
  const burst = { from: 5, to: 5, frames: 1, seconds: 0, openFrame: 0, explosionWeight: 0.25 };
  const blending = { ...initialPlayerState(testConfig), idleFrame: 5, burst };
  renderer.render(blending);
  renderer.render(blending);
  renderer.render({ ...blending, burst: null });
  assert.deepEqual(draws.slice(2), [{ name: "idle 5", alpha: 1 }]);
  assert.equal(composites.at(-1)?.operation, "source-over");
});
