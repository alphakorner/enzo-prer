# Changelog — Enzo Prer

## 7 déc. 2026, 18 h 45 — GitHub Pages
- `npm run pages` (scripts/pages-build.mjs) : site statique publié à la racine de main (`index.html` + `site/` + `.nojekyll`) ; Pages n'affiche plus le README.

## 7 déc. 2026, 18 h 30 — fond animé et hero mobile
- Ajout du fond global AK **Aurora** (`AlphaKorner/bg-aurora`, code d'origine, couleurs de marque, hero de démo retiré) sous la scène WebGL ; réserves : Silk Gradient (`spaceui-silk-gradient`), Dégradé mesh animé (`bg-mesh`). Non monté sur le niveau graphique « low ».
- Blob 3D : bord de silhouette fondu (plus de crénelage), iridescence limitée à la palette orange/or/bleu (fin des reflets vert/rose), relief moins piquant, hautes lumières compressées, depthWrite désactivé.
- Antialiasing activé sur mobile (tier mid), DPR mobile 1,25 → 2, maillage du blob 48 → 64 ; le PerformanceMonitor ne descend plus sous le DPR minimal du niveau.
- Hero mobile : nom sur 2 lignes insécables (fini « P / RER »), taille 22,5vw, ENZO blanc par défaut en CSS.
- Mouvement réduit : animations d'entrée désactivées (elles restaient figées à mi-course), mise en page du hero et du manifeste refaite, fondus haut/bas.
- `?tier=high|mid|low|none` pour forcer un niveau graphique (tests).
- Dépôt GitHub privé créé : alphakorner/enzo-prer.

## 7 déc. 2026 — première livraison

## Ajouté
- Projet Next.js 16.5 / React 19 / TypeScript, App Router, en-têtes de sécurité (next.config.mjs), metadata + Open Graph + JSON-LD Person, sitemap, robots, llms.txt, icon.svg.
- Pipeline AK Design : 11 originaux extraits (ak/_originals + prompts), personnalisation par remplacements exacts vérifiés (scripts/ak-customize.py), génération en modules TS (scripts/ak-build.mjs), montage à l'identique en Shadow DOM (AkIsland).
- Scène WebGL unique : particules GLSL (nuage → nom ENZO PRER → tunnel → anneau, répulsion pointeur, distorsion vitesse), blob iridescent (bruit simplex, fresnel), vinyle + cover 3D, lumières dynamiques, Environment/Lightformers (tier high).
- Séquence signature 10 temps : hero → nom qui grandit → réaction 3D → iris de transition → galerie vidéo → profondeur → univers → transition musique → cover du prochain son en 3D → avant-première.
- Sections : Vidéos (pin horizontal desktop, swipe snap mobile, filtres Framer layoutId, modale youtube-nocookie sous consentement), TikTok, Univers (sticky storytelling), Chiffres, Plateformes (statut Twitch réel + planning), Actus, Musique (lecteur AK branché sur audio réel, coverflow), Avant-première (inscription + compte à rebours), Collabs (demandes pro), Communauté (mur), Légal.
- API : /api/avant-premiere, /api/contact, /api/communaute (validation partagée, honeypot, 5 req/min, webhook → Resend → .data en dev, 503 NOT_CONFIGURED en prod), /api/twitch (Helix).
- WebXR : bouton VR chargé dynamiquement uniquement si immersive-vr est supporté.
- Qualité adaptative high/mid/low/none, PerformanceMonitor (DPR), pause onglet caché, reduced-motion → frameloop demand, dispose des ressources WebGL.
- Aperçu statique (npm run preview → preview-dist, ESM découpé, formulaires en localStorage, favicon inline).
- README (installation, env, placeholders, correspondance AK n°1/n°2/n°3, sur-mesure justifié), .env.example vide.

## Corrigé pendant la session
- gsap.matchMedia sans condition vraie sur desktop → ajout `any: "all"` (pin Signature absent).
- Pastille de filtre invisible (`.chip span` écrasait le positionnement) → `.chip > span:not(.chip-pill)`.
- Contours superposés du titre en outline → couleurs pleines (ENZO blanc, PRER orange) en fromTo.
- Débordement mobile 493 px → `minmax(0,1fr)` + `main{overflow-x:clip}`.
- Chevauchement Univers mobile → titre non sticky, grand numéro masqué.
- Vinyle caché par `.mus-bg` opaque + `musicActive` coupé trop tôt → alpha réduit, état piloté par `onToggle` du pin.
- Titre Univers trop grand → `clamp(38px, 5.4vw, 84px)`.
- Trigger vidéos créé avant le pin (espacement ignoré) → créé après + refresh.
- `new Function` incompatible CSP → scripts AK émis comme fonctions.
- @react-three/xr (~5 Mo) dans le bundle → chargement paresseux + découpage ESM.
- 404 favicon de l'aperçu → icône SVG inline.

## Validation
- `tsc --noEmit` OK, `next build` OK, `node --check` OK sur app.js, 19 chunks et scripts .mjs.
- Tests API : 422 validation, 503 NOT_CONFIGURED, livraison webhook vérifiée.
- QA visuelle Playwright desktop 1440×900 et mobile 390×844, aucune erreur console (seuls des avertissements GSAP « target not found » inoffensifs).

## Reste à fournir (client)
- Vrais liens réseaux, IDs YouTube, histoire, son/cover/date de sortie, planning Twitch, mentions légales, og.jpg.
- Clés : webhook ou Resend, Twitch (dans .env.local / Vercel, jamais dans le code).
