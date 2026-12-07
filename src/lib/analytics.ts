import { site } from "../data/site.ts";

const eventNames = { cvDownload: "cv-download", linkedin: "linkedin-click" } as const;

export type Counter = {
  bind_events?: () => void;
  count?: (visit: { path: string; referrer: string }) => void;
};

export function analyticsEndpointFor(endpoint: string, environment: string | undefined) {
  return endpoint && environment === "production" ? endpoint : null;
}

export const analyticsEndpoint = analyticsEndpointFor(site.analyticsEndpoint, process.env.NODE_ENV);

export function countClientNavigation(counter: Counter | undefined, countedPath: string | null, path: string) {
  if (countedPath !== null && countedPath !== path) {
    counter?.bind_events?.();
    counter?.count?.({ path, referrer: "" });
  }
  return path;
}

export function trackedClick(event: keyof typeof eventNames) {
  return { "data-goatcounter-click": eventNames[event] };
}
