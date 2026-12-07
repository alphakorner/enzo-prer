"use client";
/**
 * Racine client : scène WebGL (selon le niveau de l'appareil), navigation, sections, cookies, pied de page.
 */
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { S } from "@/lib/scene";
import { detectTier, reducedMotion, type Tier } from "@/lib/quality";
import { CONSENT_KEY, getConsent, setConsent } from "@/lib/api";
import { release } from "@/content/site";
import AkIsland, { type AkReady } from "@/components/ak/AkIsland";
import Signature from "./sections/Signature";
import Videos from "./sections/Videos";
import Tiktok from "./sections/Tiktok";
import Univers from "./sections/Univers";
import Chiffres from "./sections/Chiffres";
import Plateformes from "./sections/Plateformes";
import Actus from "./sections/Actus";
import Musique from "./sections/Musique";
import AvantPremiere from "./sections/AvantPremiere";
import Collabs from "./sections/Collabs";
import Communaute from "./sections/Communaute";
import Legal from "./sections/Legal";
import XRButton from "./ui/XRButton";

const Stage = dynamic(() => import("./three/Stage"), { ssr: false });

/* ---------- Colle navigation (AK nav-burger-fullscreen) : ancres réelles + fermeture */
const NAV_GLUE = `
:host{position:fixed;inset:0;z-index:60;pointer-events:none}
.ak-body{display:block!important;min-height:0!important;height:100%!important;overflow:visible!important;background:none!important}
.ak-bg-phone{width:100vw!important;height:100vh!important;height:100dvh!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important}
.ak-bg-head{pointer-events:none;padding:clamp(14px,2.4vw,26px) clamp(16px,3vw,32px) 12px}
.ak-bg-head>*{pointer-events:auto}
.ak-bg-logo{font-family:Unbounded,system-ui,sans-serif;font-weight:800;font-size:16px;letter-spacing:-.01em}
.ak-bg-overlay{pointer-events:auto}
.ak-bg-page{display:none}
.ak-bg-list{max-width:900px}
@media(min-width:900px){.ak-bg-item a{font-size:clamp(44px,6vw,76px)}.ak-bg-overlay{padding-left:max(6vw,32px)}}
`;
const navReady: AkReady = ({ root }) => {
  const go = (e: Event) => {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    e.preventDefault();
    const target = href === "#top" ? document.body : document.querySelector(href);
    setTimeout(() => target?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" }), a?.closest(".ak-bg-overlay") ? 420 : 0);
  };
  root.addEventListener("click", go);
  return () => root.removeEventListener("click", go);
};

/* ---------- Colle cookies (AK ovl-cookie-consent) : choix mémorisé + consentement lecteurs */
const COOKIE_GLUE = `.ak-body{min-height:0!important;background:none!important}.ak-ck{z-index:70}.ak-ck-fab{z-index:55}`;
const cookieReady: AkReady = ({ root }) => {
  const ck = root.getElementById("ak-ck")!;
  const fab = root.getElementById("ak-ck-fab")!;
  const box = (n: string) => root.querySelector<HTMLInputElement>(`input[name="${n}"]`)!;
  const saved = getConsent();
  if (saved) {
    box("audience").checked = saved.audience;
    box("perso").checked = saved.embeds;
    ck.classList.add("hide");
    fab.classList.add("show");
    const st = root.getElementById("ak-ck-state");
    if (st) st.textContent = [saved.audience, saved.embeds].filter(Boolean).length ? "personnalisés" : "refusés";
  }
  const save = () => setTimeout(() => setConsent({ audience: box("audience").checked, embeds: box("perso").checked }), 0);
  const onClick = (e: Event) => {
    if ((e.target as HTMLElement).closest("[data-act]")) save();
  };
  root.addEventListener("click", onClick);
  const onConsent = (e: Event) => {
    const d = (e as CustomEvent).detail;
    box("perso").checked = !!d.embeds;
  };
  window.addEventListener("enzo:consent", onConsent);
  return () => (root.removeEventListener("click", onClick), window.removeEventListener("enzo:consent", onConsent));
};
void CONSENT_KEY;

const FOOTER_GLUE = `.ak-body{min-height:0!important;background:transparent!important}.ak-fds-space{display:none}.ak-fds__cta h2{font-family:Unbounded,Inter,sans-serif}.ak-fds__brand{font-family:Unbounded,Inter,sans-serif}`;

// Fond Aurora AK : occupe tout le calque fixe (intégration seulement, code d'origine intact)
const AURORA_GLUE = `.ak-aurora{min-height:100%;height:100%;padding:0}`;

export default function Experience() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setTier(detectTier());
    setReduced(reducedMotion());
    document.documentElement.classList.add("js");
  }, []);

  // pointeur (souris ou doigt) + vitesse de scroll → scène 3D
  useEffect(() => {
    const move = (x: number, y: number) => {
      S.pointer.x = (x / innerWidth) * 2 - 1;
      S.pointer.y = -((y / innerHeight) * 2 - 1);
    };
    const pm = (e: PointerEvent) => move(e.clientX, e.clientY);
    const tm = (e: TouchEvent) => e.touches[0] && move(e.touches[0].clientX, e.touches[0].clientY);
    addEventListener("pointermove", pm, { passive: true });
    addEventListener("touchmove", tm, { passive: true });
    const vel = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (s) => {
        S.velocity = gsap.utils.clamp(-1, 1, s.getVelocity() / 4000);
        document.documentElement.style.setProperty("--progress", String(s.progress));
      },
    });
    const decay = () => {
      S.velocity *= 0.92;
    };
    gsap.ticker.add(decay);
    return () => {
      removeEventListener("pointermove", pm);
      removeEventListener("touchmove", tm);
      vel.kill();
      gsap.ticker.remove(decay);
    };
  }, []);

  // titres génériques révélés caractère par caractère + recalcul après chargement des polices
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".reveal-chars").forEach((h) =>
        gsap.from(h.querySelectorAll(".ch"), { yPercent: 120, rotate: 5, stagger: 0.025, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } })
      );
    });
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    addEventListener("load", refresh);
    const t = setTimeout(refresh, 1500);
    return () => (ctx.revert(), removeEventListener("load", refresh), clearTimeout(t));
  }, []);

  return (
    <>
      <div className="stage" aria-hidden>
        {/* AK Design : AlphaKorner/bg-aurora — fond global sous la scène WebGL */}
        {tier && tier !== "low" && <AkIsland name="aurora" className="stage-aurora" glueCss={AURORA_GLUE} />}
        {tier && tier !== "none" ? <Stage tier={tier} reduced={reduced} title={release.title} /> : <div className="stage-fallback" />}
        <div className="grain" />
      </div>
      <div className="progress" aria-hidden />
      {/* AK Design : AlphaKorner/nav-burger-fullscreen */}
      <AkIsland name="nav-burger" glueCss={NAV_GLUE} onReady={navReady} label="Navigation principale" />
      <main>
        <Signature />
        <Videos />
        <Tiktok />
        <Univers />
        <Chiffres />
        <Plateformes />
        <Actus />
        <Musique />
        <AvantPremiere />
        <Collabs />
        <Communaute />
        <Legal />
      </main>
      {/* AK Design : AlphaKorner/blk-footer-dark-social */}
      <AkIsland name="footer" glueCss={FOOTER_GLUE} onReady={navReady} />
      {/* AK Design : AlphaKorner/ovl-cookie-consent */}
      <AkIsland name="cookies" glueCss={COOKIE_GLUE} onReady={cookieReady} />
      {tier && tier !== "none" && <XRButton />}
    </>
  );
}
