import type { Metadata } from "next";
import { site } from "../data/site.ts";

export const homeTitle = `${site.name} | ${site.role}`;

export const titleFor = (pageName: string) => `${pageName} | ${site.name}`;

export const absoluteUrl = (path: string) => new URL(path, site.url).toString();

export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, title, description, url: path, images: [site.shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [site.shareImage] },
  };
}
