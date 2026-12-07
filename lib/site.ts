import type { Metadata, Viewport } from "next";
import profile from "@/content/profile.json";
import { resolveSiteUrl } from "./site-url";
import { isIndexableEnvironment } from "./indexing";

export const site = {
  name: profile.name,
  headline: profile.headline,
  url: resolveSiteUrl({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
    VERCEL: process.env.VERCEL,
  }),
  indexable: isIndexableEnvironment({
    VERCEL_ENV: process.env.VERCEL_ENV,
    SITE_ENV: process.env.SITE_ENV,
    NODE_ENV: process.env.NODE_ENV,
  }),
  titleTemplate: `%s | ${profile.name}`,
  description:
    "Cybersecurity student at UIT Yangon. Explore mobile security labs, Python security tools, and serverless development projects.",
  palette: { dark: "#080808", light: "#F6F5F2", offWhite: "#F1F1EF" },
  ogImage: {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${profile.name} — ${profile.headline}`,
  },
} as const;
export const siteUrl = site.url;
export const absoluteUrl = (path: string) => new URL(path, site.url).toString();

// Keep search snippets concise without changing the full visible page content.
function snippet(value: string, limit: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;
  const prefix = text.slice(0, limit - 1);
  return `${prefix.slice(0, prefix.lastIndexOf(" ") > 0 ? prefix.lastIndexOf(" ") : prefix.length).trimEnd()}…`;
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const shortTitle = snippet(title, 59 - ` | ${site.name}`.length);
  const fullTitle = `${shortTitle} | ${site.name}`;
  const summary = snippet(description, 159);
  const canonical = absoluteUrl(path);
  const image = { ...site.ogImage, url: absoluteUrl(site.ogImage.url) };
  return {
    title: path === "/" ? { absolute: fullTitle } : shortTitle,
    description: summary,
    alternates: { canonical },
    robots: { index: site.indexable, follow: site.indexable },
    openGraph: {
      title: fullTitle,
      description: summary,
      type: "website",
      url: canonical,
      siteName: site.name,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: summary,
      images: [image],
    },
  };
}

export function articleMetadata(article: {
  title: string;
  summary: string;
  slug: string;
  tags: string[];
  placeholder: boolean;
  publishedAt: string | null;
}): Metadata {
  // An unpublished placeholder has no publication date. A real article must supply one.
  if (
    !article.placeholder &&
    (!article.publishedAt ||
      !/^\d{4}-\d{2}-\d{2}$/.test(article.publishedAt) ||
      Number.isNaN(Date.parse(article.publishedAt)) ||
      new Date(article.publishedAt).toISOString().slice(0, 10) !==
        article.publishedAt)
  ) {
    throw new Error(
      `Writeup ${article.slug} requires a real publishedAt date (YYYY-MM-DD).`,
    );
  }
  const metadata = pageMetadata(
    article.title,
    article.summary,
    `/writeups/${article.slug}`,
  );
  return {
    ...metadata,
    authors: [{ name: site.name }],
    robots: {
      index: site.indexable && !article.placeholder,
      follow: site.indexable,
    },
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      tags: article.tags,
      authors: [absoluteUrl("/about")],
      ...(!article.placeholder && article.publishedAt
        ? { publishedTime: article.publishedAt }
        : {}),
    },
  };
}

export const siteMetadata: Metadata = {
  ...pageMetadata("Cybersecurity portfolio", site.description, "/"),
  metadataBase: new URL(site.url),
  title: {
    default: `Cybersecurity portfolio | ${site.name}`,
    template: site.titleTemplate,
  },
  applicationName: `${site.name} Portfolio`,
  authors: [{ name: site.name }],
  manifest: "/site.webmanifest",
  verification: {
    google: "3gm8OHXCMe3D8_KkvdPslODL41tKPwiRw9pT_gqYxxM",
  },
  icons: {
    icon: [
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const siteViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: site.palette.dark },
    { media: "(prefers-color-scheme: light)", color: site.palette.light },
  ],
};
