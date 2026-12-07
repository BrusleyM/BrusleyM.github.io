import { heroMotion } from "./heroConfig.ts";

export type HeroScheduler = {
  wake: () => void;
  stop: () => void;
};

type SchedulerOptions = {
  visibilityTarget: Element;
  tick: (elapsedSeconds: number) => boolean;
};

export function createHeroScheduler({ visibilityTarget, tick }: SchedulerOptions): HeroScheduler {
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

  const synchronize = () => {
    if (runnable()) {
      if (!idleTimer) idleTimer = window.setInterval(wake, 1000 / heroMotion.idleFramesPerSecond);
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
    stop: () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", synchronize);
      window.clearInterval(idleTimer);
      idleTimer = 0;
      pause();
    },
  };
}
