"use client";
import AkIsland, { type AkReady } from "@/components/ak/AkIsland";
import SplitText from "@/components/ui/SplitText";
import Icon from "@/components/ui/Icon";
import Magnetic from "@/components/ui/Magnetic";
import { socials } from "@/content/site";
import { submitForm } from "@/lib/api";

/** Communauté — AK Design : AlphaKorner/spaceui-community-wall. Les mots partent en modération (/api/communaute). */
const ready: AkReady = ({ root }) => {
  const onClick = (e: Event) => {
    if ((e.target as HTMLElement).closest("#wall-submit") === null) return;
    const name = (root.getElementById("wall-name") as HTMLInputElement).value.trim();
    const message = (root.getElementById("wall-message") as HTMLTextAreaElement).value.trim();
    if (message) submitForm("communaute", { name, message }).catch(() => {});
  };
  root.addEventListener("click", onClick, true); // capture : lu avant que le composant ne vide les champs
  return () => root.removeEventListener("click", onClick, true);
};

export default function Communaute() {
  return (
    <section id="communaute" className="commu" aria-labelledby="com-h">
      <div className="wrap">
        <header className="sec-head commu-head">
          <div>
            <p className="kicker">Communauté</p>
            <SplitText as="h2" text="Le mur de la commu" className="h-xl reveal-chars" />
            <span id="com-h" className="sr-only">Le mur de la commu</span>
            <p className="lead">Fais glisser le mur, lis les messages et laisse le tien. Les vrais échanges continuent sur le Discord.</p>
          </div>
          <Magnetic>
            <a className="btn btn-solid" href={socials.discord.url} target="_blank" rel="noopener">
              <Icon name="discord" size={18} /> Rejoindre le Discord
            </a>
          </Magnetic>
        </header>
        <AkIsland
          name="communaute"
          onReady={ready}
          glueCss=".ak-body{padding:0!important;background:transparent!important}.reui-wrap{max-width:none}.reui-section{margin:0}.reui-panel{border-radius:24px;overflow:hidden}.su-wall{height:min(560px,70vh)}"
        />
      </div>
    </section>
  );
}
