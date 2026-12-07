"use client";
/** Lecteur en modale : YouTube (nocookie) si consentement + identifiant, sinon lien vers la plateforme. */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Video } from "@/content/site";
import { getConsent, setConsent } from "@/lib/api";
import Icon from "./Icon";
import VideoArt, { PLATFORM_LABEL } from "./VideoArt";

export default function VideoModal({ video, onClose }: { video: Video | null; onClose: () => void }) {
  const [embeds, setEmbeds] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setEmbeds(!!getConsent()?.embeds);
    const on = (e: Event) => setEmbeds(!!(e as CustomEvent).detail?.embeds);
    window.addEventListener("enzo:consent", on);
    return () => window.removeEventListener("enzo:consent", on);
  }, []);
  useEffect(() => {
    if (!video) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    document.documentElement.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.classList.remove("modal-open");
      prev?.focus?.();
    };
  }, [video, onClose]);

  const canEmbed = video?.youtubeId && embeds && !window.__ENZO_PREVIEW__;
  return (
    <AnimatePresence>
      {video && (
        <motion.div
          className="vmodal"
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="vmodal-box"
            initial={{ y: 60, scale: 0.94, clipPath: "inset(18% 8% 18% 8% round 28px)" }}
            animate={{ y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
            exit={{ y: 40, scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 24 }}
          >
            <button ref={closeRef} className="vmodal-close" onClick={onClose} aria-label="Fermer">
              <Icon name="close" />
            </button>
            <div className="vmodal-media">
              {canEmbed ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                  title={video.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <VideoArt v={video} />
              )}
            </div>
            <div className="vmodal-info">
              <p className="kicker">{video.kicker} · {PLATFORM_LABEL[video.platform]} · {video.duration}</p>
              <h3>{video.title}</h3>
              <div className="vmodal-actions">
                <a className="btn btn-solid" href={video.url} target="_blank" rel="noopener">
                  Regarder sur {PLATFORM_LABEL[video.platform]} <Icon name="arrow" size={18} />
                </a>
                {video.youtubeId && !embeds && (
                  <button className="btn btn-ghost" onClick={() => setConsent({ audience: !!getConsent()?.audience, embeds: true })}>
                    Lire ici (active le lecteur YouTube)
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
