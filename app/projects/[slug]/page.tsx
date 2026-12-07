import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { projects, profile } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { Pill, ContactInvite } from "@/components/ui";
import { ProjectVisual } from "@/components/ProjectVisual";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/structured-data";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return p ? pageMetadata(p.shortTitle, p.summary, `/projects/${slug}`) : {};
}
export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  const mdx = project.featured
    ? await readFile(
        path.join(
          process.cwd(),
          "content",
          "case-studies",
          `${project.slug}.mdx`,
        ),
        "utf8",
      )
    : null;
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.title, path: `/projects/${project.slug}` },
        ])}
      />
      <Link className="breadcrumb" href="/projects">
        <Icon /> Back to projects
      </Link>
      <header className="case-header">
        <div className="case-meta">
          <span>{project.category}</span>
          <span>
            {project.year ? `${project.year} · ` : ""}
            {project.kind}
          </span>
        </div>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
        <div className="pills">
          {project.tools.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>
      </header>
      {project.featured && <ProjectVisual kind={project.visual} large />}
      <div className="case-layout">
        <aside className="case-sidebar">
          <h2>
            {project.featured ? "Project context" : "Academic collaboration"}
          </h2>
          <p>
            {project.kind}
            {project.year && ` · ${project.year}`}
          </p>
          <p>
            {project.featured
              ? "A source-based account of the project’s scope and implementation."
              : "A compact record of the work described in my portfolio."}
          </p>
          {project.offensive && (
            <div className="lab-note">
              <strong>Authorized / lab use only</strong>
              <p>{profile.ethics}</p>
            </div>
          )}
        </aside>
        <article className="prose">
          {mdx ? (
            <MDXRemote source={mdx} />
          ) : (
            <>
              <h2>Project overview</h2>
              <p>{project.summary}</p>
              <h2>Technology</h2>
              <p>{project.tools.join(", ")}</p>
              <h2>Context</h2>
              <p>
                {project.year} collaborative academic project at the University
                of Information Technology (UIT).
              </p>
            </>
          )}
        </article>
      </div>
      <ContactInvite />
    </>
  );
}
