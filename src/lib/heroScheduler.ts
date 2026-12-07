import { heroMotion } from "./heroConfig.ts";

export type HeroScheduler = {
  wake: () => void;
  stop: () => void;
  isRunnable: () => boolean;
};

type SchedulerOptions = {
  visibilityTarget: Element;
  beat: () => boolean;
  tick: (elapsedSeconds: number) => boolean;
};

export function createHeroScheduler({ visibilityTarget, beat, tick }: SchedulerOptions): HeroScheduler {
  let onScreen = false;
  let animationFrame = 0;
  let idleTimer = 0;
  let lastTimestamp: number | null = null;

  const runnable = () => onScreen && document.visibilityState === "visible";

  const frame = (timestamp: number) => {
    animationFrame = 0;
    const elapsed = lastTimestamp === null ? 0 : (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    if (tick(elapsed) && runnable()) animationFrame = requestAnimationFrame(frame);
    else lastTimestamp = null;
  };

  const wake = () => {
    if (!runnable() || animationFrame) return;
    animationFrame = requestAnimationFrame(frame);
  };

  const pause = () => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    lastTimestamp = null;
  };

  const playNextBeat = () => {
    if (beat()) wake();
  };

  const synchronize = () => {
    if (runnable()) {
      if (!idleTimer) idleTimer = window.setInterval(playNextBeat, 1000 / heroMotion.idleFramesPerSecond);
      wake();
      return;
    }
    window.clearInterval(idleTimer);
    idleTimer = 0;
    pause();
  };

  const observer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    synchronize();
  });

  observer.observe(visibilityTarget);
  document.addEventListener("visibilitychange", synchronize);

  return {
    wake,
    isRunnable: runnable,
    stop: () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", synchronize);
      window.clearInterval(idleTimer);
      idleTimer = 0;
      pause();
    },
  };
}
