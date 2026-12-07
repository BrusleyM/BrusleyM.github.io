import assert from "node:assert/strict";
import test from "node:test";
import { startHeroPlayer } from "./heroPlayer.ts";
import { testConfig } from "./testConfig.ts";

function bitmapNamed(name: string) {
  return { name, close: () => {} } as unknown as ImageBitmap;
}

function playingCore() {
  const frames: FrameRequestCallback[] = [];
  let beat = () => {};
  let clock = 0;
  Object.assign(globalThis, {
    window: { setInterval: (task: () => void) => ((beat = task), 1), clearInterval: () => {} },
    document: { visibilityState: "visible", addEventListener: () => {}, removeEventListener: () => {} },
    requestAnimationFrame: (frame: FrameRequestCallback) => frames.push(frame),
    cancelAnimationFrame: () => {},
    IntersectionObserver: class {
      report: (entries: { isIntersecting: boolean }[]) => void;
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        this.report = report;
      }
      observe() {
        this.report([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  });
  const draws: string[] = [];
  const canvas = {
    getContext: () => ({ drawImage: (bitmap: { name: string }) => draws.push(bitmap.name) }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  };
  const coreArea = new EventTarget() as unknown as Element;
  const idleFrames = Array.from({ length: testConfig.idleFrames }, (_, index) => bitmapNamed(`idle ${index}`));
  const grid = Array.from({ length: testConfig.gridPitch }, () =>
    Array.from({ length: testConfig.gridYaw }, (_, yaw) => bitmapNamed(`grid ${yaw}`)),
  );
  startHeroPlayer({
    canvas: canvas as unknown as HTMLCanvasElement,
    coreArea,
    config: testConfig,
    renderSize: 64,
    idleFrames,
    loadGridFrames: async () => grid,
  });
  const paint = () => {
    for (let count = 0; count < 600 && frames.length > 0; count += 1) frames.shift()?.((clock += 16));
  };
  return {
    draws,
    pointer: async (type: string, pointerType: string) => {
      coreArea.dispatchEvent(Object.assign(new Event(type), { pointerType, clientX: 100, clientY: 50 }));
      await new Promise((resolve) => setImmediate(resolve));
      paint();
    },
    spin: () => {
      beat();
      paint();
    },
  };
}

test("the canvas holds a frame as soon as the player has started", () => {
  assert.deepEqual(playingCore().draws, ["idle 30"]);
});

test("dragging a finger across the core turns it and lifting resumes the spin", async () => {
  const core = playingCore();
  await core.pointer("pointermove", "touch");
  assert.equal(core.draws.at(-1), "grid 8");
  await core.pointer("pointerup", "touch");
  core.spin();
  assert.match(core.draws.at(-1) ?? "", /^idle 5/);
});

test("releasing a mouse button keeps the core following the mouse", async () => {
  const core = playingCore();
  await core.pointer("pointermove", "mouse");
  await core.pointer("pointerup", "mouse");
  core.spin();
  assert.equal(core.draws.at(-1), "grid 8");
});

test("a pointer entering without moving leaves the core spinning", async () => {
  const core = playingCore();
  await core.pointer("pointerenter", "mouse");
  core.spin();
  assert.equal(core.draws.at(-1), "idle 31");
});
