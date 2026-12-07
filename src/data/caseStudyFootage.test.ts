import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { caseStudies } from "./caseStudies.ts";

test("every case study clip and poster is committed under public", () => {
  const clips = Object.values(caseStudies).flatMap((study) => study?.footage?.clips ?? []);
  assert.ok(clips.length > 0);
  for (const file of clips.flatMap((clip) => [clip.src, clip.poster])) {
    assert.ok(existsSync(`public${file}`), `missing public${file}`);
  }
});

