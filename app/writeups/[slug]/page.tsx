import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { writeups } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageIntro, Pill } from "@/components/ui";
import { Icon } from "@/components/Icon";
export function generateStaticParams() {
  return writeups.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const w = writeups.find((w) => w.slug === slug);
  return w
    ? {
        ...pageMetadata(w.title, w.summary, `/writeups/${slug}`),
        robots: { index: !w.placeholder, follow: true },
      }
    : {};
}
export default async function Writeup({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const w = writeups.find((w) => w.slug === slug);
  if (!w) notFound();
  const source = await readFile(
    path.join(process.cwd(), "content", "writeups", `${w.slug}.mdx`),
    "utf8",
  );
  return (
    <>
      <Link href="/writeups" className="breadcrumb">
        <Icon /> Back to writeups
      </Link>
      <PageIntro title={w.title}>{w.summary}</PageIntro>
      <div className="article-meta mb-8 flex-row">
        {w.tags.map((t) => (
          <Pill key={t}>{t}</Pill>
        ))}
        <span>{w.readingTime}</span>
      </div>
      <article className="prose article-body">
        {w.placeholder && (
          <p className="placeholder-notice">
            Placeholder — this page is reserved for a future writeup.
          </p>
        )}
        <MDXRemote source={source} />
      </article>
    </>
  );
}
