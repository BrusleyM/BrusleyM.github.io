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
  let reportVisibility: (isIntersecting: boolean) => void = () => {};
  const burstChanges: boolean[] = [];
  let clock = 0;
  Object.assign(globalThis, {
    window: { setInterval: (task: () => void) => ((beat = task), 1), clearInterval: () => {} },
    document: { visibilityState: "visible", addEventListener: () => {}, removeEventListener: () => {} },
    requestAnimationFrame: (frame: FrameRequestCallback) => frames.push(frame),
    cancelAnimationFrame: () => {},
    IntersectionObserver: class {
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        reportVisibility = (isIntersecting) => report([{ isIntersecting }]);
      }
      observe() {
        reportVisibility(true);
      }
      disconnect() {}
    },
  });
  const draws: string[] = [];
  const canvas = {
    getContext: () => ({
      globalAlpha: 1,
      globalCompositeOperation: "source-over",
      clearRect: () => {},
      drawImage: (bitmap: { name: string }) => draws.push(bitmap.name),
    }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  };
  const coreArea = new EventTarget() as unknown as Element;
  const idleFrames = Array.from({ length: testConfig.idleFrames }, (_, index) => bitmapNamed(`idle ${index}`));
  const grid = Array.from({ length: testConfig.gridPitch }, () =>
    Array.from({ length: testConfig.gridYaw }, (_, yaw) => bitmapNamed(`grid ${yaw}`)),
  );
  let gridLoads = 0;
  let burstLoads = 0;
  const burstDraws: string[] = [];
  const attributes = new Map<string, string>();
  Object.assign(coreArea, {
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
  });
  const burstCanvas = { getContext: () => ({ clearRect: () => {}, drawImage: (bitmap: { name: string }) => burstDraws.push(bitmap.name) }) };
  startHeroPlayer({
    canvas: canvas as unknown as HTMLCanvasElement,
    coreArea,
    config: testConfig,
    renderSize: 64,
    idleFrames,
    loadGridFrames: async () => {
      gridLoads += 1;
      return grid;
    },
    burstCanvas: burstCanvas as unknown as HTMLCanvasElement,
    onBurstChange: (bursting) => burstChanges.push(bursting),
    loadBurst: async () => {
      burstLoads += 1;
      const frames = Array.from({ length: 4 }, (_, index) => bitmapNamed(`burst ${index}`));
      return { manifest: { width: 8, height: 6, frames: 4, idleFrame: 30 }, frames };
    },
  });
  const paint = () => {
    for (let count = 0; count < 600 && frames.length > 0; count += 1) frames.shift()?.((clock += 16));
  };
  return {
    draws,
    gridLoads: () => gridLoads,
    burstLoads: () => burstLoads,
    burstDraws,
    burstChanges,
    scrollAway: () => reportVisibility(false),
    send: (type: string, pointerType: string) => coreArea.dispatchEvent(Object.assign(new Event(type), { pointerType })),
    phase: () => attributes.get("data-burst") ?? null,
    click: async (detail: number, clientX = 100, clientY = 50) => {
      coreArea.dispatchEvent(Object.assign(new Event("click"), { detail, clientX, clientY }));
      await new Promise((resolve) => setImmediate(resolve));
      paint();
    },
    pointer: async (type: string, pointerType: string, clientX = 100, clientY = 50) => {
      coreArea.dispatchEvent(Object.assign(new Event(type), { pointerType, clientX, clientY }));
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

test("dragging a finger sideways turns the core and lifting resumes the spin", async () => {
  const core = playingCore();
  await core.pointer("pointerdown", "touch", 40, 50);
  await core.pointer("pointermove", "touch");
  await core.pointer("pointermove", "touch");
  assert.equal(core.draws.at(-1), "grid 8");
  await core.pointer("pointerup", "touch");
  core.spin();
  assert.equal(core.draws.at(-1), "idle 58");
});

test("a vertical swipe that starts on the core scrolls without loading the pointer frames", async () => {
  const core = playingCore();
  await core.pointer("pointerdown", "touch", 50, 50);
  await core.pointer("pointermove", "touch", 53, 20);
  await core.pointer("pointercancel", "touch", 53, 20);
  assert.equal(core.gridLoads(), 0);
  core.spin();
  assert.equal(core.draws.at(-1), "idle 31");
});

test("releasing a mouse button keeps the core following the mouse", async () => {
  const core = playingCore();
  await core.pointer("pointermove", "mouse");
  await core.pointer("pointermove", "mouse");
  await core.pointer("pointerup", "mouse");
  core.spin();
  assert.equal(core.draws.at(-1), "grid 8");
});

test("a mouse leaving the core resumes the spin from the pose on screen", async () => {
  const core = playingCore();
  await core.pointer("pointermove", "mouse");
  await core.pointer("pointermove", "mouse");
  await core.pointer("pointerleave", "mouse");
  core.spin();
  assert.equal(core.draws.at(-1), "idle 58");
});

test("frames that arrive after the pointer stopped do not turn the core", async () => {
  const core = playingCore();
  await core.pointer("pointermove", "mouse");
  core.spin();
  assert.equal(core.draws.at(-1), "idle 31");
});

test("a keyboard click takes the core apart, closes it again and resumes the spin", async () => {
  const core = playingCore();
  await core.pointer("pointerdown", "mouse", 100, 50);
  await core.click(0, 0, 0);
  assert.deepEqual(core.burstDraws, ["burst 0", "burst 1", "burst 2", "burst 3", "burst 2", "burst 1", "burst 0"]);
  assert.equal(core.phase(), null);
  core.spin();
  assert.equal(core.draws.at(-1), "idle 31");
});

test("a click that ends a drag does not take the core apart", async () => {
  const core = playingCore();
  await core.pointer("pointerdown", "mouse", 20, 50);
  await core.click(1, 90, 50);
  assert.deepEqual(core.burstDraws, []);
});

test("a tap loads the explosion frames once and plays them", async () => {
  const core = playingCore();
  core.send("pointerenter", "mouse");
  core.send("focusin", "mouse");
  await core.click(1);
  assert.equal(core.burstLoads(), 1);
  assert.equal(core.burstDraws.length, 7);
});

test("a touch that only scrolls past the core loads no explosion frames", async () => {
  const core = playingCore();
  await core.pointer("pointerenter", "touch", 50, 50);
  await core.pointer("pointerdown", "touch", 50, 50);
  await core.pointer("pointercancel", "touch", 53, 10);
  assert.equal(core.burstLoads(), 0);
});

test("frames that arrive while the core is off screen do not start an explosion", async () => {
  const core = playingCore();
  core.scrollAway();
  await core.click(0);
  assert.deepEqual(core.burstDraws, []);
  assert.equal(core.phase(), null);
});

test("the player says when an explosion starts and ends", async () => {
  const core = playingCore();
  await core.click(0);
  assert.deepEqual(core.burstChanges, [true, false]);
});
