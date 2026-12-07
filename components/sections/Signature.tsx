"use client";
/**
 * SÉQUENCE SIGNATURE — hero immersif → le nom ENZO PRER prend de l'ampleur → traversée du nom
 * → transition iris → révélation du manifeste. Section épinglée, pilotée au scroll (scrub, sans hijacking).
 */
import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { S } from "@/lib/scene";
import { site } from "@/content/site";
import SplitText from "@/components/ui/SplitText";
import Magnetic from "@/components/ui/Magnetic";
import LiveBadge from "@/components/ui/LiveBadge";
import Icon from "@/components/ui/Icon";

export default function Signature() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        { reduce: "(prefers-reduced-motion: reduce)", mobile: "(max-width: 767px)", any: "all" },
        (c) => {
          const { reduce, mobile } = c.conditions as { reduce: boolean; mobile: boolean };
          if (reduce) {
            // version sans mouvement : pas d'épinglage, manifeste lisible directement
            ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom top", onUpdate: (s) => ((S.sig = s.progress * 0.35), (S.hero = s.progress)) });
            gsap.set(".sig-iris", { clipPath: "circle(150% at 50% 50%)", position: "relative" });
            return;
          }
          // Entrée du hero au chargement : lettres qui montent depuis le masque (absente en mouvement réduit)
          gsap.from(".sig-name .ch", { yPercent: 110, rotate: 8, duration: 1.2, ease: "expo.out", stagger: 0.045, delay: 0.25 });
          gsap.from(".hero-ui > *", { y: 24, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.8 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: mobile ? "+=230%" : "+=320%",
              pin: ".sig-stage",
              scrub: mobile ? 0.4 : 0.8,
              anticipatePin: 1,
              onUpdate: (s) => {
                S.sig = s.progress;
                S.hero = Math.min(1, s.progress / 0.1);
              },
            },
          });
          tl.to(".hero-ui", { opacity: 0, y: -50, duration: 0.1 }, 0)
            .to(".sig-cue", { opacity: 0, duration: 0.05 }, 0)
            // 1. le nom prend de l'ampleur, bascule en perspective, se remplit
            .to(".sig-name", { scale: mobile ? 1.55 : 2.15, rotationX: 16, duration: 0.4 }, 0)
            .to(".sig-name .l1", { xPercent: mobile ? -4 : -8, duration: 0.4 }, 0)
            .to(".sig-name .l2", { xPercent: mobile ? 4 : 8, duration: 0.4 }, 0)
            .fromTo(".sig-name .l2 .ch", { color: "#ff6a1a" }, { color: "#ffb347", stagger: 0.03, duration: 0.2 }, 0.05)
            .fromTo(".sig-name .l1 .ch", { color: "#f4f4f6" }, { color: "#8d98ff", stagger: 0.03, duration: 0.2 }, 0.15)
            .to(".sig-name .ch", { z: (i) => ((i % 4) - 1.5) * 40, stagger: 0.004, duration: 0.3 }, 0.1)
            // 2. traversée : le nom passe derrière la caméra
            .to(".sig-name", { scale: mobile ? 7 : 11, opacity: 0, duration: 0.18, ease: "power2.in" }, 0.42)
            .fromTo(".sig-sub", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.08 }, 0.3)
            .to(".sig-sub", { opacity: 0, duration: 0.06 }, 0.42)
            // 3. transition iris → nouvelle scène
            .fromTo(".sig-iris", { clipPath: "circle(0% at 50% 55%)" }, { clipPath: "circle(150% at 50% 55%)", duration: 0.16, ease: "power2.inOut" }, 0.55)
            .fromTo(".sig-statement .ch", { opacity: 0.12 }, { opacity: 1, stagger: 0.0028, duration: 0.02 }, 0.68)
            .fromTo(".sig-statement", { scale: 1.08 }, { scale: 1, duration: 0.3 }, 0.62)
            // 4. la scène recule et laisse place aux vidéos (sections qui se superposent)
            .to(".sig-iris", { scale: 0.9, borderRadius: 40, opacity: 0, duration: 0.08 }, 0.92);
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="top" className="sig" aria-label="Enzo Prer">
      <div className="sig-stage">
        <h1 className="sig-name">
          <SplitText text="ENZO" className="l1" />
          <SplitText text="PRER" className="l2" />
        </h1>
        <p className="sig-sub">Créateur de contenu · Humour · Lives · Musique</p>
        <div className="hero-ui">
          <LiveBadge />
          <p className="hero-tagline">{site.tagline}</p>
          <div className="hero-ctas">
            <Magnetic>
              <a className="btn btn-solid" href="#videos">
                <Icon name="play" size={18} /> Voir les vidéos
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn btn-ghost" href="#avant-premiere">
                <Icon name="bell" size={18} /> Avant-premières
              </a>
            </Magnetic>
          </div>
        </div>
        <div className="sig-cue" aria-hidden>
          <span>Scroll</span>
          <i />
        </div>
        <div className="sig-iris">
          <SplitText
            as="p"
            className="sig-statement"
            text="Des sketchs où tout le monde se reconnaît. Des lives qui rassemblent. Une musique qui arrive. Bienvenue chez Enzo."
          />
        </div>
      </div>
    </section>
  );
}
