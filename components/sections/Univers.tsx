"use client";
/**
 * UNIVERS — sticky storytelling : le décor (blob 3D + numéro géant) reste fixe pendant que
 * les chapitres défilent. Titres en perspective, textes révélés mot à mot, matière 3D qui change.
 */
import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { S } from "@/lib/scene";
import { chapters } from "@/content/site";
import SplitText from "@/components/ui/SplitText";

export default function Univers() {
  const root = useRef<HTMLElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ".univ-chapters",
        start: "top 60%",
        end: "bottom 40%",
        onToggle: (s) => (S.universActive = s.isActive ? 1 : 0),
        onUpdate: (s) => {
          S.univers = s.progress;
          S.chapter = Math.min(3, s.progress * 3.6);
          const n = Math.min(3, Math.floor(s.progress * 4));
          if (num.current && num.current.dataset.n !== String(n)) {
            num.current.dataset.n = String(n);
            gsap.fromTo(num.current, { yPercent: 40, opacity: 0, rotationX: -60 }, { yPercent: 0, opacity: 1, rotationX: 0, duration: 0.7, ease: "expo.out" });
            num.current.textContent = chapters[n].n;
          }
        },
      });
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>(".chap").forEach((chap) => {
        // titre XXL : bascule 3D → plan de l'écran → repart (perspective au défilement)
        gsap.fromTo(
          chap.querySelector("h3"),
          { rotationX: 55, yPercent: 60, opacity: 0, transformPerspective: 700, transformOrigin: "50% 100%" },
          { rotationX: 0, yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: chap, start: "top 90%", end: "top 45%", scrub: 0.6 } }
        );
        gsap.to(chap.querySelector("h3"), {
          rotationX: -35, scale: 0.92, opacity: 0.15, ease: "none",
          scrollTrigger: { trigger: chap, start: "bottom 55%", end: "bottom 10%", scrub: 0.6 },
        });
        gsap.fromTo(chap.querySelectorAll("p .w"), { opacity: 0.12, y: 10 }, {
          opacity: 1, y: 0, stagger: 0.04, ease: "none",
          scrollTrigger: { trigger: chap, start: "top 70%", end: "center 50%", scrub: 0.5 },
        });
      });
      // titre de section : changement d'échelle progressif
      gsap.fromTo(".univ-title", { scale: 1.35, opacity: 0.2 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: 0.6 } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="univers" className="univ" aria-labelledby="univ-h">
      <div className="univ-grid wrap">
        <div className="univ-sticky">
          <p className="kicker">L'univers</p>
          <h2 id="univ-h" className="univ-title h-xl">Son histoire</h2>
          <span ref={num} className="univ-num" data-n="0" aria-hidden>
            01
          </span>
        </div>
        <div className="univ-chapters">
          {chapters.map((c) => (
            <article key={c.n} className={`chap tone-${c.tone}`}>
              <span className="chap-n">{c.n}</span>
              <h3>{c.title}</h3>
              <SplitText as="p" text={c.text} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
