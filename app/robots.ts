import type { MetadataRoute } from "next";
import { site, siteUrl } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    // Permit crawling so preview noindex headers/meta can be read.
    ...(site.indexable
      ? { sitemap: new URL("/sitemap.xml", siteUrl).toString() }
      : {}),
  };
}
