import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/metadata";
import { projects, writeups } from "@/lib/content";
export default function sitemap(): MetadataRoute.Sitemap {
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
