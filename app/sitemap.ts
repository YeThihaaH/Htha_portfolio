import type { MetadataRoute } from "next";
import { site, siteUrl } from "@/lib/site";
import { projects, writeups } from "@/lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable) return [];
  return [
    "/",
    "/about",
    "/projects",
    "/skills",
    "/writeups",
    "/contact",
    ...projects.map((p) => `/projects/${p.slug}`),
    ...writeups.filter((w) => !w.placeholder).map((w) => `/writeups/${w.slug}`),
  ].map((route) => ({ url: new URL(route, siteUrl).toString() }));
}
