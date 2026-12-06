import { coarsePointerQuery, heroLimits, hoverCapableQuery, reducedMotionQuery } from "./heroConfig.ts";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function deviceCanPlaySequence() {
  if (matchMedia(reducedMotionQuery).matches) return false;
  const hints = navigator as NavigatorHints;
  if (hints.connection?.saveData) return false;
  const narrowTouch = matchMedia(coarsePointerQuery).matches && window.innerWidth < heroLimits.narrowTouchWidth;
  const lowMemory = (hints.deviceMemory ?? Infinity) <= heroLimits.lowMemoryGigabytes;
  return !(narrowTouch && lowMemory);
}

export function deviceCanTrackHover() {
  return matchMedia(hoverCapableQuery).matches;
}

export function watchReducedMotion(onReduced: () => void) {
  const query = matchMedia(reducedMotionQuery);
  const listener = () => {
    if (query.matches) onReduced();
  };
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
