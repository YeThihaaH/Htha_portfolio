import { ContactInvite, PageIntro, Pill } from "@/components/ui";
import { profile, competitions } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { personSchema } from "@/lib/structured-data";
export const metadata = pageMetadata(
  "About",
  "Education, focus areas, languages, and ethical approach of Han Thar Htet Aung, a fourth-year cybersecurity major at UIT Yangon.",
  "/about",
);
export default function About() {
  return (
    <>
      <JsonLd data={personSchema()} />
      <PageIntro title="Curiosity, with purpose.">
        I’m Han Thar Htet Aung, a cybersecurity student learning through
        hands-on security work and collaborative engineering.
      </PageIntro>
      <section className="split-section">
        <h2>About me</h2>
        <div>
          <p>{profile.about}</p>
          <p>
            My focus is securing enterprise and mobile ecosystems through
            continuous learning, ethical hacking, and collaboration.
          </p>
        </div>
      </section>
      <section className="split-section">
        <h2>Education</h2>
        <div>
          <h3>{profile.university}</h3>
          <p>{profile.degree}</p>
          <p className="education-details">
            {profile.educationPeriod} · Currently in 4th Year
            <br />
            {profile.location}
          </p>
          <div className="coursework">
            <h4>Relevant coursework</h4>
            <div className="pills">
              {profile.coursework.map((c) => (
                <Pill key={c}>{c}</Pill>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="split-section">
        <h2>Areas of focus</h2>
        <ul className="plain-list">
          {profile.focusAreas.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>
      <section className="split-section">
        <h2>Languages</h2>
        <ul className="plain-list">
          {profile.languages.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
      <section className="split-section">
        <h2>How I work</h2>
        <div className="ethics-note">
          <h3>Authorization comes first.</h3>
          <p>{profile.ethics}</p>
        </div>
      </section>
      <section className="split-section">
        <h2>Learning timeline</h2>
        <ol className="timeline">
          <li>
            <time>2022</time>
            <div>
              <h3>Started at UIT</h3>
              <p>Bachelor of Computer Technology (Cyber Security)</p>
            </div>
          </li>
          {[2024, 2025, 2026].map((year) => (
            <li key={year}>
              <time>{year}</time>
              <div>
                <h3>
                  {year === 2026
                    ? "CTFs, a hackathon & continued learning"
                    : "CTF participation"}
                </h3>
                {competitions
                  .filter((c) => c.year === year)
                  .map((c) => (
                    <p key={c.name}>
                      {c.name} — {c.status}
                    </p>
                  ))}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <ContactInvite />
    </>
  );
}
