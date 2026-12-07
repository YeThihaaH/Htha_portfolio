"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { Icon } from "./Icon";

const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/projects", "Projects"],
  ["/skills", "Skills"],
  ["/writeups", "Writeups"],
  ["/contact", "Contact"],
];
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    }
    function outside(event: PointerEvent) {
      if (nav.current && !nav.current.contains(event.target as Node))
        setOpen(false);
    }
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  return (
    <nav className="navbar" aria-label="Main navigation" ref={nav}>
      <div className="nav-inner">
        <Link
          className="brand"
          href="/"
          aria-label="h. Han Thar Htet Aung home"
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark" aria-hidden="true">
            h.
          </span>
          <span>Han Thar Htet Aung</span>
        </Link>
        <div className="nav-actions">
          <div
            id="navigation-links"
            className={`nav-links ${open ? "is-open" : ""}`}
          >
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={
                  (href === "/" ? pathname === href : pathname.startsWith(href))
                    ? "page"
                    : undefined
                }
              >
                {label}
              </Link>
            ))}
          </div>
          <ThemeToggle />
          <button
            ref={menuButton}
            type="button"
            className="icon-button menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-controls="navigation-links"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </nav>
  );
}
