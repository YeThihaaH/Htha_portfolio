interface SiteEnvironment {
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL?: string;
}

const productionUrl = "https://hanntharhtetaung.vercel.app";

export function resolveSiteUrl(env: SiteEnvironment): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const candidate =
    explicit ||
    (vercelHost
      ? `https://${vercelHost}`
      : env.VERCEL === "1"
        ? productionUrl
        : "http://localhost:3000");
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error(
      "The site URL configuration must be a valid HTTP(S) origin.",
    );
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "The site URL configuration must be an HTTP(S) origin without credentials, a path, or query parameters.",
    );
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    env.VERCEL === "1" &&
    (url.protocol !== "https:" || local || url.hostname.endsWith(".example"))
  ) {
    throw new Error(
      "Vercel requires a public HTTPS site URL. Set NEXT_PUBLIC_SITE_URL to your deployed origin.",
    );
  }
  return url.origin;
}
