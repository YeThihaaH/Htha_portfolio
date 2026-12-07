import Link from "next/link";
import { PageIntro, Pill } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { writeups } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Writeups",
  "A space for future security lab notes, CTF reflections, and technical writeups. Currently contains one clearly marked placeholder.",
  "/writeups",
);
export default function Writeups() {
  return (
    <>
      <PageIntro title="Notes from the process.">
        A place to document the questions, methods, and lessons behind the work.
        Technical writeups will live here.
      </PageIntro>
      {writeups.map((w) => (
        <Link
          className="article-preview"
          key={w.slug}
          href={`/writeups/${w.slug}`}
        >
          <div className="article-meta">
            {w.tags.map((t) => (
              <Pill key={t}>{t}</Pill>
            ))}
            <span>{w.readingTime}</span>
          </div>
          <article>
            <h2>{w.title}</h2>
            <p>{w.summary}</p>
          </article>
          <Icon name="external" />
        </Link>
      ))}
    </>
  );
}
