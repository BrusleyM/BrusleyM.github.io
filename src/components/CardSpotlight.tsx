"use client";

import { useEffect } from "react";

export function CardSpotlight() {
  useEffect(() => {
    const aim = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>(".spotlight");
      if (!card) return;
      const { left, top } = card.getBoundingClientRect();
      card.style.setProperty("--pointer-x", `${event.clientX - left}px`);
      card.style.setProperty("--pointer-y", `${event.clientY - top}px`);
    };
    document.addEventListener("pointerover", aim, { passive: true });
    document.addEventListener("pointermove", aim, { passive: true });
    return () => {
      document.removeEventListener("pointerover", aim);
      document.removeEventListener("pointermove", aim);
    };
  }, []);

  return null;
}
