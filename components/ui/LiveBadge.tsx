"use client";
/** Statut Twitch réel (route /api/twitch) avec repli sur le prochain créneau du planning. */
import { useEffect, useState } from "react";
import { socials, twitchSchedule } from "@/content/site";

type Live = { configured: boolean; live: boolean; title?: string | null; viewers?: number };
const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export function nextSlot(now = new Date()) {
  for (let add = 0; add < 8; add++) {
    const d = new Date(now);
    d.setDate(now.getDate() + add);
    const name = DAYS[d.getDay()];
    const slot = twitchSchedule.find((s) => s.day === name);
    if (!slot) continue;
    const [h, m] = slot.time.split(":").map(Number);
    d.setHours(h, m, 0, 0);
    if (d > now) return { ...slot, when: add === 0 ? "Ce soir" : add === 1 ? "Demain" : name };
  }
  return null;
}

export function useLive() {
  const [s, setS] = useState<Live | null>(null);
  useEffect(() => {
    if (window.__ENZO_PREVIEW__) return setS({ configured: false, live: false });
    let alive = true;
    const load = () =>
      fetch("/api/twitch")
        .then((r) => r.json())
        .then((j) => alive && setS(j))
        .catch(() => alive && setS({ configured: false, live: false }));
    load();
    const t = setInterval(load, 90_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  return s;
}

export default function LiveBadge() {
  const s = useLive();
  const [slot, setSlot] = useState<ReturnType<typeof nextSlot>>(null);
  useEffect(() => setSlot(nextSlot()), []);
  const live = s?.live;
  return (
    <a className={`live-badge${live ? " is-live" : ""}`} href={socials.twitch.url} target="_blank" rel="noopener">
      <i aria-hidden />
      {live ? (
        <span>En live sur Twitch{s?.viewers ? ` · ${s.viewers.toLocaleString("fr-FR")} viewers` : ""}</span>
      ) : slot ? (
        <span>Prochain live · {slot.when} {slot.time}</span>
      ) : (
        <span>Lives sur Twitch</span>
      )}
    </a>
  );
}
