import { PageIntro } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { profile } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Contact",
  "Contact Han Thar Htet Aung in Yangon, Myanmar by email, GitHub, or the secure contact form for security work and collaboration.",
  "/contact",
);
export default function Contact() {
  return (
    <>
      <PageIntro title="Let’s talk.">
        Have a question about my work, a collaboration in mind, or an
        opportunity to learn? I’d like to hear from you.
      </PageIntro>
      <div className="contact-layout">
        <div className="contact-info">
          <p>You can use the form or reach me directly.</p>
          <section className="contact-detail">
            <h2>Email</h2>
            {profile.emails.map((e) => (
              <a href={`mailto:${e}`} key={e}>
                {e}
                <Icon name="external" />
              </a>
            ))}
          </section>
          <section className="contact-detail">
            <h2>GitHub</h2>
            <a href={profile.github}>
              github.com/BrilliBlanco
              <Icon name="external" />
            </a>
          </section>
          <section className="contact-detail">
            <h2>Based in</h2>
            <p>{profile.location}</p>
          </section>
          <p className="disclosure">
            Responsible disclosure: please contact me privately before sharing
            sensitive security details. Do not submit credentials, exploit code,
            or personal data through this form.
          </p>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
