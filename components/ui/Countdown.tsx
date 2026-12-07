"use client";
import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
export default function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : Math.max(0, new Date(to).getTime() - now);
  const d = Math.floor(diff / 864e5);
  const h = Math.floor(diff / 36e5) % 24;
  const m = Math.floor(diff / 6e4) % 60;
  const s = Math.floor(diff / 1e3) % 60;
  if (now !== null && diff === 0) return <p className="countdown-out">Disponible maintenant</p>;
  return (
    <div className="countdown" role="timer" aria-label={`Sortie dans ${d} jours ${h} heures ${m} minutes`}>
      {[
        [d, "jours"],
        [h, "heures"],
        [m, "min"],
        [s, "sec"],
      ].map(([v, l]) => (
        <div key={l as string}>
          <b>{now === null ? "--" : pad(v as number)}</b>
          <small>{l}</small>
        </div>
      ))}
    </div>
  );
}
