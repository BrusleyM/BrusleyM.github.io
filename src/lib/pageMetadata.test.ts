import assert from "node:assert/strict";
import { test } from "node:test";
import { absoluteUrl, pageMetadata, titleFor } from "./pageMetadata.ts";

test("a page declares the same path as its canonical and share address", () => {
  const metadata = pageMetadata({ title: titleFor("Demo"), description: "Words.", path: "/projects/demo/" });

  assert.equal(metadata.alternates?.canonical, "/projects/demo/");
  assert.equal(metadata.openGraph?.url, "/projects/demo/");
  assert.equal(metadata.title, "Demo | Brusley Masemola");
});

test("addresses for crawlers are absolute and keep the trailing slash", () => {
  assert.equal(absoluteUrl("/projects/demo/"), "https://brusleym.github.io/projects/demo/");
});
