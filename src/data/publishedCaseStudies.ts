import { caseStudies, type CaseStudy } from "./caseStudies.ts";
import { projects } from "./content.ts";

type Project = (typeof projects)[number];

export type PublishedCaseStudy = { project: Project; study: CaseStudy };

export function selectPublished(
  projectList: readonly Project[],
  studies: Partial<Record<string, CaseStudy>>,
): PublishedCaseStudy[] {
  const knownSlugs = new Set<string>(projectList.map((project) => project.slug));
  for (const slug of Object.keys(studies)) {
    if (!knownSlugs.has(slug)) throw new Error(`Case study "${slug}" has no matching project`);
  }
  return projectList.flatMap((project) => {
    const study = studies[project.slug];
    return study?.status === "published" ? [{ project, study }] : [];
  });
}

export function findNextPublished(
  published: readonly PublishedCaseStudy[],
  slug: string,
): PublishedCaseStudy | undefined {
  const index = published.findIndex((entry) => entry.project.slug === slug);
  return index < 0 ? undefined : published[index + 1];
}

export const caseStudyHref = (slug: string) => `/projects/${slug}/`;

export const publishedCaseStudies = selectPublished(projects, caseStudies);

export const publishedSlugs: ReadonlySet<string> = new Set(
  publishedCaseStudies.map((entry) => entry.project.slug),
);
