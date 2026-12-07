import Link from "next/link";
import { Hero3D } from "@/components/Hero3D";
import { Button, ContactInvite, Section } from "@/components/ui";
import { ProjectCard } from "@/components/ProjectCard";
import { Icon } from "@/components/Icon";
import { profile, projects } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { personSchema } from "@/lib/structured-data";

export const metadata = pageMetadata(
  "Cybersecurity portfolio",
  "Han Thar Htet Aung — fourth-year UIT cybersecurity student exploring mobile security, network analysis, and security tool development in Yangon, Myanmar.",
  "/",
);
export default function Home() {
  return (
    <>
      <JsonLd data={personSchema()} />
      <section className="hero">
        <div className="hero-topline">
          <span>{profile.location.toUpperCase()}</span>
          <Link href="/contact" className="contact-status">
            <span className="status-dot" /> CONTACT{" "}
            <Icon name="external" className="h-3 w-3" />
          </Link>
        </div>
        <div className="hero-main">
          <div>
            <h1>
              Han Thar
              <br />
              <span>Htet Aung.</span>
            </h1>
            <p className="hero-headline">{profile.headline}</p>
            <p className="hero-description">
              Fourth-year Cybersecurity major at UIT, Yangon. Exploring how
              systems work, where they break, and how to make them safer.
            </p>
            <div className="hero-buttons">
              <Button href="/projects">View projects</Button>
              <Button href="/contact" secondary>
                Contact me
              </Button>
            </div>
          </div>
          <Hero3D />
        </div>
        <p className="hero-footnote">
          Curiosity in practice. Security with responsibility.
        </p>
      </section>
      <Section
        title="Selected work"
        aside={
          <Link href="/projects" className="text-link">
            All projects <Icon />
          </Link>
        }
      >
        <div className="project-grid">
          {projects
            .filter((p) => p.featured)
            .map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
        </div>
      </Section>
      <Section
        title="What I work with"
        aside={
          <Link href="/skills" className="text-link">
            Skills & credentials <Icon />
          </Link>
        }
      >
        <div className="skill-snapshot">
          <div className="snapshot-row">
            <h3>Security analysis</h3>
            <p>Web & mobile pentesting, traffic analysis, digital forensics</p>
          </div>
          <div className="snapshot-row">
            <h3>Tools & frameworks</h3>
            <p>Burp Suite, Wireshark, Scapy, Nmap, MobSF</p>
          </div>
          <div className="snapshot-row">
            <h3>Programming</h3>
            <p>Python (Intermediate), JavaScript, C++, Java, Bash</p>
          </div>
          <div className="snapshot-row">
            <h3>Infrastructure</h3>
            <p>Kali Linux, RedHat Linux, Cloudflare Workers</p>
          </div>
        </div>
      </Section>
      <ContactInvite />
    </>
  );
}
