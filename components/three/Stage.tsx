"use client";
/**
 * Scène WebGL unique, fixée derrière le site (un seul contexte GPU pour toute l'expérience).
 * Les sections pilotent la scène via l'état partagé S (lib/scene.ts).
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import type { ComponentType, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { S, smooth } from "@/lib/scene";
import { TIER, type Tier } from "@/lib/quality";
import Particles from "./Particles";
import Blob from "./Blob";
import Vinyl from "./Vinyl";


function Rig({ reduced }: { reduced: boolean }) {
  const look = useRef(new THREE.Vector3());
  useFrame((state, dt) => {
    const k = 1 - Math.pow(0.004, dt);
    const cam = state.camera;
    // travelling avant pendant la séquence signature, puis plan large
    const dolly = smooth(0.25, 0.62, S.sig) * (1 - smooth(0.66, 0.74, S.sig));
    const z = 9 - dolly * 5.5 + S.signupActive * 0.6;
    const px = reduced ? 0 : S.pointer.x * 0.45;
    const py = reduced ? 0 : S.pointer.y * 0.3;
    cam.position.x += (px - cam.position.x) * k;
    cam.position.y += (py - cam.position.y) * k;
    cam.position.z += (z - cam.position.z) * k;
    look.current.set(0, 0, -2);
    cam.lookAt(look.current);
  });
  return null;
}

/** Mode mouvement réduit : rendu à la demande, uniquement quand le visiteur défile. */
function Invalidator() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let n = 0;
    let raf = 0;
    const loop = () => {
      invalidate();
      if (--n > 0) raf = requestAnimationFrame(loop);
    };
    const on = () => {
      n = 40;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => (removeEventListener("scroll", on), cancelAnimationFrame(raf));
  }, [invalidate]);
  return null;
}

function Lights() {
  const a = useRef<THREE.PointLight>(null);
  const b = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    a.current?.position.set(Math.cos(t * 0.5) * 4 + S.pointer.x * 3, 2 + S.pointer.y * 2, 3);
    b.current?.position.set(Math.sin(t * 0.4) * -4, -2, 2.5);
  });
  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight ref={a} color="#ff6a1a" intensity={40} distance={20} />
      <pointLight ref={b} color="#3b4bff" intensity={40} distance={20} />
      <directionalLight position={[0, 4, 5]} intensity={1.2} />
    </>
  );
}

function Maybe({ Wrap, children }: { Wrap: ComponentType<{ children: ReactNode }> | null; children: ReactNode }) {
  return Wrap ? <Wrap>{children}</Wrap> : <>{children}</>;
}

export default function Stage({ tier, reduced, title }: { tier: Exclude<Tier, "none">; reduced: boolean; title: string }) {
  const cfg = TIER[tier];
  const [dpr, setDpr] = useState(cfg.dpr[1]);
  const [visible, setVisible] = useState(true);
  const [Wrap, setWrap] = useState<ComponentType<{ children: ReactNode }> | null>(null);

  // WebXR : module chargé seulement si le navigateur propose une session immersive
  useEffect(() => {
    const xr = (navigator as Navigator & { xr?: { isSessionSupported: (m: string) => Promise<boolean> } }).xr;
    xr?.isSessionSupported("immersive-vr").then((ok) => {
      if (ok) import("./XRWrap").then((m) => setWrap(() => m.default));
    }).catch(() => {});
  }, []);

  // Pause du rendu quand l'onglet est masqué (batterie / GPU)
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  return (
    <Canvas
      className="stage-canvas"
      dpr={dpr}
      frameloop={visible ? (reduced ? "demand" : "always") : "never"}
      camera={{ position: [0, 0, 9], fov: 45, near: 0.1, far: 80 }}
      gl={{ antialias: tier !== "low", alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Maybe Wrap={Wrap}>
        <PerformanceMonitor
          onDecline={() => setDpr((d) => Math.max(cfg.dpr[0], d - 0.25))}
          onIncline={() => setDpr((d) => Math.min(cfg.dpr[1], d + 0.25))}
        />
        <Rig reduced={reduced} />
        {reduced && <Invalidator />}
        <Lights />
        {cfg.env && (
          <Environment resolution={64} frames={1}>
            <Lightformer intensity={2} position={[0, 4, 2]} scale={[8, 2, 1]} />
            <Lightformer intensity={1.4} color="#ff6a1a" position={[-5, 0, 2]} scale={[2, 6, 1]} />
            <Lightformer intensity={1.4} color="#3b4bff" position={[5, 0, 2]} scale={[2, 6, 1]} />
          </Environment>
        )}
        <Particles count={cfg.particles} reduced={reduced} />
        <Blob detail={cfg.blobDetail} reduced={reduced} />
        <Vinyl title={title} />
      </Maybe>
    </Canvas>
  );
}
