const eventNames = { cvDownload: "cv-download", linkedin: "linkedin-click" } as const;

export type Counter = {
  bind_events?: () => void;
  count?: (visit: { path: string }) => void;
};

export function analyticsEndpointFor(endpoint: string, environment: string | undefined) {
  return endpoint && environment === "production" ? endpoint : null;
}

export function countClientNavigation(counter: Counter | undefined, path: string) {
  counter?.bind_events?.();
  counter?.count?.({ path });
}

export function trackedClick(event: keyof typeof eventNames) {
  return { "data-goatcounter-click": eventNames[event] };
}
