"use client";
/**
 * MUSIQUE — transition (le mot MUSIQUE traverse l'écran, le fond vire au bleu nuit)
 * → scène épinglée : la pochette du prochain morceau arrive en 3D, le vinyle sort
 * → lecteur AK (extraits réels) + discographie AK en coverflow.
 */
import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { S } from "@/lib/scene";
import { release } from "@/content/site";
import AkIsland, { type AkReady } from "@/components/ak/AkIsland";
import SplitText from "@/components/ui/SplitText";
import Countdown from "@/components/ui/Countdown";
import Magnetic from "@/components/ui/Magnetic";
import Icon from "@/components/ui/Icon";

declare global {
  interface Window { __ENZO_TRACKS__?: unknown[] }
}
if (typeof window !== "undefined") {
  const palettes = [["#ff6a1a", "#3b4bff", "linear-gradient(135deg,#ff6a1a,#3b4bff)"], ["#3b4bff", "#ff6a1a", "conic-gradient(from 200deg,#07070b,#3b4bff,#ff6a1a,#07070b)"], ["#ff6a1a", "#ffb347", "radial-gradient(circle at 50% 120%,#ffb347,#ff6a1a 45%,#07070b)"]];
  window.__ENZO_TRACKS__ = release.tracks.map((t, i) => ({ t: t.t, a: t.a, d: 30, c1: palettes[i % 3][0], c2: palettes[i % 3][1], cover: palettes[i % 3][2] }));
}

/** Colle : branche le lecteur AK sur de vrais fichiers audio (extraits 30 s). */
const playerReady: AkReady = ({ root }) => {
  const audio = new Audio();
  audio.preload = "none";
  const box = root.querySelector(".ak-gmu") as HTMLElement;
  const title = root.querySelector("[data-title]") as HTMLElement;
  const note = document.createElement("p");
  note.className = "enzo-note";
  note.setAttribute("aria-live", "polite");
  box?.querySelector(".ak-gmu__main")?.appendChild(note);
  const srcFor = () => release.tracks.find((t) => t.t === title.textContent)?.src || "";
  const sync = () => {
    const src = srcFor();
    const playing = box.classList.contains("is-playing");
    note.textContent = src ? "" : "Extrait disponible à la sortie — active les notifs en avant-première.";
    if (!src) return audio.pause();
    if (audio.dataset.src !== src) {
      audio.src = src;
      audio.dataset.src = src;
    }
    if (playing) audio.play().catch(() => {});
    else audio.pause();
  };
  const mo = new MutationObserver(sync);
  mo.observe(box, { attributes: true, attributeFilter: ["class"] });
  mo.observe(title, { childList: true, characterData: true, subtree: true });
  sync();
  return () => (mo.disconnect(), audio.pause());
};

export default function Musique() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // fond qui évolue progressivement vers le bleu nuit
      gsap.fromTo(".mus-bg", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: ".mus-wipe", start: "top bottom", end: "bottom top", scrub: true } });
      if (reduce) {
        ScrollTrigger.create({ trigger: ".mus-pin", start: "top center", end: "bottom center", onToggle: (s) => ((S.musicActive = s.isActive ? 1 : 0), (S.music = 0.6)) });
        return;
      }
      // le mot traverse l'écran (objet qui traverse) avec bascule de perspective
      gsap.fromTo(".mus-word", { xPercent: 40, rotationY: -25 }, { xPercent: -80, rotationY: 25, ease: "none", scrollTrigger: { trigger: ".mus-wipe", start: "top bottom", end: "bottom top", scrub: 0.5 } });
      const mobile = innerWidth < 768;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".mus-pin",
          start: "top top",
          end: mobile ? "+=150%" : "+=200%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onUpdate: (s) => (S.music = s.progress),
          onToggle: (s) => (S.musicActive = s.isActive ? 1 : 0),
        },
      });
      tl.from(".mus-copy .kicker", { opacity: 0, y: 20, duration: 0.1 }, 0.05)
        .from(".mus-title .ch", { yPercent: 110, opacity: 0, rotationX: -70, stagger: 0.01, duration: 0.2 }, 0.08)
        .from(".mus-title", { scale: 1.3, duration: 0.35 }, 0.08)
        .from(".mus-copy .countdown > div", { opacity: 0, y: 30, stagger: 0.03, duration: 0.12 }, 0.35)
        .from(".mus-copy .mus-actions", { opacity: 0, y: 30, duration: 0.12 }, 0.45)
        .to(".mus-copy", { opacity: 0.0, y: -40, duration: 0.12 }, 0.88);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="musique" className="mus" aria-labelledby="mus-h">
      <div className="mus-bg" aria-hidden />
      <div className="mus-wipe" aria-hidden>
        <span className="mus-word">MUSIQUE</span>
      </div>
      <div className="mus-pin">
        <div className="mus-copy wrap">
          <p className="kicker">Prochaine sortie · {release.type}</p>
          <SplitText as="h2" text={release.title} className="mus-title" />
          <span id="mus-h" className="sr-only">Musique — {release.title}</span>
          <Countdown to={release.date} />
          <div className="mus-actions">
            <Magnetic>
              <a className="btn btn-solid" href={release.presaveUrl} target="_blank" rel="noopener">
                <Icon name="spotify" size={18} /> Pré-enregistrer
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn btn-ghost" href="#avant-premiere">
                <Icon name="bell" size={18} /> Écouter avant tout le monde
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
      <div className="mus-after wrap">
        {/* AK Design : AlphaKorner/gal-lecteur-musique */}
        <AkIsland
          name="music-player"
          onReady={playerReady}
          glueCss=".ak-body{min-height:0!important;padding:0!important;background:transparent!important;display:block!important}.ak-gmu{margin:0 auto}.ak-gmu__title{font-family:Unbounded,Outfit,sans-serif}.enzo-note{margin:10px 0 0;font-size:13px;color:var(--ak-gmu-muted)}"
        />
        {/* AK Design : AlphaKorner/gal-coverflow */}
        <AkIsland
          name="discographie"
          glueCss=".ak-body{min-height:0!important;overflow:visible!important;background:transparent!important;padding:clamp(40px,8vh,90px) 0!important}.ak-gcf{margin:0 auto;width:100%}.ak-gcf__h{font-family:Unbounded,Space Grotesk,sans-serif}"
        />
      </div>
    </section>
  );
}
