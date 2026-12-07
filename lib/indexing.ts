interface IndexingEnvironment {
  VERCEL_ENV?: string;
  SITE_ENV?: string;
  NODE_ENV?: string;
}

export function isIndexableEnvironment(env: IndexingEnvironment): boolean {
  const siteEnvironment = env.SITE_ENV?.trim();
  if (
    siteEnvironment &&
    !["production", "staging", "preview", "development"].includes(
      siteEnvironment,
    )
  ) {
    throw new Error(
      "SITE_ENV must be production, staging, preview, or development.",
    );
  }
  if (siteEnvironment && siteEnvironment !== "production") return false;
  // A custom flag must never make a Vercel preview/custom environment indexable.
  if (env.VERCEL_ENV) return env.VERCEL_ENV === "production";
  if (siteEnvironment === "production") return true;
  return env.NODE_ENV === "production";
}
