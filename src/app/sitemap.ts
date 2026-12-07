import type { MetadataRoute } from "next";
import { getLines } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "/",
    "/about/",
    "/legal/",
    "/changes/",
    "/guides/why-6-months-and-1-year/",
    "/guides/cruise-forum-selection-clause/",
    "/guides/how-written-notice-is-sent/",
  ];

  const linePaths = getLines().map((line) => `/${line.slug}/`);

  return [...staticPaths, ...linePaths].map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date("2026-12-07T00:00:00.000Z"),
  }));
}
