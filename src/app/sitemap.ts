import type { MetadataRoute } from "next";
import { caseStudyHref, publishedCaseStudies } from "@/data/publishedCaseStudies";
import { absoluteUrl } from "@/lib/pageMetadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...publishedCaseStudies.map(({ project }) => caseStudyHref(project.slug))];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
