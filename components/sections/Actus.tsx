"use client";
import AkIsland, { type AkReady } from "@/components/ak/AkIsland";
import { socials } from "@/content/site";

/** Actus — AK Design : AlphaKorner/gal-grille-filtres. Chaque actu ouvre sa destination réelle. */
const TARGET: Record<string, string> = {
  Live: socials.twitch.url,
  Vidéo: socials.youtube.url,
  Musique: "#musique",
  Collab: "#collabs",
};

const ready: AkReady = ({ root }) => {
  const on = (e: Event) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>(".ak-ggr__link");
    if (!a) return;
    const tag = a.querySelector(".ak-ggr__tag")?.textContent?.trim() || "";
    const url = TARGET[tag];
    if (!url) return;
    if (url.startsWith("#")) document.querySelector(url)?.scrollIntoView({ behavior: "smooth" });
    else window.open(url, "_blank", "noopener");
  };
  root.addEventListener("click", on);
  return () => root.removeEventListener("click", on);
};

export default function Actus() {
  return (
    <section id="actus" className="actus" aria-label="Actualités">
      <AkIsland
        name="actus"
        onReady={ready}
        glueCss=".ak-body{min-height:0!important;background:transparent!important;padding:0 16px!important}.ak-ggr{margin:0 auto}.ak-ggr__h{font-family:Unbounded,Inter,sans-serif;letter-spacing:-.03em}"
      />
    </section>
  );
}
