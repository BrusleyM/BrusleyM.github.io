import assert from "node:assert/strict";
import { test } from "node:test";
import { activeSection } from "./activeSection.ts";

const page = ["home", "about", "contact"];

test("the active section is the furthest one down the page that the reader has reached", () => {
  assert.equal(activeSection(page, new Set(["about", "home"])), "about");
});

test("scrolling back above a section hands the line to the one before it", () => {
  assert.equal(activeSection(page, new Set(["home"])), "home");
});

test("a page without any of the sections has no active link", () => {
  assert.equal(activeSection(page, new Set()), null);
});
