"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

function StaticArtifact() {
  return (
    <svg
      className="static-artifact"
      viewBox="0 0 420 420"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1">
        <path d="m210 52 143 88v145l-143 84-143-84V140Z" />
        <path d="m210 52 79 171-79 146-79-146 79-171ZM67 140l222 83 64-83M67 285l143-134 143 134M210 151V52m0 99-79 72-64-83m143 229V151l79 72 64 62M67 285l64-62 79 146" />
        <path d="m210 148 53 32v60l-53 33-53-33v-60Z" fill="var(--surface)" />
        <path d="m210 148 53 92-106 0 53-92Zm-53 32 106 0-53 93-53-93Z" />
      </g>
    </svg>
  );
}
const Scene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <StaticArtifact />,
});

export function Hero3D() {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!media.matches);
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "80px" },
    );
    if (container.current) observer.observe(container.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);
  function activate() {
    if (started) {
      setPaused(!paused);
      return;
    }
    // Defer even the capability probe: GPU startup can block low-power devices.
    try {
      const probe = document.createElement("canvas");
      const context = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!context) {
        setUnavailable(true);
        return;
      }
      context.getExtension("WEBGL_lose_context")?.loseContext();
      setStarted(true);
    } catch {
      setUnavailable(true);
    }
  }
  return (
    <div className="hero-art" ref={container}>
      <div className="artifact-corner corner-tl" />
      <div className="artifact-corner corner-tr" />
      <div className="artifact-corner corner-bl" />
      <div className="artifact-corner corner-br" />
      <div
        className="hero-stage"
        role="img"
        aria-label="Monochrome geometric security core, a 3D study"
      >
        {enabled && started ? (
          <Scene active={visible && !paused} fallback={<StaticArtifact />} />
        ) : (
          <StaticArtifact />
        )}
      </div>
      <div className="artifact-annotation">
        <span>SECURITY, FROM THE INSIDE OUT</span>
      </div>
      {unavailable && (
        <span className="artifact-toggle" role="status">
          Static preview · 3D unavailable
        </span>
      )}
      {enabled && !unavailable && (
        <button type="button" className="artifact-toggle" onClick={activate}>
          {!started ? "Explore in 3D" : paused ? "Resume 3D" : "Pause 3D"}
          <Icon name="external" className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
