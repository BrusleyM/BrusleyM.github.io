import { RefObject, useEffect, useRef } from "react";

export function useSlidingLine(menu: RefObject<HTMLElement | null>, active: string | null) {
  const line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const links = menu.current;
    const indicator = line.current;
    if (!links || !indicator) return;
    const moveUnderActiveLink = () => {
      const link = links.querySelector<HTMLElement>("a.active");
      indicator.style.opacity = link ? "1" : "0";
      if (!link) return;
      indicator.style.width = `${link.offsetWidth}px`;
      indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    const resized = new ResizeObserver(moveUnderActiveLink);
    resized.observe(links);
    moveUnderActiveLink();
    const animateFromNowOn = requestAnimationFrame(() => {
      if (indicator.offsetWidth) indicator.classList.add("moves");
    });
    return () => {
      resized.disconnect();
      cancelAnimationFrame(animateFromNowOn);
    };
  }, [menu, active]);

  return line;
}
