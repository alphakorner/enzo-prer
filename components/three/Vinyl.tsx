"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { S, smooth } from "@/lib/scene";

/** Pochette du prochain morceau générée en canvas (remplaçable par l'artwork final). */
function coverTexture(title: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 1024, 1024);
  grd.addColorStop(0, "#ff6a1a");
  grd.addColorStop(0.55, "#3b4bff");
  grd.addColorStop(1, "#07070b");
  g.fillStyle = grd;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.04 + i * 0.004})`;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(760, 300, 40 + i * 26, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = "#fff";
  g.font = '900 118px Unbounded, "Arial Black", sans-serif';
  g.textBaseline = "alphabetic";
  title.toUpperCase().split(" ").forEach((w, i) => g.fillText(w, 64, 720 + i * 128));
  g.font = '600 40px Inter, sans-serif';
  g.fillText("ENZO PRER", 68, 140);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function grooveTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b0b10";
  g.fillRect(0, 0, 512, 512);
  for (let r = 90; r < 254; r += 2) {
    g.strokeStyle = r % 6 === 0 ? "#1d1d26" : "#121218";
    g.beginPath();
    g.arc(256, 256, r, 0, Math.PI * 2);
    g.stroke();
  }
  const lg = g.createRadialGradient(256, 256, 0, 256, 256, 86);
  lg.addColorStop(0, "#ff6a1a");
  lg.addColorStop(1, "#3b4bff");
  g.fillStyle = lg;
  g.beginPath();
  g.arc(256, 256, 84, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#07070b";
  g.beginPath();
  g.arc(256, 256, 7, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function Vinyl({ title }: { title: string }) {
  const group = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const portrait = size.width < size.height * 0.9;
  const [cover, groove] = useMemo(() => [coverTexture(title), grooveTexture()], [title]);
  useEffect(() => () => (cover.dispose(), groove.dispose()), [cover, groove]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g || !disc.current) return;
    const k = 1 - Math.pow(0.003, dt);
    const show = S.musicActive * (1 - smooth(0.85, 1, S.music));
    const s = THREE.MathUtils.lerp(g.scale.x, show * (portrait ? 0.85 : 1), k);
    g.scale.setScalar(Math.max(s, 0.0001));
    g.visible = s > 0.01;
    const p = S.music;
    // arrive en profondeur, pivote face caméra, le vinyle sort de la pochette
    g.position.z = THREE.MathUtils.lerp(-8, 0, smooth(0, 0.35, p));
    g.position.y = portrait ? 1.2 : 0.1;
    g.position.x = portrait ? -0.3 : -0.8;
    g.rotation.y = THREE.MathUtils.lerp(-1.1, -0.18, smooth(0, 0.45, p)) + S.pointer.x * 0.25;
    g.rotation.x = S.pointer.y * -0.15;
    disc.current.position.x = THREE.MathUtils.lerp(0, 1.25, smooth(0.3, 0.6, p));
    disc.current.rotation.y += dt * (0.6 + smooth(0.3, 0.6, p) * 2.4);
    void state;
  });

  return (
    <group ref={group} scale={0.0001}>
      <mesh ref={disc} position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.03, 96]} />
        <meshPhysicalMaterial attach="material-0" color="#0b0b10" roughness={0.35} clearcoat={1} clearcoatRoughness={0.15} />
        <meshPhysicalMaterial attach="material-1" map={groove} roughness={0.3} metalness={0.2} clearcoat={1} clearcoatRoughness={0.1} />
        <meshPhysicalMaterial attach="material-2" map={groove} roughness={0.3} metalness={0.2} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh>
        <boxGeometry args={[3, 3, 0.05]} />
        <meshStandardMaterial attach="material-0" color="#16161d" />
        <meshStandardMaterial attach="material-1" color="#16161d" />
        <meshStandardMaterial attach="material-2" color="#16161d" />
        <meshStandardMaterial attach="material-3" color="#16161d" />
        <meshPhysicalMaterial attach="material-4" map={cover} roughness={0.42} clearcoat={0.6} />
        <meshStandardMaterial attach="material-5" color="#101016" />
      </mesh>
    </group>
  );
}
