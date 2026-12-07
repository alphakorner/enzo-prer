# Enzo Prer — Site officiel

Next.js 16 (App Router) · React 19 · three.js / R3F / drei · @react-three/xr (WebXR) · GSAP ScrollTrigger · Framer Motion · bibliothèque AK Design.

## Démarrer

```bash
npm install
cp .env.example .env.local   # remplir les valeurs (jamais commitées)
npm run dev                  # régénère les îlots AK puis lance Next
npm run build && npm start   # production
npm run typecheck
npm run preview              # aperçu statique (preview-dist/), formulaires en localStorage
```

## Variables d'environnement (`.env.example`, toutes vides)

| Variable | Rôle |
|---|---|
| `FORMS_WEBHOOK_URL` | Option 1 : chaque formulaire est POSTé en JSON vers ce webhook (Make, n8n, Zapier, Sheets…) |
| `RESEND_API_KEY`, `FORMS_TO`, `FORMS_FROM` | Option 2 : envoi par e-mail via Resend |
| `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`, `TWITCH_LOGIN` | Statut live réel (API Helix) |

Sans aucune option de stockage, les API répondent 503 `NOT_CONFIGURED` en production (en dev : `.data/*.jsonl`).
Anti-spam : honeypot + 5 requêtes/min/IP. Validation identique client/serveur (`lib/validation.ts`).

## Contenu à remplacer (marqué PLACEHOLDER)

Tout est centralisé dans `content/site.ts` :
- `socials` : URL réelles des comptes (TikTok, YouTube, Twitch, Instagram, Discord, Spotify…).
- `videos[].youtubeId` : ID YouTube réels (le lecteur youtube-nocookie ne charge qu'après consentement cookies).
- `chapters` : l'histoire réelle d'Enzo (4 chapitres Univers).
- `release` : titre, date, cover et `src` audio du prochain son.
- `twitchSchedule` : planning de live.
- `components/sections/Legal.tsx` : mentions légales et politique de confidentialité (éditeur, hébergeur, finalités RGPD) — à compléter, obligatoire en France (LCEN art. 6).
- `public/` : ajouter `og.jpg` (1200×630) et les vraies covers.

## Architecture

- `ak/_originals/` : composants AK d'origine non modifiés + leur prompt. `ak/*.html` : copies personnalisées (contenu + couleurs de marque uniquement) par `scripts/ak-customize.py` (remplacements exacts, vérifiés par assert).
- `scripts/ak-build.mjs` → `components/ak/generated/*.ts` : chaque composant AK est monté tel quel dans un Shadow DOM par `components/ak/AkIsland.tsx` (CSS ciblé sur `.ak-html/.ak-body`, JS d'origine exécuté avec `document`/`window` proxifiés sur la racine shadow, aucun `eval`).
- `components/three/` : canvas WebGL unique (particules GLSL morphing nuage → nom → tunnel → anneau, blob iridescent, vinyle), niveaux de qualité `high/mid/low/none`, PerformanceMonitor (DPR adaptatif), pause onglet caché, `prefers-reduced-motion` → rendu à la demande, WebXR chargé seulement si `immersive-vr` est supporté.
- `lib/scene.ts` : état partagé ScrollTrigger → `useFrame` (amortissement indépendant du framerate).

## Correspondance AK Design (n°1 retenu · réserves n°2 / n°3)

| Section | n°1 (id AK) | Réserves |
|---|---|---|
| Navigation | `nav-burger-fullscreen` (Menu burger plein écran) | Navbar pilule glass · Navbar rétractable au scroll |
| Bandeau plateformes | `txt-marquee` (Marquee infini) | Bandeau Défilant Infini · Défilement de Logos |
| TikTok | `kibo-reel` (Reel) | Stories · Pile de cartes swipables |
| Chiffres | `txt-number-ticker` (Compteur de nombres) | Chiffres à défilement (odomètre) · Section chiffres clés |
| Actus | `gal-grille-filtres` (Grille filtrable zoom) | Grille Masonry filtrable · Bento Grid animée |
| Lecteur musique | `gal-lecteur-musique` (Lecteur musique visualiseur) | Orbe audio-réactif « Bloop » · Visualiseur Fréquence Audio |
| Discographie | `gal-coverflow` (Coverflow 3D) | Coverflow glissable · Anneau de cartes 3D |
| Collabs / demandes pro | `form-contact` (Formulaire de contact complet) | Contact deux colonnes avec confirmation animée · Multi-Step Form |
| Communauté | `spaceui-community-wall` (Mur communautaire) | Témoignages masonry · Carte façon post X |
| Cookies | `ovl-cookie-consent` (Bannière cookies RGPD) | Bandeau d'annonce · Toasts empilés |
| Footer | `blk-footer-dark-social` (Footer sombre réseaux animés) | Footer riche + newsletter · Footer minimal grand logo |
| Fond global | `bg-aurora` (Aurora) | Silk Gradient · Dégradé mesh animé |
| Icônes réseaux | `icons.json` AK (YouTube, Instagram, Discord, Spotify, Twitch) | — |

**Sur mesure, car aucun élément AK ne couvrait le besoin** (règle 5 du protocole) :
- La scène 3D signature et la séquence en 10 temps (shaders GLSL particules/blob/vinyle, WebXR). Le plus proche en AK : Texte en Particules, Fluid Orb — WebGL, Atlas — Terre 3D. Ce sont des canvas isolés, incompatibles avec une scène unique pilotée par le scroll.
- La galerie vidéo en scroll horizontal épinglé. Le plus proche : Scroll Split Cards, Depth Tunnel Gallery.
- Le storytelling sticky Univers. Le plus proche : Texte en perspective au défilement.
- Le formulaire avant-première (inscription + compte à rebours de sortie). Le plus proche : Landing conférence + compte à rebours, qui est une page entière.

## Déploiement

GitHub Pages (vitrine statique) : `npm run pages` régénère `index.html` + `site/` à la racine, puis commit/push sur `main` → https://alphakorner.github.io/enzo-prer/ (formulaires en mode aperçu, stockés dans le navigateur).

Vercel (recommandé, car les routes API sont nécessaires) : importer le dépôt et renseigner les variables d'environnement. GitHub Pages ne convient pas, faute de routes API. L'aperçu statique `preview-dist/` peut y aller, mais les formulaires y restent locaux.
