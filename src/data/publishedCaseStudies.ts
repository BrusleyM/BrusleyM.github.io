import { caseStudies, type CaseStudy } from "./caseStudies.ts";
import { projects, type ProjectSlug } from "./content.ts";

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

export const findPublished = (published: readonly PublishedCaseStudy[], slug: string) =>
  published.find((entry) => entry.project.slug === slug);

export function findNextPublished(
  published: readonly PublishedCaseStudy[],
  slug: string,
): PublishedCaseStudy | undefined {
  const index = published.findIndex((entry) => entry.project.slug === slug);
  return index < 0 ? undefined : published[index + 1];
}

export const caseStudyHref = (slug: ProjectSlug) => `/projects/${slug}/`;

export const publishedCaseStudies = selectPublished(projects, caseStudies);

export const caseStudyRouteParams = () => publishedCaseStudies.map(({ project }) => ({ slug: project.slug }));

export const publishedSlugs: ReadonlySet<string> = new Set(
  publishedCaseStudies.map((entry) => entry.project.slug),
);
