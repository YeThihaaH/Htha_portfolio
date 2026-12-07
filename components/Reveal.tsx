"use client";
import { useEffect, useRef, type ReactNode } from "react";

export function Reveal({ children }: { children: ReactNode }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = element.current;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || media.matches || !window.IntersectionObserver) return;
    if (node.getBoundingClientRect().top < innerHeight) return;
    node.dataset.waiting = "true";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          delete node.dataset.waiting;
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // Content stays readable throughout the small reveal, including without JS.
  return (
    <div className="scroll-reveal" ref={element}>
      {children}
    </div>
  );
}
