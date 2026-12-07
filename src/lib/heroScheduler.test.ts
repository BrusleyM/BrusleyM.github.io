import assert from "node:assert/strict";
import test from "node:test";
import { createHeroScheduler } from "./heroScheduler.ts";

function onScreenBrowser() {
  const frames: FrameRequestCallback[] = [];
  let intervalTask: (() => void) | null = null;
  let reportVisibility: (isIntersecting: boolean) => void = () => {};
  Object.assign(globalThis, {
    window: {
      setInterval: (task: () => void) => {
        intervalTask = task;
        return 1;
      },
      clearInterval: () => {
        intervalTask = null;
      },
    },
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
  return {
    paint: (timestamp: number) => frames.shift()?.(timestamp),
    pendingFrames: () => frames.length,
    elapseInterval: () => intervalTask?.(),
    scrollAway: () => reportVisibility(false),
    hasInterval: () => intervalTask !== null,
  };
}

test("the first frame after a rest counts no elapsed time", () => {
  const browser = onScreenBrowser();
  const elapsed: number[] = [];
  let framesWanted = 0;
  const scheduler = createHeroScheduler({
    visibilityTarget: {} as Element,
    beat: () => false,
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

test("a beat requests a frame only when it changed something", () => {
  const browser = onScreenBrowser();
  let changes = false;
  createHeroScheduler({ visibilityTarget: {} as Element, beat: () => changes, tick: () => false });
  browser.paint(0);
  browser.elapseInterval();
  assert.equal(browser.pendingFrames(), 0);
  changes = true;
  browser.elapseInterval();
  assert.equal(browser.pendingFrames(), 1);
});

test("beats stop while the hero is off screen", () => {
  const browser = onScreenBrowser();
  createHeroScheduler({ visibilityTarget: {} as Element, beat: () => true, tick: () => false });
  assert.equal(browser.hasInterval(), true);
  browser.scrollAway();
  assert.equal(browser.hasInterval(), false);
});
