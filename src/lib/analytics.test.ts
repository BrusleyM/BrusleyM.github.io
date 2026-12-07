import assert from "node:assert/strict";
import test from "node:test";
import { analyticsEndpointFor, countClientNavigation, trackedClick } from "./analytics.ts";

const endpoint = "https://stats.example/count";

test("analytics loads only in a production build with an endpoint configured", () => {
  assert.equal(analyticsEndpointFor(endpoint, "production"), endpoint);
  assert.equal(analyticsEndpointFor(endpoint, "development"), null);
  assert.equal(analyticsEndpointFor("", "production"), null);
});

test("a client navigation binds the new page's click events and counts its path", () => {
  const calls: unknown[] = [];
  countClientNavigation(
    { bind_events: () => calls.push("bind"), count: (visit) => calls.push(visit) },
    "/projects/example/",
  );
  assert.deepEqual(calls, ["bind", { path: "/projects/example/" }]);
});

test("a navigation before the script has loaded is left for the script to count", () => {
  assert.doesNotThrow(() => countClientNavigation(undefined, "/"));
  assert.doesNotThrow(() => countClientNavigation({}, "/"));
});

test("a tracked click carries its stable event name", () => {
  assert.deepEqual(trackedClick("cvDownload"), { "data-goatcounter-click": "cv-download" });
  assert.deepEqual(trackedClick("linkedin"), { "data-goatcounter-click": "linkedin-click" });
});
