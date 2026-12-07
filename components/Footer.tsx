import Link from "next/link";
import { profile } from "@/lib/content";
import { Icon } from "./Icon";
export function Footer() {
  return (
    <footer className="footer container">
      <div>
        <Link href="/" className="footer-name">
          Han Thar Htet Aung<span aria-hidden="true">.</span>
        </Link>
        <p>Learning, building, securing.</p>
      </div>
      <div className="footer-right">
        <div>
          <a href={profile.github}>
            GitHub <Icon name="external" />
          </a>
          <a href={`mailto:${profile.emails[0]}`}>
            Email <Icon name="external" />
          </a>
          <Link href="/contact">
            Contact <Icon name="arrow" />
          </Link>
        </div>
        <p>
          {profile.location} <span aria-hidden="true">/</span> Ethical security,
          always.
        </p>
      </div>
    </footer>
  );
}
