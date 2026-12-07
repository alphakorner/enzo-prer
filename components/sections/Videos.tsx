"use client";
/**
 * VIDÉOS — galerie horizontale pilotée par le scroll vertical (desktop) / galerie tactile native (mobile).
 * Profondeur : chaque carte pivote et recule selon sa distance au centre. Révélation par masque.
 */
import { motion } from "framer-motion";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { S } from "@/lib/scene";
import { videos, type Video } from "@/content/site";
import SplitText from "@/components/ui/SplitText";
import VideoArt from "@/components/ui/VideoArt";
import VideoModal from "@/components/ui/VideoModal";
import Icon from "@/components/ui/Icon";

const FILTERS = [
  { id: "all", label: "Tout" },
  { id: "youtube", label: "YouTube" },
  { id: "tiktok", label: "TikTok" },
  { id: "shorts", label: "Shorts" },
  { id: "twitch", label: "Twitch" },
] as const;

export default function Videos() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [open, setOpen] = useState<Video | null>(null);
  const list = useMemo(() => (filter === "all" ? videos : videos.filter((v) => v.platform === filter)), [filter]);

  useLayoutEffect(() => {
    const el = root.current!;
    const tr = track.current!;
    const ctx = gsap.context(() => {
      gsap.from(".vid-head .ch", { yPercent: 120, stagger: 0.03, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 75%" } });

      const mm = gsap.matchMedia();
      mm.add({ desk: "(min-width: 768px) and (prefers-reduced-motion: no-preference)", mob: "(max-width: 767px)" }, (c) => {
        const { desk } = c.conditions as { desk: boolean };
        const cards = gsap.utils.toArray<HTMLElement>(".vcard", tr);
        const depth = () => {
          const mid = innerWidth / 2;
          cards.forEach((card) => {
            const r = card.getBoundingClientRect();
            const d = gsap.utils.clamp(-1.4, 1.4, (r.left + r.width / 2 - mid) / mid);
            gsap.set(card, { rotationY: d * -18, z: -Math.abs(d) * 160, transformPerspective: 1100 });
          });
        };
        if (desk) {
          const dist = () => Math.max(0, tr.scrollWidth - innerWidth + innerWidth * 0.08);
          const tween = gsap.to(tr, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: {
              trigger: ".vid-pin",
              start: "top top",
              end: () => "+=" + dist(),
              pin: true,
              scrub: 0.7,
              invalidateOnRefresh: true,
              onUpdate: (s) => {
                S.videos = s.progress;
                depth();
              },
            },
          });
          // révélation des miniatures par masque, synchronisée au défilement horizontal
          cards.forEach((card) => {
            gsap.fromTo(
              card.querySelector(".vart"),
              { clipPath: "inset(0% 100% 0% 0% round 22px)" },
              {
                clipPath: "inset(0% 0% 0% 0% round 22px)",
                ease: "none",
                scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 55%", scrub: true },
              }
            );
          });
          depth();
        } else {
          // mobile : swipe natif, effets pilotés par la position dans le scroller
          let raf = 0;
          const onScroll = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
              depth();
              S.videos = tr.scrollLeft / Math.max(1, tr.scrollWidth - tr.clientWidth);
            });
          };
          tr.addEventListener("scroll", onScroll, { passive: true });
          depth();
          gsap.from(cards, { clipPath: "inset(0% 0% 100% 0% round 22px)", y: 40, stagger: 0.08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: tr, start: "top 85%" } });
          return () => tr.removeEventListener("scroll", onScroll);
        }
      });
      // créé après l'épinglage pour inclure l'espace d'épinglage dans sa plage
      ScrollTrigger.create({
        trigger: el,
        start: "top 70%",
        end: "bottom 30%",
        onToggle: (s) => (S.videosActive = s.isActive ? 1 : 0),
      });
    }, el);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => (cancelAnimationFrame(id), ctx.revert());
  }, [list]);

  const scrollBy = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section ref={root} id="videos" className="vid" aria-labelledby="vid-title">
      <div className="vid-pin">
        <header className="vid-head wrap">
          <div>
            <p className="kicker">Vidéos · YouTube · TikTok · Twitch</p>
            <SplitText as="h2" text="Les dernières vidéos" className="h-xl" />
            <span id="vid-title" className="sr-only">Les dernières vidéos</span>
          </div>
          <div className="chips" role="group" aria-label="Filtrer par plateforme">
            {FILTERS.map((f) => (
              <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {filter === f.id && <motion.span layoutId="chip-pill" className="chip-pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span>{f.label}</span>
              </button>
            ))}
          </div>
        </header>
        <div ref={track} className="vid-track" tabIndex={0} aria-label="Galerie de vidéos, faites défiler">
          {list.map((v, i) => (
            <article key={v.id} className="vcard">
              <button className="vcard-btn" onClick={() => setOpen(v)} aria-label={`Lire : ${v.title}`}>
                <VideoArt v={v} />
                <div className="vcard-meta">
                  <span className="vcard-n">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{v.title}</h3>
                  <time dateTime={v.date}>{new Date(v.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</time>
                </div>
              </button>
            </article>
          ))}
          <article className="vcard vcard-end">
            <a href="https://www.youtube.com/" target="_blank" rel="noopener" className="vcard-all">
              <span>Toutes les vidéos</span>
              <Icon name="arrow" size={40} />
            </a>
          </article>
        </div>
        <div className="vid-nav wrap" aria-hidden>
          <button className="round" onClick={() => scrollBy(-1)} tabIndex={-1}><Icon name="chevronLeft" /></button>
          <button className="round" onClick={() => scrollBy(1)} tabIndex={-1}><Icon name="chevronRight" /></button>
        </div>
      </div>
      <VideoModal video={open} onClose={() => setOpen(null)} />
    </section>
  );
}
