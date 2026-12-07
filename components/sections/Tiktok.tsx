"use client";
import AkIsland from "@/components/ak/AkIsland";
import SplitText from "@/components/ui/SplitText";

/** TikTok — AK Design : AlphaKorner/kibo-reel (scroller vertical façon Reels, snap natif tactile) */
export default function Tiktok() {
  return (
    <section id="tiktok" className="tik" aria-labelledby="tik-h">
      <div className="wrap tik-grid">
        <header>
          <p className="kicker">TikTok</p>
          <SplitText as="h2" text="Le format court" className="h-xl reveal-chars" />
          <span id="tik-h" className="sr-only">Le format court</span>
          <p className="lead">Glisse dans le cadre comme sur ton téléphone : un TikTok par écran, like et partage compris.</p>
        </header>
        <AkIsland
          name="tiktok-reel"
          label="Derniers TikTok d'Enzo Prer"
          glueCss=".ak-body{padding:0!important;background:transparent!important}.reui-wrap{max-width:none}.reui-section{margin:0}.kib-reel-shell{justify-content:flex-start}.kib-reel-side h3{font-size:15px}.kib-reel-side p{font-size:14px}"
        />
      </div>
    </section>
  );
}
