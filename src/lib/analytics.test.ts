import assert from "node:assert/strict";
import test from "node:test";
import { analyticsEndpointFor, countClientNavigation, trackedClick } from "./analytics.ts";

const endpoint = "https://stats.example/count";

test("analytics loads only in a production build with an endpoint configured", () => {
  assert.equal(analyticsEndpointFor(endpoint, "production"), endpoint);
  assert.equal(analyticsEndpointFor(endpoint, "development"), null);
  assert.equal(analyticsEndpointFor("", "production"), null);
});

function recordingCounter() {
  const calls: unknown[] = [];
  return { calls, counter: { bind_events: () => calls.push("bind"), count: (visit: object) => calls.push(visit) } };
}

test("a client navigation binds the new page's click events and counts it without the arrival referrer", () => {
  const { calls, counter } = recordingCounter();
  assert.equal(countClientNavigation(counter, "/", "/projects/example/"), "/projects/example/");
  assert.deepEqual(calls, ["bind", { path: "/projects/example/", referrer: "" }]);
});

test("the landing page and a repeated path are left uncounted", () => {
  const { calls, counter } = recordingCounter();
  assert.equal(countClientNavigation(counter, null, "/"), "/");
  assert.equal(countClientNavigation(counter, "/", "/"), "/");
  assert.deepEqual(calls, []);
});

test("a navigation before the script has loaded is not counted", () => {
  assert.equal(countClientNavigation(undefined, "/", "/projects/example/"), "/projects/example/");
  assert.equal(countClientNavigation({}, "/", "/projects/example/"), "/projects/example/");
});

test("a tracked click carries its stable event name", () => {
  assert.deepEqual(trackedClick("cvDownload"), { "data-goatcounter-click": "cv-download" });
  assert.deepEqual(trackedClick("linkedin"), { "data-goatcounter-click": "linkedin-click" });
});
