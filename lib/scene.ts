/**
 * État partagé DOM ⇄ WebGL. Les ScrollTriggers écrivent, la scène R3F lit à chaque frame.
 * Objet mutable (pas de re-render React) : zéro coût pendant le scroll.
 */
export const S = {
  hero: 0, // 0 → 1 en quittant le hero
  sig: 0, // séquence signature ENZO PRER (épinglée)
  videos: 0, // galerie horizontale
  videosActive: 0,
  univers: 0,
  chapter: 0, // 0..3 (float pendant la transition)
  universActive: 0,
  music: 0,
  musicActive: 0,
  signup: 0,
  signupActive: 0,
  velocity: 0, // vitesse de scroll normalisée (-1..1)
  pointer: { x: 0, y: 0 }, // -1..1 (souris ou doigt)
  touching: false,
};

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
if (typeof window !== "undefined") (window as unknown as { __ENZO_S: typeof S }).__ENZO_S = S;
