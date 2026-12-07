"use client";
import { useState } from "react";
import { projects, type Category } from "@/lib/content";
import { ProjectCard } from "./ProjectCard";

const categories: ("All projects" | Category)[] = [
  "All projects",
  "Security",
  "Development",
  "Academic Collaborative",
];
export function ProjectFilter() {
  const [active, setActive] =
    useState<(typeof categories)[number]>("All projects");
  const visible = projects.filter(
    (p) => active === "All projects" || p.category === active,
  );
  return (
    <>
      <div
        className="filter-bar"
        role="group"
        aria-label="Filter projects by category"
      >
        {categories.map((c) => (
          <button
            type="button"
            key={c}
            className="filter-button"
            aria-pressed={c === active}
            onClick={() => setActive(c)}
          >
            {c}
            <span>
              {c === "All projects"
                ? projects.length
                : projects.filter((p) => p.category === c).length}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} projects
      </p>
      <div className="project-grid">
        {visible.map((p) => (
          <ProjectCard key={p.slug} project={p} headingLevel={2} />
        ))}
      </div>
    </>
  );
}
