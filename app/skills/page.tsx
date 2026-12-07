import { PageIntro, Pill, ContactInvite } from "@/components/ui";
import { skills, certifications, competitions } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Skills & certifications",
  "Technical skills, certifications, ongoing Google Project Management studies, and accurate CTF and hackathon participation records.",
  "/skills",
);
export default function Skills() {
  return (
    <>
      <PageIntro title="A growing toolkit.">
        Practical skills, structured learning, and experience working through
        security challenges. Always a work in progress.
      </PageIntro>
      {skills.map((s) => (
        <section className="split-section" key={s.name}>
          <h2>{s.name}</h2>
          <div className="skills-list">
            {s.groups.map((g, i) => (
              <div key={g.label || i}>
                {g.label && <h3>{g.label}</h3>}
                <div className="pills">
                  {g.items.map((item) => (
                    <Pill key={item}>{item}</Pill>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="split-section">
        <h2>Certifications & continuous learning</h2>
        <ul className="credential-list">
          {certifications.map((c) => (
            <li key={c.name}>
              <div>
                <h3>{c.name}</h3>
                {c.issuer && <p>{c.issuer}</p>}
              </div>
              {c.status && <Pill>{c.status}</Pill>}
            </li>
          ))}
        </ul>
      </section>
      <section className="split-section">
        <h2>
          Competitions,
          <br />
          CTFs & hackathons
        </h2>
        <ol className="timeline">
          {competitions.map((c) => (
            <li key={c.name}>
              <time>{c.year}</time>
              <div>
                <h3>{c.name}</h3>
                <p>{c.status}</p>
                {c.focus && <p>{c.focus}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <ContactInvite />
    </>
  );
}
