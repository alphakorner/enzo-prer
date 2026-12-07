"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { S, smooth } from "@/lib/scene";
import { blobFrag, blobVert } from "./shaders";

const CHAPTERS: [string, string][] = [
  ["#ff6a1a", "#3b4bff"],
  ["#3b4bff", "#9fb0ff"],
  ["#7a3bff", "#ff6a1a"],
  ["#ff6a1a", "#ffcf6b"],
];

export default function Blob({ detail, reduced }: { detail: number; reduced: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const { size } = useThree();
  const portrait = size.width < size.height * 0.9;
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, detail), [detail]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: blobVert,
        fragmentShader: blobFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uAmp: { value: 0.28 },
          uFreq: { value: 1.3 },
          uVel: { value: 0 },
          uOpacity: { value: 1 },
          uPointer: { value: new THREE.Vector3() },
          uLight: { value: new THREE.Vector3(1, 1, 1) },
          uColorA: { value: new THREE.Color(CHAPTERS[0][0]) },
          uColorB: { value: new THREE.Color(CHAPTERS[0][1]) },
        },
      }),
    []
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const cA = useMemo(() => new THREE.Color(), []);
  const cB = useMemo(() => new THREE.Color(), []);

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const k = 1 - Math.pow(0.003, dt);
    const u = mat.uniforms;
    const t = state.clock.elapsedTime;
    u.uTime.value = reduced ? 1 : t;

    // ----- Chorégraphie selon la progression du visiteur
    let scale = 0;
    let amp = 0.28;
    const heroX = portrait ? 0 : 2.4;
    const heroY = portrait ? 1.1 : 0.1;
    target.set(heroX, heroY, 0);
    if (S.universActive < 0.5 && S.sig < 0.995) {
      // hero → séquence signature : recule derrière le nom, puis engloutit la caméra (transition)
      const grow = smooth(0.42, 0.62, S.sig);
      const vanish = smooth(0.62, 0.78, S.sig);
      target.set(
        THREE.MathUtils.lerp(heroX, 0, smooth(0, 0.3, S.sig)),
        THREE.MathUtils.lerp(heroY, 0, smooth(0, 0.3, S.sig)),
        THREE.MathUtils.lerp(0, -3, smooth(0, 0.3, S.sig)) + grow * 6.2
      );
      scale = (portrait ? 1.05 : 1.35) * (1 - S.hero * 0.15) * (1 - vanish) + grow * 1.5;
      amp = 0.28 + grow * 0.16;
    }
    if (S.universActive > 0.5) {
      target.set(portrait ? 0 : -2.7, portrait ? 1.6 : -0.1, 0);
      scale = portrait ? 0.95 : 1.55;
      const c = Math.min(3, Math.max(0, S.chapter));
      const i = Math.floor(c);
      const f = smooth(0, 1, c - i);
      const a = CHAPTERS[i];
      const b = CHAPTERS[Math.min(3, i + 1)];
      cA.set(a[0]).lerp(tmpC.set(b[0]), f);
      cB.set(a[1]).lerp(tmpC.set(b[1]), f);
      u.uColorA.value.lerp(cA, k);
      u.uColorB.value.lerp(cB, k);
      amp = [0.26, 0.34, 0.4, 0.3][i];
      u.uFreq.value += ([1.3, 2.1, 1.0, 1.6][i] - u.uFreq.value) * k * 0.5;
    } else {
      u.uColorA.value.lerp(cA.set(CHAPTERS[0][0]), k);
      u.uColorB.value.lerp(cB.set(CHAPTERS[0][1]), k);
    }
    m.position.lerp(target, k);
    const s = THREE.MathUtils.lerp(m.scale.x, scale, k);
    m.scale.setScalar(s);
    m.visible = s > 0.01;
    u.uAmp.value += (amp - u.uAmp.value) * k;
    u.uVel.value += (S.velocity - u.uVel.value) * k;
    u.uPointer.value.set(S.pointer.x, S.pointer.y, 0);
    u.uLight.value.set(Math.cos(t * 0.4) * 2 + S.pointer.x * 3, 1.5 + S.pointer.y * 2, 2);
    m.rotation.y += dt * 0.15 * (reduced ? 0 : 1);
    m.rotation.x = S.pointer.y * 0.25;
  });

  return <mesh ref={mesh} geometry={geo} material={mat} />;
}
const tmpC = new THREE.Color();
