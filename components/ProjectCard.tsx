import Link from "next/link";
import type { Project } from "@/lib/content";
import { Card, Pill } from "./ui";
import { Icon } from "./Icon";
import { ProjectVisual } from "./ProjectVisual";

export function ProjectCard({
  project,
  headingLevel = 3,
}: {
  project: Project;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Card
      className={`project-card ${project.featured ? "" : "compact-project"}`}
    >
      <Link href={`/projects/${project.slug}`} className="project-card-link">
        {project.featured && <ProjectVisual kind={project.visual} />}
        <div className="project-card-body">
          <div className="project-meta">
            <span>{project.year || project.category}</span>
            <Icon name="external" />
          </div>
          <Heading>{project.shortTitle}</Heading>
          <p>{project.summary}</p>
          <div className="pills">
            {project.tools.slice(0, project.featured ? 3 : 5).map((tool) => (
              <Pill key={tool}>{tool}</Pill>
            ))}
          </div>
          <span className="project-link-label">
            {project.featured ? "Read case study" : "View project"} <Icon />
          </span>
        </div>
      </Link>
    </Card>
  );
}
