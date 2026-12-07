/** Miniature générée (dégradé de marque + typographie) tant qu'aucune vraie miniature n'est fournie. */
import type { Video } from "@/content/site";
import Icon from "./Icon";

const ICON: Record<Video["platform"], string> = { youtube: "youtube", shorts: "youtube", tiktok: "tiktok", twitch: "twitch" };
const LABEL: Record<Video["platform"], string> = { youtube: "YouTube", shorts: "Shorts", tiktok: "TikTok", twitch: "Twitch" };

export default function VideoArt({ v }: { v: Video }) {
  const thumb = v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : null;
  return (
    <div className="vart" style={{ ["--a" as string]: v.hue[0], ["--b" as string]: v.hue[1] }}>
      {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="vart-type" aria-hidden>{v.kicker}</span>}
      <span className="vart-plat">
        <Icon name={ICON[v.platform]} size={16} /> {LABEL[v.platform]}
      </span>
      <span className="vart-dur">{v.duration}</span>
      <span className="vart-play" aria-hidden>
        <Icon name="play" size={22} />
      </span>
    </div>
  );
}
export { LABEL as PLATFORM_LABEL };
