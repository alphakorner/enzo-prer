/** Détection du niveau graphique : high / mid / low / none (pas de WebGL). */
export type Tier = "high" | "mid" | "low" | "none";

export function detectTier(): Tier {
  if (typeof window === "undefined") return "mid";
  // ?tier=high|mid|low|none : forçage manuel (tests / démo)
  const forced = new URLSearchParams(location.search).get("tier");
  if (forced === "high" || forced === "mid" || forced === "low" || forced === "none") return forced;
  const c = document.createElement("canvas");
  const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
  if (!gl) return "none";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const mobile = matchMedia("(pointer: coarse)").matches;
  let renderer = "";
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  if (dbg) renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)).toLowerCase();
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software|mali-4|adreno \(tm\) 3|powervr sgx/.test(renderer)) return "low";
  if (mem <= 2 || cores <= 2) return "low";
  if (mobile || mem <= 4 || cores <= 4) return "mid";
  return "high";
}

export const reducedMotion = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export const TIER = {
  high: { particles: 18000, dpr: [1, 2] as [number, number], blobDetail: 96, env: true },
  mid: { particles: 9000, dpr: [1.25, 2] as [number, number], blobDetail: 64, env: false },
  low: { particles: 3500, dpr: [1, 1] as [number, number], blobDetail: 24, env: false },
  none: { particles: 0, dpr: [1, 1] as [number, number], blobDetail: 0, env: false },
};
