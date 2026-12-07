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
  const countedPathname = useRef(pathname);

  useEffect(() => {
    if (countedPathname.current === pathname) return;
    countedPathname.current = pathname;
    countClientNavigation(window.goatcounter, window.location.pathname);
  }, [pathname]);

  return <Script src="https://gc.zgo.at/count.js" data-goatcounter={endpoint} strategy="afterInteractive" async />;
}
