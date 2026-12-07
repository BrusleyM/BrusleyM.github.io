import assert from "node:assert/strict";
import test from "node:test";
import { createHeroScheduler } from "./heroScheduler.ts";

function onScreenBrowser() {
  const frames: FrameRequestCallback[] = [];
  Object.assign(globalThis, {
    window: { setInterval: () => 1, clearInterval: () => {} },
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
  return { paint: (timestamp: number) => frames.shift()?.(timestamp) };
}

test("the first frame after a rest counts no elapsed time", () => {
  const browser = onScreenBrowser();
  const elapsed: number[] = [];
  let framesWanted = 0;
  const scheduler = createHeroScheduler({
    visibilityTarget: {} as Element,
    beat: () => {},
    tick: (seconds) => {
      elapsed.push(seconds);
      framesWanted -= 1;
      return framesWanted > 0;
    },
  });
  browser.paint(1000);
  framesWanted = 2;
  scheduler.wake();
  browser.paint(1100);
  browser.paint(1116);
  assert.deepEqual(elapsed, [0, 0, 0.016]);
});
