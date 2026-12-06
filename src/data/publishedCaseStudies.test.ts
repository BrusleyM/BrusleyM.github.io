import assert from "node:assert/strict";
import { test } from "node:test";
import { caseStudies, type CaseStudy } from "./caseStudies.ts";
import { projects } from "./content.ts";
import { caseStudyHref, caseStudyRouteParams, findNextPublished, publishedCaseStudies, selectPublished } from "./publishedCaseStudies.ts";

const studyWithStatus = (status: CaseStudy["status"]): CaseStudy => ({
  ...caseStudies["neoxr-ar-showroom"]!,
  status,
});

test("every case study entry belongs to a known project", () => {
  const slugs = new Set<string>(projects.map((project) => project.slug));
  for (const slug of Object.keys(caseStudies)) assert.ok(slugs.has(slug), slug);
});

test("every published project resolves to a case study with its own slug", () => {
  assert.ok(publishedCaseStudies.length > 0);
  for (const { project, study } of publishedCaseStudies) {
    assert.equal(caseStudies[project.slug], study);
    assert.equal(study.status, "published");
  }
});

test("selecting published case studies fails for an entry without a project", () => {
  const orphan = { "no-such-project": studyWithStatus("published") };
  assert.throws(() => selectPublished(projects, orphan), /no-such-project/);
});

test("published case studies follow the project order", () => {
  const all = {
    framework: studyWithStatus("published"),
    "neoxr-ar-showroom": studyWithStatus("published"),
    "ping-pong-vr": studyWithStatus("draft"),
  };
  const slugs = selectPublished(projects, all).map((entry) => entry.project.slug);
  assert.deepEqual(slugs, ["neoxr-ar-showroom", "framework"]);
});

test("the next project is the following published one and the last has none", () => {
  const all = {
    "neoxr-ar-showroom": studyWithStatus("published"),
    framework: studyWithStatus("published"),
  };
  const published = selectPublished(projects, all);
  assert.equal(findNextPublished(published, "neoxr-ar-showroom")?.project.slug, "framework");
  assert.equal(findNextPublished(published, "framework"), undefined);
  assert.equal(findNextPublished(published, "ping-pong-vr"), undefined);
});

test("every link built for a published case study or its next project is a statically generated route", () => {
  const generatedRoutes = new Set(caseStudyRouteParams().map(({ slug }) => `/projects/${slug}/`));
  assert.ok(generatedRoutes.size > 0);
  for (const { project } of publishedCaseStudies) {
    assert.ok(generatedRoutes.has(caseStudyHref(project.slug)), project.slug);
    const next = findNextPublished(publishedCaseStudies, project.slug);
    if (next) assert.ok(generatedRoutes.has(caseStudyHref(next.project.slug)), next.project.slug);
  }
});

test("a case study href is the project route with a trailing slash", () => {
  assert.equal(caseStudyHref("framework"), "/projects/framework/");
});
