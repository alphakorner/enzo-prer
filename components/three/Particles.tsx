"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { S, smooth } from "@/lib/scene";
import { particlesFrag, particlesVert } from "./shaders";

/** Échantillonne le nom ENZO PRER (police du site) en positions 3D. */
async function sampleName(count: number, portrait: boolean) {
  try {
    await document.fonts?.load('900 160px "Unbounded"');
  } catch {}
  const W = portrait ? 900 : 1600;
  const H = portrait ? 700 : 340;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `900 ${portrait ? 250 : 230}px Unbounded, "Arial Black", sans-serif`;
  if (portrait) {
    g.fillText("ENZO", W / 2, H * 0.3);
    g.fillText("PRER", W / 2, H * 0.72);
  } else g.fillText("ENZO PRER", W / 2, H / 2, W * 0.96);
  const img = g.getImageData(0, 0, W, H).data;
  const pts: number[] = [];
  for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (img[(y * W + x) * 4 + 3] > 140) pts.push(x, y);
  const out = new Float32Array(count * 3);
  const worldW = portrait ? 5.2 : 11;
  const s = worldW / W;
  const n = pts.length / 2;
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * n) * 2;
    out[i * 3] = (pts[k] - W / 2) * s + (Math.random() - 0.5) * s * 2;
    out[i * 3 + 1] = -(pts[k + 1] - H / 2) * s + (Math.random() - 0.5) * s * 2;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
  }
  return out;
}

export default function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const pts = useRef<THREE.Points>(null);
  const { gl, size } = useThree();
  const portrait = size.width < size.height * 0.9;

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const tun = new Float32Array(count * 3);
    const ring = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // nuage ellipsoïdal
      const r = 3 + Math.pow(Math.random(), 0.6) * 9;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th) * 1.4;
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.8;
      pos[i * 3 + 2] = r * Math.cos(ph) - 4;
      // tunnel cylindrique
      const a = Math.random() * Math.PI * 2;
      const rr = 2.2 + Math.random() * 5.5;
      tun[i * 3] = Math.cos(a) * rr * 1.3;
      tun[i * 3 + 1] = Math.sin(a) * rr;
      tun[i * 3 + 2] = Math.random() * 46;
      // anneau (angle, rayon, profondeur)
      ring[i * 3] = Math.random() * Math.PI * 2;
      ring[i * 3 + 1] = 2.6 + (Math.random() - 0.5) * 0.55 + (Math.random() < 0.15 ? Math.random() * 1.8 : 0);
      ring[i * 3 + 2] = (Math.random() - 0.5) * 0.6 - 1;
      rnd[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aText", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aTunnel", new THREE.BufferAttribute(tun, 3));
    g.setAttribute("aRing", new THREE.BufferAttribute(ring, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    return g;
  }, [count]);

  useEffect(() => {
    let alive = true;
    sampleName(count, portrait).then((arr) => {
      if (!alive) return;
      const attr = geo.getAttribute("aText") as THREE.BufferAttribute;
      attr.copyArray(arr);
      attr.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
  }, [geo, count, portrait]);

  useEffect(() => () => geo.dispose(), [geo]);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particlesVert,
        fragmentShader: particlesFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uText: { value: 0 },
          uTunnel: { value: 0 },
          uRing: { value: 0 },
          uScatter: { value: 0 },
          uVel: { value: 0 },
          uScroll: { value: 0 },
          uSize: { value: 26 },
          uPR: { value: Math.min(gl.getPixelRatio(), 2) },
          uPointer: { value: new THREE.Vector3(99, 99, 0) },
          uColorA: { value: new THREE.Color("#ff6a1a") },
          uColorB: { value: new THREE.Color("#5b6bff") },
        },
      }),
    [gl]
  );
  useEffect(() => () => mat.dispose(), [mat]);

  const ptr = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const u = mat.uniforms;
    const k = 1 - Math.pow(0.0025, dt); // amortissement indépendant du framerate
    u.uTime.value = reduced ? 0 : state.clock.elapsedTime;
    // Nom : se forme pendant la séquence signature, se disperse à la transition
    const text = smooth(0.02, 0.32, S.sig) * (1 - smooth(0.5, 0.66, S.sig)) + (1 - S.hero) * 0.0;
    const scatter = smooth(0.5, 0.62, S.sig) * (1 - smooth(0.66, 0.8, S.sig)) * 1.2;
    const tunnel = S.videosActive;
    const ring = Math.max(S.musicActive * smooth(0.15, 0.6, S.music), S.signupActive);
    u.uText.value += (text - u.uText.value) * k;
    u.uScatter.value += (scatter - u.uScatter.value) * k;
    u.uTunnel.value += (tunnel - u.uTunnel.value) * k * 0.8;
    u.uRing.value += (ring - u.uRing.value) * k * 0.8;
    u.uVel.value += (S.velocity - u.uVel.value) * k;
    u.uScroll.value += (S.videos - u.uScroll.value) * k;
    ptr.set(S.pointer.x * state.viewport.width * 0.5, S.pointer.y * state.viewport.height * 0.5, 0);
    u.uPointer.value.lerp(ptr, k);
    // couleur : orange/bleu → bleu dominant dans le tunnel → orange chaud au portail
    const cA = u.uColorA.value as THREE.Color;
    const cB = u.uColorB.value as THREE.Color;
    cA.lerp(tmpA.set(ring > 0.5 ? "#ffb347" : tunnel > 0.5 ? "#7d8bff" : "#ff6a1a"), k * 0.5);
    cB.lerp(tmpB.set(ring > 0.5 ? "#ff6a1a" : tunnel > 0.5 ? "#ffffff" : "#5b6bff"), k * 0.5);
    if (pts.current) pts.current.rotation.y = S.pointer.x * 0.08 * (1 - u.uText.value);
  });

  return <points ref={pts} geometry={geo} material={mat} frustumCulled={false} />;
}
const tmpA = new THREE.Color();
const tmpB = new THREE.Color();
