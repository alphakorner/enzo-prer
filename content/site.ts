/**
 * CONTENU DU SITE — ENZO PRER
 * Tout le contenu éditable est ici. Les valeurs marquées `PLACEHOLDER` sont provisoires :
 * remplace-les par les vrais liens, identifiants vidéo et chiffres avant la mise en ligne.
 */

export const PLACEHOLDER = true as const;

export type Platform = "youtube" | "tiktok" | "twitch" | "instagram" | "snapchat" | "spotify" | "discord" | "x";

export const site = {
  name: "Enzo Prer",
  url: "https://enzoprer.fr", // PLACEHOLDER : domaine final
  tagline: "Sketchs, lives, musique — et une commu qui rit fort.",
  description:
    "Le QG officiel d'Enzo Prer : toutes ses vidéos TikTok et YouTube, ses lives Twitch, sa musique, les avant-premières et les demandes de collab.",
};

/** Réseaux — PLACEHOLDER : remplacer chaque URL par le vrai profil */
export const socials: Record<Platform, { label: string; url: string; handle: string; cta: string; desc: string; stat?: string }> = {
  tiktok: { label: "TikTok", url: "https://www.tiktok.com/", handle: "@enzoprer", cta: "Suivre", desc: "Les sketchs du quotidien, tous les jours.", stat: "Formats courts" },
  youtube: { label: "YouTube", url: "https://www.youtube.com/", handle: "@enzoprer", cta: "S'abonner", desc: "Vidéos longues, séries et coulisses.", stat: "Nouvelle vidéo chaque semaine" },
  twitch: { label: "Twitch", url: "https://www.twitch.tv/", handle: "enzoprer", cta: "Rejoindre le live", desc: "Lives jeux, réactions et soirées avec la commu.", stat: "Lun · Mer · Ven" },
  instagram: { label: "Instagram", url: "https://www.instagram.com/", handle: "@enzoprer", cta: "Suivre", desc: "Stories, photos de tournage et annonces.", stat: "Stories quotidiennes" },
  snapchat: { label: "Snapchat", url: "https://www.snapchat.com/", handle: "enzoprer", cta: "Ajouter", desc: "Le off, sans filtre.", stat: "Spotlight" },
  spotify: { label: "Spotify", url: "https://open.spotify.com/", handle: "Enzo Prer", cta: "Écouter", desc: "Les sons dès leur sortie.", stat: "Pré-save ouvert" },
  discord: { label: "Discord", url: "https://discord.com/", handle: "Serveur officiel", cta: "Rejoindre", desc: "Le QG de la commu : events, annonces, salons.", stat: "Ouvert à tous" },
  x: { label: "X", url: "https://x.com/", handle: "@enzoprer", cta: "Suivre", desc: "Annonces et réactions à chaud." },
};

export type Video = {
  id: string;
  title: string;
  platform: "youtube" | "tiktok" | "shorts" | "twitch";
  duration: string;
  date: string;
  /** ID YouTube (ex. "dQw4w9WgXcQ") — null = pas encore renseigné (PLACEHOLDER) */
  youtubeId: string | null;
  url: string;
  hue: [string, string];
  kicker: string;
};

export const videos: Video[] = [
  { id: "v1", title: "24 h sans dire non", platform: "youtube", duration: "18:42", date: "2026-11-28", youtubeId: null, url: "https://www.youtube.com/", hue: ["#ff6a1a", "#3b4bff"], kicker: "Défi" },
  { id: "v2", title: "Quand ta mère dit « on a à manger »", platform: "tiktok", duration: "0:41", date: "2026-12-02", youtubeId: null, url: "https://www.tiktok.com/", hue: ["#3b4bff", "#07070b"], kicker: "Sketch" },
  { id: "v3", title: "J'ai monté un groupe en 7 jours", platform: "youtube", duration: "22:10", date: "2026-11-14", youtubeId: null, url: "https://www.youtube.com/", hue: ["#ffb347", "#ff6a1a"], kicker: "Série" },
  { id: "v4", title: "Le best-of du live de vendredi", platform: "twitch", duration: "12:05", date: "2026-12-05", youtubeId: null, url: "https://www.twitch.tv/", hue: ["#6d7bff", "#ff6a1a"], kicker: "Live" },
  { id: "v5", title: "Les profs quand il reste 2 minutes", platform: "shorts", duration: "0:58", date: "2026-11-30", youtubeId: null, url: "https://www.youtube.com/", hue: ["#ff6a1a", "#b23bff"], kicker: "Sketch" },
  { id: "v6", title: "Coulisses : tourner un clip sans budget", platform: "youtube", duration: "15:33", date: "2026-10-30", youtubeId: null, url: "https://www.youtube.com/", hue: ["#3b4bff", "#00d1ff"], kicker: "Musique" },
  { id: "v7", title: "Défi en duo avec un invité surprise", platform: "tiktok", duration: "1:02", date: "2026-11-21", youtubeId: null, url: "https://www.tiktok.com/", hue: ["#ff3d6e", "#3b4bff"], kicker: "Collab" },
];

/** Univers — chapitres du sticky storytelling (PLACEHOLDER : textes à valider avec Enzo) */
export const chapters = [
  { n: "01", title: "Le déclic", text: "Tout part d'un sketch filmé dans une chambre, posté sans trop y croire. Le lendemain, des milliers de personnes se reconnaissent dedans.", tone: "orange" },
  { n: "02", title: "L'humour du quotidien", text: "Les galères de tous les jours, les darons, les potes, l'école : Enzo transforme les petits moments en scènes que tout le monde partage.", tone: "bleu" },
  { n: "03", title: "Le live, en vrai", text: "Sur Twitch, pas de montage : des soirées entières avec la commu, des défis, des fous rires et des invités.", tone: "violet" },
  { n: "04", title: "La musique", text: "Le prochain chapitre s'écrit en studio. Des sons qui ressemblent à ses vidéos : sincères, drôles quand il faut, et faits pour la commu.", tone: "orange" },
] as const;

/** Musique — prochaine sortie */
export const release = {
  title: "Prochain Arrêt",
  type: "Single",
  date: "2027-01-23T18:00:00+01:00", // PLACEHOLDER : date réelle
  presaveUrl: "https://open.spotify.com/", // PLACEHOLDER
  /** Extraits audio (MP3 30 s) — vides tant que les fichiers ne sont pas fournis (PLACEHOLDER) */
  tracks: [
    { t: "Prochain Arrêt", a: "Enzo Prer", src: "" },
    { t: "Nuit Blanche", a: "Enzo Prer", src: "" },
    { t: "Hors Cadre", a: "Enzo Prer", src: "" },
  ],
};

/** Twitch — planning affiché si l'API Twitch n'est pas configurée */
export const twitchSchedule = [
  { day: "Lundi", time: "20:30", what: "Soirée jeux avec la commu" },
  { day: "Mercredi", time: "21:00", what: "Q&A et réactions" },
  { day: "Vendredi", time: "21:00", what: "Le grand live de la semaine" },
];

export const interests = [
  { id: "videos", label: "Nouvelles vidéos" },
  { id: "musique", label: "Sorties musique" },
  { id: "lives", label: "Lives & events" },
  { id: "merch", label: "Drops & merch" },
] as const;

export const nav = [
  { href: "#videos", label: "Vidéos" },
  { href: "#univers", label: "Univers" },
  { href: "#musique", label: "Musique" },
  { href: "#avant-premiere", label: "Avant-première" },
  { href: "#collabs", label: "Collabs" },
  { href: "#communaute", label: "Communauté" },
];
