import profile from "@/content/profile.json";
import { absoluteUrl } from "./site";

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": absoluteUrl("/#person"),
    name: profile.name,
    url: absoluteUrl("/"),
    jobTitle: "Cybersecurity Student",
    description: `Fourth-year Cybersecurity major at ${profile.university}. ${profile.degree}, ${profile.educationPeriod}.`,
    // The Role pattern qualifies the requested alumniOf relationship as current
    // student enrollment rather than claiming a completed degree.
    alumniOf: {
      "@type": "OrganizationRole",
      roleName: "Fourth-year student (currently enrolled)",
      startDate: "2022",
      alumniOf: { "@type": "CollegeOrUniversity", name: profile.university },
    },
    sameAs: [profile.github],
    email: profile.emails.map((email) => `mailto:${email}`),
  };
}
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
