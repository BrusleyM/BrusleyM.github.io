import { useEffect, useState } from "react";
import { activeSection } from "@/lib/activeSection";

const readingLine = { rootMargin: "100000px 0px -60% 0px" };

export function useActiveSection(sections: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const reached = new Set<string>();
    let atPageEnd = false;
    const update = () => setActive(activeSection(sections, reached, atPageEnd));
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reached.add(target.id);
        else reached.delete(target.id);
      }
      update();
    }, readingLine);
    const pageEnd = new IntersectionObserver(
      (entries) => {
        atPageEnd = entries[entries.length - 1].intersectionRatio >= 0.99;
        update();
      },
      { threshold: 0.99 },
    );
    const footer = document.querySelector("footer");
    if (footer) pageEnd.observe(footer);
    for (const section of sections) {
      const element = document.getElementById(section);
      if (element) observer.observe(element);
    }
    return () => {
      observer.disconnect();
      pageEnd.disconnect();
    };
  }, [sections]);

  return active;
}
