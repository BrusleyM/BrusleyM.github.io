"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";
import { countClientNavigation, type Counter } from "@/lib/analytics";

declare global {
  interface Window {
    goatcounter?: Counter;
  }
}

export function Analytics({ endpoint }: { endpoint: string }) {
  const pathname = usePathname();
  const countedPath = useRef<string | null>(null);

  useEffect(() => {
    countedPath.current = countClientNavigation(window.goatcounter, countedPath.current, window.location.pathname);
  }, [pathname]);

  return <Script src="https://gc.zgo.at/count.js" data-goatcounter={endpoint} strategy="afterInteractive" async />;
}
