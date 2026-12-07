import { PageIntro, ContactInvite } from "@/components/ui";
import { ProjectFilter } from "@/components/ProjectFilter";
import { pageMetadata } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/structured-data";
export const metadata = pageMetadata(
  "Projects",
  "Explore security labs, a Python IDS, serverless Telegram automation, and six academic collaborative projects by Han Thar Htet Aung.",
  "/projects",
);
export default function Projects() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
      <PageIntro title="Learning by building.">
        Security labs, custom tools, and collaborative engineering. A closer
        look at the work behind the learning.
      </PageIntro>
      <div className="projects-page">
        <ProjectFilter />
      </div>
      <ContactInvite />
    </>
  );
}
