"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import type { Group } from "three";

function Artifact({
  foreground,
  surface,
}: {
  foreground: string;
  surface: string;
}) {
  const group = useRef<Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += Math.min(delta, 0.05) * 0.12;
    group.current.rotation.x +=
      (state.pointer.y * 0.09 - group.current.rotation.x) * 0.025;
    group.current.position.x +=
      (state.pointer.x * 0.12 - group.current.position.x) * 0.035;
  });
  return (
    <group ref={group} rotation={[0, 0.3, 0.1]}>
      <mesh>
        <icosahedronGeometry args={[1.68, 0]} />
        <meshBasicMaterial
          color={foreground}
          wireframe
          transparent
          opacity={0.5}
        />
      </mesh>
      <mesh rotation={[0.3, 0.4, 0.2]}>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshBasicMaterial color={surface} />
        <Edges color={foreground} />
      </mesh>
      <mesh rotation={[0.3, 0.4, 0.2]}>
        <icosahedronGeometry args={[0.54, 0]} />
        <meshBasicMaterial
          color={foreground}
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>
    </group>
  );
}
class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export default function HeroScene({
  active,
  fallback,
}: {
  active: boolean;
  fallback: ReactNode;
}) {
  const [palette, setPalette] = useState<{
    foreground: string;
    surface: string;
  } | null>(null);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const update = () => {
      const css = getComputedStyle(document.documentElement);
      setPalette({
        foreground: css.getPropertyValue("--text").trim(),
        surface: css.getPropertyValue("--surface").trim(),
      });
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  if (!palette) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      <Canvas
        dpr={[1, 2]}
        frameloop={active && pageVisible ? "always" : "never"}
        camera={{ position: [0, 0, 5.5], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        fallback={fallback}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            () => setPalette(null),
            { once: true },
          );
        }}
      >
        <Artifact {...palette} />
      </Canvas>
    </SceneBoundary>
  );
}
