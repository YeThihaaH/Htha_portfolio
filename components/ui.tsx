import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";

export function Button({
  href,
  children,
  secondary = false,
  arrow = true,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  arrow?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`button ${secondary ? "button-secondary" : "button-primary"}`}
    >
      {children}
      {arrow && <Icon />}
    </Link>
  );
}
export function Pill({ children }: { children: ReactNode }) {
  return <span className="pill">{children}</span>;
}
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <article className={`card ${className}`}>{children}</article>;
}
export function Section({
  title,
  children,
  aside,
  className = "",
}: {
  title: string;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`section ${className}`}>
      <div className="section-heading">
        <h2>{title}</h2>
        {aside}
      </div>
      <Reveal>{children}</Reveal>
    </section>
  );
}
export function PageIntro({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <header className="page-intro">
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  );
}
export function ContactInvite() {
  return (
    <section className="contact-invite">
      <div>
        <h2>Let’s start a conversation.</h2>
        <p>Security, collaboration, or a question about my work.</p>
      </div>
      <Button href="/contact">Get in touch</Button>
    </section>
  );
}
