import { useEffect, useState } from "react";
import { activeSection } from "@/lib/activeSection";

const readingLine = { rootMargin: "100000px 0px -60% 0px" };

export function useActiveSection(sections: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const reached = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reached.add(target.id);
        else reached.delete(target.id);
      }
      setActive(activeSection(sections, reached));
    }, readingLine);
    for (const section of sections) {
      const element = document.getElementById(section);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  return active;
}
