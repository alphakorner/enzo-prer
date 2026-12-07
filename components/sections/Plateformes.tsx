"use client";
/**
 * PLATEFORMES — bandeau AK (marquee) + cartes réseaux en parallaxe 3D multicouche.
 * Twitch : statut live réel + planning. Cartes inclinables au doigt / à la souris.
 */
import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { socials, twitchSchedule, type Platform } from "@/content/site";
import AkIsland from "@/components/ak/AkIsland";
import Icon from "@/components/ui/Icon";
import Magnetic from "@/components/ui/Magnetic";
import SplitText from "@/components/ui/SplitText";
import { useLive } from "@/components/ui/LiveBadge";

const ORDER: Platform[] = ["tiktok", "youtube", "twitch", "instagram", "spotify", "discord", "snapchat", "x"];

function tilt(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--rx", `${-y * 10}deg`);
  el.style.setProperty("--ry", `${x * 12}deg`);
  el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
  el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
}
function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
}

export default function Plateformes() {
  const root = useRef<HTMLElement>(null);
  const live = useLive();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".plat-head .ch", { yPercent: 120, stagger: 0.025, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".plat-head", start: "top 80%" } });
      // parallaxe multicouche : chaque colonne / couche à sa vitesse
      gsap.utils.toArray<HTMLElement>(".pcard").forEach((c, i) => {
        gsap.fromTo(c, { y: 80 + (i % 3) * 50, opacity: 0 }, {
          y: -((i % 3) * 30), opacity: 1, ease: "none",
          scrollTrigger: { trigger: c, start: "top bottom", end: "bottom 30%", scrub: 0.6 },
        });
        gsap.to(c.querySelector(".pcard-icon"), { yPercent: -60, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="reseaux" className="plat" aria-labelledby="plat-h">
      {/* AK Design : AlphaKorner/txt-marquee */}
      <AkIsland name="marquee" className="ak-band" glueCss=".ak-body{min-height:0!important;display:block!important;background:transparent!important}.ak-mq-stage{padding:8px 0 0}" />
      <div className="wrap">
        <header className="plat-head">
          <p className="kicker">Plateformes</p>
          <SplitText as="h2" text="Un créateur, partout" className="h-xl" />
          <span id="plat-h" className="sr-only">Un créateur, partout</span>
        </header>
        <div className="plat-grid">
          {ORDER.map((p) => {
            const s = socials[p];
            const isTwitch = p === "twitch";
            return (
              <article key={p} className={`pcard pcard-${p}`} onPointerMove={tilt} onPointerLeave={untilt}>
                <div className="pcard-in">
                  <span className="pcard-icon"><Icon name={p} size={34} /></span>
                  <h3>{s.label}</h3>
                  <p className="pcard-handle">{s.handle}</p>
                  <p>{s.desc}</p>
                  {isTwitch ? (
                    <div className="twitch-box">
                      <p className={`twitch-state${live?.live ? " on" : ""}`}>
                        <i aria-hidden /> {live?.live ? `En live : ${live.title ?? "rejoins-nous"}` : "Hors ligne pour le moment"}
                      </p>
                      <ul>
                        {twitchSchedule.map((d) => (
                          <li key={d.day}><b>{d.day}</b> <span>{d.time}</span> <small>{d.what}</small></li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    s.stat && <p className="pcard-stat">{s.stat}</p>
                  )}
                  <Magnetic className="pcard-cta">
                    <a className="btn btn-small" href={s.url} target="_blank" rel="noopener">
                      {s.cta} <Icon name="arrow" size={16} />
                    </a>
                  </Magnetic>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
