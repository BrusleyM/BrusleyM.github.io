import assert from "node:assert/strict";
import test from "node:test";
import { initialPlayerState, steerPlayer, type PlayerState } from "./heroPlayerState.ts";
import { createHeroRenderer } from "./heroRenderer.ts";
import { testConfig } from "./testConfig.ts";

function bitmapNamed(name: string) {
  return { name, close: () => {} } as unknown as ImageBitmap;
}

function recordingRenderer() {
  const draws: { name: string; alpha: number }[] = [];
  const context = {
    globalAlpha: 1,
    drawImage: (bitmap: { name: string }) => draws.push({ name: bitmap.name, alpha: context.globalAlpha }),
  };
  const canvas = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  const idle = Array.from({ length: testConfig.idleFrames }, (_, index) => bitmapNamed(`idle ${index}`));
  const renderer = createHeroRenderer(canvas, 64, idle);
  if (!renderer) throw new Error("the renderer needs a context");
  renderer.attachGrid(
    Array.from({ length: testConfig.gridPitch }, (_, pitch) =>
      Array.from({ length: testConfig.gridYaw }, (_, yaw) => bitmapNamed(`grid ${pitch} ${yaw}`)),
    ),
  );
  return { renderer, draws };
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
