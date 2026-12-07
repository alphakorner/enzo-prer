#!/usr/bin/env python3
"""Personnalisation Enzo Prer des composants AK Design.
Règle AK : on ne change QUE le contenu (textes, liens, données de démo) et les couleurs de marque.
Chaque remplacement est exact et vérifié ; les originaux restent dans ak/_originals/.
Usage : python3 -I scripts/ak-customize.py   (repart toujours des originaux)
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
AK = os.path.join(HERE, "..", "ak")

# Charte Enzo Prer
NUIT, CARTE, BLEU, ORANGE, BLANC, GRIS = "#07070b", "#101018", "#3b4bff", "#ff6a1a", "#f4f4f6", "#8e8e9e"

def patch(name, pairs):
    src = open(os.path.join(AK, "_originals", name + ".html"), encoding="utf-8").read()
    for old, new in pairs:
        if old not in src:
            sys.exit(f"[{name}] introuvable : {old[:80]!r}")
        src = src.replace(old, new)
    open(os.path.join(AK, name + ".html"), "w", encoding="utf-8").write(src)
    print(f"ok  {name}  ({len(pairs)} remplacements)")

# ---------- Navigation : Menu burger plein écran (AlphaKorner/nav-burger-fullscreen)
patch("nav-burger", [
    ("--ak-bg-accent:#ff5c8a;--ak-bg-accent-2:#ffb86b", f"--ak-bg-accent:{ORANGE};--ak-bg-accent-2:{BLEU}"),
    ("--ak-bg-overlay:#101014", f"--ak-bg-overlay:{NUIT}"),
    ('<a class="ak-bg-logo" href="#" aria-label="Lueur — accueil"><i aria-hidden="true"></i>Lueur</a>',
     '<a class="ak-bg-logo" href="#top" aria-label="Enzo Prer — accueil"><i aria-hidden="true"></i>ENZO PRER</a>'),
    ("""<h1>Studio de lumière & d'images.</h1>
<p>Touchez le bouton en haut à droite : le menu se déploie en cercle depuis le burger, les liens montent un à un.</p>
<div class="ak-bg-card"></div><div class="ak-bg-card"></div>""", ""),
    ("""<li class="ak-bg-item"><a href="#" aria-current="page">Accueil</a></li>
<li class="ak-bg-item"><a href="#">Travaux</a></li>
<li class="ak-bg-item"><a href="#">Studio</a></li>
<li class="ak-bg-item"><a href="#">Journal</a></li>
<li class="ak-bg-item"><a href="#">Contact</a></li>""",
     """<li class="ak-bg-item"><a href="#top" aria-current="page">Accueil</a></li>
<li class="ak-bg-item"><a href="#videos">Vidéos</a></li>
<li class="ak-bg-item"><a href="#univers">Univers</a></li>
<li class="ak-bg-item"><a href="#musique">Musique</a></li>
<li class="ak-bg-item"><a href="#avant-premiere">Avant-première</a></li>
<li class="ak-bg-item"><a href="#collabs">Collabs</a></li>
<li class="ak-bg-item"><a href="#communaute">Communauté</a></li>"""),
    ('<div><small>Écrire au studio</small><a href="#">bonjour@lueur.exemple</a></div>',
     '<div><small>Collabs &amp; presse</small><a href="#collabs">Faire une demande pro</a></div>'),
    ('<a href="#" aria-label="Galerie photo">', '<a href="https://www.instagram.com/" data-social="instagram" target="_blank" rel="noopener" aria-label="Instagram">'),
    ('<a href="#" aria-label="Vidéos">', '<a href="https://www.youtube.com/" data-social="youtube" target="_blank" rel="noopener" aria-label="YouTube">'),
    ('<a href="#" aria-label="Lettre d\'information">', '<a href="#avant-premiere" aria-label="Avant-premières">'),
    # Démo : ouverture automatique du menu au chargement retirée (contenu de démonstration)
    (",set(!1),setTimeout(function(){set(!0,!1)},700)})();", ",set(!1)})();"),
])

# ---------- Bandeau plateformes : Marquee infini (AlphaKorner/txt-marquee)
mq = open(os.path.join(AK, "_originals", "marquee.html"), encoding="utf-8").read()
names = [("Orbitek", "TikTok"), ("Vertexa", "YouTube"), ("Blokio", "Twitch"), ("Lumora", "Instagram"),
         ("Helixo", "Snapchat"), ("Stellar&amp;Co", "Spotify"), ("Layerly", "Discord")]
words = [("Design", "Sketchs"), ("Performance", "Lives"), ("Accessibilité", "Musique"), ("Motion", "Vlogs"), ("SEO", "Collabs")]
pairs = [("Ils nous font confiance", "Retrouve Enzo partout"),
         ("Défilement de logos partenaires (fictifs), pause au survol", "Plateformes d'Enzo Prer, pause au survol"),
         ("--ak-mq-bg:#0a0a0b", f"--ak-mq-bg:{NUIT}")]
patch_src = mq
for o, n in names + words:
    patch_src = patch_src.replace(f">{o}</span>", f">{n}</span>").replace(f">{o} <span", f">{n} <span")
open(os.path.join(AK, "_originals", "marquee.__tmp.html"), "w", encoding="utf-8").write(patch_src)
os.replace(os.path.join(AK, "_originals", "marquee.__tmp.html"), os.path.join(AK, "marquee.html"))
src = open(os.path.join(AK, "marquee.html"), encoding="utf-8").read()
for o, n in pairs:
    assert o in src, o
    src = src.replace(o, n)
open(os.path.join(AK, "marquee.html"), "w", encoding="utf-8").write(src)
print("ok  marquee")

# ---------- TikTok : Reel (AlphaKorner/kibo-reel)
REELS = '''[{user:"@enzoprer",avatar:"EP",color:"#ff6a1a",tag:"Sketch",desc:"Quand ta mère dit « on a à manger à la maison » 😭 (extrait à remplacer par le vrai TikTok)",likes:12400,comments:842,shares:1310,g:"radial-gradient(circle at 30% 30%, #ff6a1a, #3b4bff 60%, #07070b)"},{user:"@enzoprer",avatar:"EP",color:"#3b4bff",tag:"Coulisses",desc:"Backstage du dernier tournage : 4 heures pour 40 secondes 🎬",likes:8300,comments:310,shares:460,g:"radial-gradient(circle at 70% 20%, #3b4bff, #1b1f6b 55%, #07070b)"},{user:"@enzoprer",avatar:"EP",color:"#ff6a1a",tag:"Musique",desc:"Un extrait du prochain son… vous êtes prêts ? 🎧",likes:15200,comments:1204,shares:2100,g:"radial-gradient(circle at 40% 70%, #ffb347, #ff6a1a 55%, #2a0d05)"},{user:"@enzoprer",avatar:"EP",color:"#3b4bff",tag:"Live",desc:"Le meilleur moment du live d'hier, vous étiez combien ? 🔴",likes:6100,comments:540,shares:220,g:"radial-gradient(circle at 60% 40%, #6d7bff, #3b4bff 55%, #050617)"},{user:"@enzoprer",avatar:"EP",color:"#ff6a1a",tag:"Collab",desc:"Défi en duo avec un invité surprise 👀",likes:9700,comments:690,shares:880,g:"radial-gradient(circle at 50% 50%, #ff6a1a, #b23bff 55%, #0b0716)"}]'''
reel_src = open(os.path.join(AK, "_originals", "tiktok-reel.html"), encoding="utf-8").read()
start = reel_src.index("var REELS=") + len("var REELS=")
end = reel_src.index(",HEART=")
reel_old = reel_src[start:end]
patch("tiktok-reel", [
    (reel_old, REELS),
    ("""<div class="reui-page-header">
<h1>Reel</h1>
<p>Port HTML/CSS/JS autonome de <code>reel/index.tsx</code> — scroller vertical plein cadre façon TikTok/Reels avec snap-scroll, overlay d'actions, avatar et barre de progression simulant la lecture.</p>
</div>""", ""),
    ("""<h2>Démo interactive</h2>
<p class="reui-section-desc">Molette, tactile ou flèches ↑/↓ (après clic dans le cadre) pour naviguer entre les reels. La barre du haut simule la progression de lecture ; le cœur s'anime et incrémente le compteur.</p>""", ""),
    ("""<h3>Comportement reproduit</h3>
<p>• Snap-scroll vertical (<code>scroll-snap-type:y mandatory</code>), un reel = un écran.</p>
<p>• Détection du reel actif via <code>IntersectionObserver</code> sur le conteneur de scroll.</p>
<p>• Barre de progression segmentée en haut (une par reel), remplie en continu pour le reel actif, pleine pour les précédents.</p>
<p>• Colonne d'actions à droite : j'aime (cliquable, anime et incrémente), commenter, partager.</p>
<p>• Fond animé en dégradé CSS qui pulse doucement — aucune vidéo réseau.</p>""",
     """<h3>Les derniers TikTok</h3>
<p>Fais défiler les formats courts d'Enzo directement ici : sketchs, coulisses, extraits musicaux et meilleurs moments de live.</p>
<p>Chaque carte renvoie vers la vidéo originale sur TikTok.</p>
<p><a class="kib-reel-follow" style="display:inline-block;text-decoration:none;margin:6px 0 0" href="https://www.tiktok.com/" target="_blank" rel="noopener" data-social="tiktok">Suivre sur TikTok ↗</a></p>"""),
])

# ---------- Chiffres : Compteur de nombres (AlphaKorner/txt-number-ticker)
patch("stats", [
    ("--ak-tick-accent:#a78bfa", f"--ak-tick-accent:{ORANGE}"),
    ("--ak-tick-bg:#0a0a0b", f"--ak-tick-bg:{NUIT}"),
    ("Alpha Korner en chiffres", "Enzo Prer en chiffres"),
    ('data-to="148" data-suffix="+">0</span><span class="ak-tick-label">Projets livrés</span>',
     'data-to="1.2" data-decimals="1" data-suffix=" M">0</span><span class="ak-tick-label">Abonnés TikTok</span>'),
    ('data-to="98.7" data-decimals="1" data-suffix=" %">0</span><span class="ak-tick-label">Clients satisfaits</span>',
     'data-to="350" data-suffix=" k">0</span><span class="ak-tick-label">Abonnés YouTube</span>'),
    ('data-to="1.2" data-decimals="1" data-suffix=" M">0</span><span class="ak-tick-label">Visites générées</span>',
     'data-to="40" data-suffix=" M">0</span><span class="ak-tick-label">Vues par mois</span>'),
    ('data-to="24" data-suffix=" h">0</span><span class="ak-tick-label">Délai de réponse</span>',
     'data-to="72" data-suffix=" h">0</span><span class="ak-tick-label">Réponse aux marques</span>'),
])

# ---------- Actus : Grille filtrable zoom (AlphaKorner/gal-grille-filtres)
patch("actus", [
    ("--ak-ggr-accent:#7c9cff", f"--ak-ggr-accent:{ORANGE}"),
    ("--ak-ggr-bg:#0a0a0c", f"--ak-ggr-bg:{NUIT}"),
    ('<h1 class="ak-ggr__h">Portfolio · Collectif Ardoise</h1>', '<h1 class="ak-ggr__h">Actus · Ce qui se passe chez Enzo</h1>'),
    ("<p class=\"ak-ggr__sub\">12 séries originales — survolez pour zoomer, filtrez par thème.</p>",
     "<p class=\"ak-ggr__sub\">Sorties, lives, musique et collabs — touche une actu pour l'ouvrir.</p>"),
    ('aria-label="Galerie filtrable"', 'aria-label="Actualités d\'Enzo Prer"'),
    ('aria-label="Filtrer par thème"', 'aria-label="Filtrer les actus"'),
    ('data-f="all" aria-pressed="true">Tout <small>12</small>', 'data-f="all" aria-pressed="true">Tout <small>12</small>'),
    ('data-f="archi" aria-pressed="false">Architecture <small>3</small>', 'data-f="archi" aria-pressed="false">Vidéos <small>3</small>'),
    ('data-f="nature" aria-pressed="false">Nature <small>3</small>', 'data-f="nature" aria-pressed="false">Lives <small>3</small>'),
    ('data-f="abstrait" aria-pressed="false">Abstrait <small>3</small>', 'data-f="abstrait" aria-pressed="false">Musique <small>3</small>'),
    ('data-f="portrait" aria-pressed="false">Portrait <small>3</small>', 'data-f="portrait" aria-pressed="false">Collabs <small>3</small>'),
] + [
    (f'aria-label="{a}"><div class="ak-ggr__art {art}"></div><span class="ak-ggr__tag">{tag}</span><div class="ak-ggr__cap"><div><b>{t}</b><span>{s}</span>',
     f'aria-label="{nt}" data-news="{i}"><div class="ak-ggr__art {art}"></div><span class="ak-ggr__tag">{ntag}</span><div class="ak-ggr__cap"><div><b>{nt}</b><span>{ns}</span>')
    for i, (a, art, tag, t, s, ntag, nt, ns) in enumerate([
        ("Crêtes vertes, nature", "n-mount", "Nature", "Crêtes vertes", "Série Altitude · 2026", "Live", "Marathon live de Noël", "Twitch · 20 déc."),
        ("Arche ocre, architecture", "a-arch", "Architecture", "Arche ocre", "Série Seuils", "Vidéo", "Nouvelle vidéo YouTube", "YouTube · en ligne"),
        ("Spectre, abstrait", "x-blob", "Abstrait", "Spectre", "Série Chroma", "Musique", "Le single arrive", "Avant-première"),
        ("Regard pêche, portrait", "p-face", "Portrait", "Regard pêche", "Série Visages", "Collab", "Collab surprise", "Annonce bientôt"),
        ("Tour lilas, architecture", "a-tower", "Architecture", "Tour lilas", "Série Verticales", "Vidéo", "Série « Une journée avec »", "Épisode 3"),
        ("Couchant rayé, nature", "n-sun", "Nature", "Couchant rayé", "Série Horizons", "Live", "Live Q&A communauté", "Twitch · mercredi"),
        ("Constellation, abstrait", "x-grid", "Abstrait", "Constellation", "Série Trames", "Musique", "Session studio", "Coulisses"),
        ("Duo marine, portrait", "p-duo", "Portrait", "Duo marine", "Série Ensemble", "Collab", "Défi en duo", "TikTok"),
        ("Escalier rouge, architecture", "a-stairs", "Architecture", "Escalier rouge", "Série Paliers", "Vidéo", "Best-of du mois", "YouTube Shorts"),
        ("Feuille, nature", "n-leaf", "Nature", "Nervure", "Série Herbier", "Live", "Soirée jeux en live", "Twitch · vendredi"),
        ("Onde, abstrait", "x-rings", "Abstrait", "Onde", "Série Cercles", "Musique", "Clip en tournage", "Bientôt"),
        ("Chapeau blanc, portrait", "p-hat", "Portrait", "Chapeau blanc", "Série Silhouettes", "Collab", "Partenariat marque", "Instagram"),
    ])
])

# ---------- Lecteur musique visualiseur (AlphaKorner/gal-lecteur-musique)
patch("music-player", [
    ("--ak-gmu-a:#a855f7;--ak-gmu-b:#22d3ee", f"--ak-gmu-a:{ORANGE};--ak-gmu-b:{BLEU}"),
    ("--ak-gmu-bg:#0a0a0d", f"--ak-gmu-bg:{NUIT}"),
    ('<div class="ak-gmu__sleeve"><span>Nova Lune</span></div>', '<div class="ak-gmu__sleeve"><span>Enzo Prer</span></div>'),
    ('<div class="ak-gmu__label">En lecture · Album « Néons »</div>', '<div class="ak-gmu__label">Extraits · Projet musical 2027</div>'),
    ('<h1 class="ak-gmu__title" data-title>Rose Électrique</h1>', '<h1 class="ak-gmu__title" data-title>Prochain Arrêt</h1>'),
    ('<div class="ak-gmu__artist" data-artist>Nova Lune</div>', '<div class="ak-gmu__artist" data-artist>Enzo Prer</div>'),
    ('tracks=[{t:"Rose \\xC9lectrique",a:"Nova Lune",d:214,c1:"#a855f7",c2:"#22d3ee",cover:"linear-gradient(135deg,#ff5d8f,#7b2ff7)"},{t:"Fr\\xE9quences",a:"Les Horizons",d:188,c1:"#10b981",c2:"#a3e635",cover:"linear-gradient(135deg,#0f1729,#34f5c5)"},{t:"Minuit Bleu",a:"Kobalt",d:247,c1:"#3b82f6",c2:"#c084fc",cover:"conic-gradient(from 200deg,#1b1b1f,#3a86ff,#8338ec,#1b1b1f)"},{t:"Onde Solaire",a:"S\\xE9l\\xE8ne & Co",d:201,c1:"#f97316",c2:"#facc15",cover:"radial-gradient(circle at 50% 120%,#ff9e00,#ff006e 45%,#240046)"}]',
     'tracks=(window.__ENZO_TRACKS__||[{t:"Prochain Arr\\xEAt",a:"Enzo Prer",d:30,c1:"#ff6a1a",c2:"#3b4bff",cover:"linear-gradient(135deg,#ff6a1a,#3b4bff)"},{t:"Nuit Blanche",a:"Enzo Prer",d:30,c1:"#3b4bff",c2:"#ff6a1a",cover:"conic-gradient(from 200deg,#07070b,#3b4bff,#ff6a1a,#07070b)"},{t:"Hors Cadre",a:"Enzo Prer",d:30,c1:"#ff6a1a",c2:"#ffb347",cover:"radial-gradient(circle at 50% 120%,#ffb347,#ff6a1a 45%,#07070b)"}])'),
    ('<span data-cur>1:02</span>', '<span data-cur>0:00</span>'),
    ('max="214" value="62"', 'max="30" value="0"'),
    ('<span data-dur>3:34</span>', '<span data-dur>0:30</span>'),
    # Démo : lecture automatique au chargement retirée (l'audio réel démarre au geste de l'utilisateur)
    ("load(0),setPlay(!0),requestAnimationFrame(loop)", "load(0),requestAnimationFrame(loop)"),
    ("cur=0,t=62,playing", "cur=0,t=0,playing"),
])

# ---------- Discographie : Coverflow 3D (AlphaKorner/gal-coverflow)
patch("discographie", [
    ("--ak-gcf-accent:#ff5d8f", f"--ak-gcf-accent:{ORANGE}"),
    ("--ak-gcf-bg:#0b0b0e", f"--ak-gcf-bg:{NUIT}"),
    ('<div class="ak-gcf__eyebrow">Studio Lueur · Sorties</div>', '<div class="ak-gcf__eyebrow">Enzo Prer · Musique</div>'),
    ('<h1 class="ak-gcf__h">Les albums de la saison</h1>', '<h1 class="ak-gcf__h">Sons, extraits &amp; projets</h1>'),
    ('aria-label="Coverflow d\'albums"', 'aria-label="Discographie d\'Enzo Prer"'),
    ('data-t="Rose Électrique" data-a="Nova Lune · 2026"><span class="ak-gcf__cover c1"><span>ROSE ÉLECTRIQUE</span>', 'data-t="Prochain Arrêt" data-a="Single · bientôt"><span class="ak-gcf__cover c1"><span>PROCHAIN ARRÊT</span>'),
    ('data-t="Fréquences" data-a="Les Horizons · 2026"><span class="ak-gcf__cover c2"><span>FRÉQUENCES</span>', 'data-t="Nuit Blanche" data-a="Extrait · 2026"><span class="ak-gcf__cover c2"><span>NUIT BLANCHE</span>'),
    ('data-t="Coucher de Ligne" data-a="Marée Basse · 2025"><span class="ak-gcf__cover c3"><span>COUCHER DE LIGNE</span>', 'data-t="Hors Cadre" data-a="Extrait · 2026"><span class="ak-gcf__cover c3"><span>HORS CADRE</span>'),
    ('data-t="Minuit Bleu" data-a="Kobalt · 2026"><span class="ak-gcf__cover c4"><span>MINUIT BLEU</span>', 'data-t="Projet 2027" data-a="EP · en studio"><span class="ak-gcf__cover c4"><span>PROJET 2027</span>'),
    ('data-t="Jardin Brutal" data-a="Atelier Fougère · 2025"><span class="ak-gcf__cover c5"><span>JARDIN BRUTAL</span>', 'data-t="Freestyle Live" data-a="Twitch · 2026"><span class="ak-gcf__cover c5"><span>FREESTYLE LIVE</span>'),
    ('data-t="Onde Solaire" data-a="Sélène & Co · 2026"><span class="ak-gcf__cover c6"><span>ONDE SOLAIRE</span>', 'data-t="Remix Commu" data-a="Communauté · 2026"><span class="ak-gcf__cover c6"><span>REMIX COMMU</span>'),
    ('data-t="Forêt Liquide" data-a="Verdure Club · 2026"><span class="ak-gcf__cover c7"><span>FORÊT LIQUIDE</span>', 'data-t="Featuring" data-a="À venir"><span class="ak-gcf__cover c7"><span>FEATURING</span>'),
    ('<div class="ak-gcf__title">Minuit Bleu</div><div class="ak-gcf__artist">Kobalt · 2026</div>', '<div class="ak-gcf__title">Projet 2027</div><div class="ak-gcf__artist">EP · en studio</div>'),
    (".c1{--bg:linear-gradient(135deg,#ff5d8f,#7b2ff7)}", ".c1{--bg:linear-gradient(135deg,#ff6a1a,#3b4bff)}"),
    (".c4{--bg:conic-gradient(from 200deg at 60% 40%,#1b1b1f,#3a86ff,#8338ec,#1b1b1f)}", ".c4{--bg:conic-gradient(from 200deg at 60% 40%,#07070b,#3b4bff,#ff6a1a,#07070b)}"),
])

# ---------- Collabs & demandes pro : Formulaire de contact complet (AlphaKorner/form-contact)
patch("pro-contact", [
    ("--ak-ct-accent:#ff7a59;--ak-ct-accent-2:#ffb86b", f"--ak-ct-accent:{ORANGE};--ak-ct-accent-2:#ffb347"),
    ("--ak-ct-bg:#0b0a09;--ak-ct-card:#12110f", f"--ak-ct-bg:{NUIT};--ak-ct-card:{CARTE}"),
    ("<h1>Parlons de votre projet</h1>", "<h1>Collabs &amp; demandes pro</h1>"),
    ("<p>L'équipe d'Atelier Brume répond à chaque message sous 24 h ouvrées.</p>",
     "<p>Marques, agences, médias, créateurs : l'équipe d'Enzo lit chaque demande et répond sous 72 h ouvrées.</p>"),
    ("<span><small>Studio</small>8 rue des Tanneurs, 67000 Strasbourg</span>", "<span><small>Basé en</small>France · déplacements possibles</span>"),
    ("<span><small>Téléphone</small>03 88 00 00 00</span>", "<span><small>Formats</small>TikTok, YouTube, Twitch, Instagram, événements</span>"),
    ("<span><small>E-mail</small>bonjour@atelier-brume.fr</span>", "<span><small>Média kit</small>Envoyé sur demande</span>"),
    ("Disponibles cette semaine", "Ouvert aux collabs 2027"),
    ('placeholder="Jeanne Keller"', 'placeholder="Prénom Nom — Marque"'),
    ('placeholder="jeanne@exemple.fr"', 'placeholder="vous@marque.fr"'),
    ("<option value=\"\">Choisir un sujet…</option><option>Site vitrine</option><option>Application web</option><option>Identité visuelle</option><option>Autre demande</option>",
     "<option value=\"\">Type de demande…</option><option>Partenariat de marque</option><option>Placement de produit</option><option>Événement / apparition</option><option>Presse / interview</option><option>Collab créateur</option><option>Musique / featuring</option><option>Autre demande</option>"),
    ('placeholder="Décrivez votre besoin, vos délais et votre budget…"', 'placeholder="Votre marque, le format imaginé, les dates et le budget…"'),
    ('<a href="#">Politique de confidentialité</a>', '<a href="#confidentialite">Politique de confidentialité</a>'),
    ("Envoyer le message<svg", "Envoyer la demande<svg"),
    ("<h2>Message envoyé</h2><p>Merci ! Nous revenons vers vous très vite à l'adresse indiquée.</p>",
     "<h2>Demande envoyée</h2><p>Merci ! L'équipe d'Enzo revient vers vous à l'adresse indiquée.</p>"),
    # Démo : pré-remplissage des champs retiré (données de démonstration)
    (',document.getElementById("ak-ct-name").value="Jeanne Keller",val("ak-ct-name"),document.getElementById("ak-ct-mail").value="jeanne@keller",val("ak-ct-mail"),document.getElementById("ak-ct-sub").value="Application web",msg.value="Bonjour, nous souhaitons refondre notre outil de r\\xE9servation interne avant le printemps.",msg.dispatchEvent(new Event("input"))})();', "})();"),
])

# ---------- Communauté : Mur communautaire (AlphaKorner/spaceui-community-wall)
wall_src = open(os.path.join(AK, "_originals", "communaute.html"), encoding="utf-8").read()
ws = wall_src.index("MESSAGES=") + len("MESSAGES=")
we = wall_src.index(",positions=")
patch("communaute", [
    (wall_src[ws:we], '(window.__ENZO_WALL__||[{author:"Lina",message:"Ton dernier sketch m\'a tuée 😂",rotation:-4},{author:"Maxence",message:"Vivement le son !!",rotation:3},{author:"Sarah K.",message:"Le live de vendredi était incroyable",rotation:-2},{author:"Noé",message:"Merci pour la bonne humeur chaque jour 🙏",rotation:5},{author:"Inès",message:"Team Enzo depuis le début ✨",rotation:-6},{author:"Yanis",message:"Fais une collab avec ma ville stp",rotation:2}])'),
    ("""<div class="reui-page-header">
<h1>Community Wall</h1>
<p>Port HTML/CSS/JS autonome de <code>block/community-wall.tsx</code> (+ carte de note) — mur communautaire déroulant façon post-it, avatars générés, bouton flottant « Laisser un mot » avec formulaire modal.</p>
</div>""", ""),
    ("""<h2>Aperçu</h2>
<p class="reui-section-desc">Le mur se fait glisser (drag) ou défile pour parcourir les notes.</p>""", ""),
    ("Partagez un message avec la communauté Alpha Korner.", "Laisse un mot à Enzo et à la commu. Les messages sont relus avant publication."),
    ('placeholder="Ex. Camille"', 'placeholder="Ton pseudo"'),
])

# ---------- Cookies : Bannière cookies RGPD (AlphaKorner/ovl-cookie-consent)
patch("cookies", [
    ("--ak-ck-accent:#8b7cff", f"--ak-ck-accent:{ORANGE}"),
    ("""<div class="ak-ck-site" aria-hidden="false">
<nav aria-label="Principal"><b>Maison Rhénane</b><span>Collections · Atelier · Contact</span></nav>
<section class="ak-ck-hero"><h1>Du mobilier <span>fait main</span> en Alsace.</h1><p>Chêne des Vosges, finitions à l'huile naturelle et livraison en atelier-mobile dans tout le Grand Est.</p></section>
</div>""", ""),
    ("Nous utilisons des cookies pour faire fonctionner le site et, avec votre accord, mesurer l'audience et personnaliser le contenu.",
     "Le site fonctionne sans cookie publicitaire. Avec ton accord, on affiche les lecteurs YouTube, TikTok et Twitch (qui déposent leurs propres cookies) et on mesure l'audience de façon anonyme."),
    ('<a href="#politique">Politique de confidentialité</a>', '<a href="#confidentialite">Politique de confidentialité</a>'),
    ("<small>Session, panier, sécurité. Indispensables au fonctionnement.</small>", "<small>Sécurité des formulaires et mémorisation de ton choix.</small>"),
    ("<small>Statistiques anonymisées pour améliorer nos pages.</small>", "<small>Statistiques anonymisées pour savoir quelles sections vous plaisent.</small>"),
    ("<b>Personnalisation</b><small>Recommandations de produits selon votre navigation.</small>", "<b>Lecteurs vidéo intégrés</b><small>YouTube, TikTok et Twitch lus directement sur le site.</small>"),
    ("<small>Publicités pertinentes sur des sites partenaires.</small>", "<small>Aucune publicité n'est diffusée sur ce site ; laisse désactivé.</small>"),
    ('aria-label="Personnalisation"', 'aria-label="Lecteurs vidéo intégrés"'),
])

# ---------- Footer sombre réseaux animés (AlphaKorner/blk-footer-dark-social)
patch("footer", [
    ("--ak-fds-lime:#c6f432", f"--ak-fds-lime:{ORANGE}"),
    ("--ak-fds-bg:#08080a;--ak-fds-card:#0e0e11", f"--ak-fds-bg:{NUIT};--ak-fds-card:{CARTE}"),
    ("rgba(198,244,50,.09)", "rgba(255,106,26,.10)"),
    ('aria-label="Pied de page Kinetik"', 'aria-label="Pied de page Enzo Prer"'),
    ("<h2>Un projet en tête ?<br><em>Parlons-en.</em></h2>", "<h2>Une collab en tête ?<br><em>Parlons-en.</em></h2>"),
    ('<a class="ak-fds__go" href="#" aria-label="Démarrer un projet">', '<a class="ak-fds__go" href="#collabs" aria-label="Faire une demande pro">'),
    ("<text><textPath href=\"#ak-fds-c\">Démarrer un projet · Démarrer un projet ·</textPath></text>", "<text><textPath href=\"#ak-fds-c\">Demande pro · Collab · Demande pro · Collab ·</textPath></text>"),
    ('<svg width="16" height="16" viewBox="0 0 24 24" fill="#0a0a0b"><path d="M4 4h5v6l6-6h5l-8 8 8 8h-5l-6-6v6H4z"/></svg></i>Kinetik</span>', '<svg width="16" height="16" viewBox="0 0 24 24" fill="#0a0a0b"><path d="M6 4h12v4H10v2.5h7v3.5h-7V16h8v4H6z"/></svg></i>ENZO PRER</span>'),
    ("<p>Agence motion &amp; produit. Nous donnons du mouvement aux marques qui ont quelque chose à dire.</p>",
     "<p>Créateur de contenu. Sketchs, lives, musique et une communauté qui rit fort.</p>"),
    ("""<nav class="ak-fds__col" aria-label="Agence"><h3>Agence</h3><ul>
<li><a href="#">Réalisations</a></li><li><a href="#">Expertises</a></li><li><a href="#">Méthode</a></li><li><a href="#">Équipe</a></li></ul></nav>""",
     """<nav class="ak-fds__col" aria-label="Explorer"><h3>Explorer</h3><ul>
<li><a href="#videos">Vidéos</a></li><li><a href="#univers">Univers</a></li><li><a href="#musique">Musique</a></li><li><a href="#actus">Actus</a></li></ul></nav>"""),
    ("""<nav class="ak-fds__col" aria-label="Ressources"><h3>Ressources</h3><ul>
<li><a href="#">Blog</a></li><li><a href="#">Études de cas</a></li><li><a href="#">Kit presse</a></li><li><a href="#">FAQ</a></li></ul></nav>""",
     """<nav class="ak-fds__col" aria-label="Communauté"><h3>Communauté</h3><ul>
<li><a href="#avant-premiere">Avant-premières</a></li><li><a href="#communaute">Mur de la commu</a></li><li><a href="https://discord.com/" target="_blank" rel="noopener" data-social="discord">Discord</a></li><li><a href="https://www.twitch.tv/" target="_blank" rel="noopener" data-social="twitch">Lives Twitch</a></li></ul></nav>"""),
    ("""<nav class="ak-fds__col" aria-label="Contact"><h3>Contact</h3><ul>
<li><a href="#">hello@kinetik.fr</a></li><li><a href="#">+33 3 88 00 00 00</a></li><li><a href="#">Nous rejoindre</a></li><li><a href="#">Plan d'accès</a></li></ul></nav>""",
     """<nav class="ak-fds__col" aria-label="Pro"><h3>Pro</h3><ul>
<li><a href="#collabs">Demande de collab</a></li><li><a href="#collabs">Presse</a></li><li><a href="#mentions">Mentions légales</a></li><li><a href="#confidentialite">Confidentialité</a></li></ul></nav>"""),
    ("<span>© 2026 Kinetik Studio — Tous droits réservés</span>", "<span>© 2026 Enzo Prer — Tous droits réservés</span>"),
    ('href="#" aria-label="Vidéos"', 'href="https://www.youtube.com/" target="_blank" rel="noopener" data-social="youtube" aria-label="YouTube"'),
    ('<span class="ak-fds__tip" aria-hidden="true">Vidéos</span>', '<span class="ak-fds__tip" aria-hidden="true">YouTube</span>'),
    ('href="#" aria-label="Photos"', 'href="https://www.instagram.com/" target="_blank" rel="noopener" data-social="instagram" aria-label="Instagram"'),
    ('<span class="ak-fds__tip" aria-hidden="true">Photos</span>', '<span class="ak-fds__tip" aria-hidden="true">Instagram</span>'),
    ('href="#" aria-label="Communauté"', 'href="https://discord.com/" target="_blank" rel="noopener" data-social="discord" aria-label="Discord"'),
    ('<span class="ak-fds__tip" aria-hidden="true">Communauté</span>', '<span class="ak-fds__tip" aria-hidden="true">Discord</span>'),
    ('href="#" aria-label="Podcast"', 'href="https://open.spotify.com/" target="_blank" rel="noopener" data-social="spotify" aria-label="Musique"'),
    ('<span class="ak-fds__tip" aria-hidden="true">Podcast</span>', '<span class="ak-fds__tip" aria-hidden="true">Musique</span>'),
    ('href="#" aria-label="Flux RSS"', 'href="https://www.twitch.tv/" target="_blank" rel="noopener" data-social="twitch" aria-label="Twitch"'),
    ('<span class="ak-fds__tip" aria-hidden="true">Flux RSS</span>', '<span class="ak-fds__tip" aria-hidden="true">Twitch</span>'),
])

# Footer : icônes réseaux génériques → icônes de marque de la bibliothèque AK (icons.json)
import json, re
ICONS = os.path.expanduser("~/.akdesign/icons.json")
if os.path.exists(ICONS):
    idx = {i["n"]: i["s"] for v in json.load(open(ICONS)).values() for i in v}
    p = os.path.join(AK, "footer.html")
    s = open(p, encoding="utf-8").read()
    blocks = re.findall(r'(<a class="ak-fds__s"[^>]*>)(<svg.*?</svg>)(</a>)', s)
    for (a, svg, c), n in zip(blocks, ["Youtube", "Instagram", "Discord", "Spotify", "Twitch"]):
        s = s.replace(a + svg + c, a + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + idx[n] + "</svg>" + c, 1)
    open(p, "w", encoding="utf-8").write(s)
    print("ok  footer (icônes AK)")

# ---------- Fond global : Aurora (AlphaKorner/bg-aurora) — couleurs de marque, contenu hero de démo retiré
import re as _re
_au = open(os.path.join(AK, "_originals", "aurora.html"), encoding="utf-8").read()
_hero = _re.search(r'<!-- Contenu hero -->\s*<section class="ak-aurora__hero">.*?</section>', _au, _re.S).group(0)
patch("aurora", [
    ("--ak-aurora-bg:#07080c", f"--ak-aurora-bg:{NUIT}"),
    ("--ak-aurora-a1:#7cf5d0;--ak-aurora-a2:#a78bfa;--ak-aurora-glow:rgba(124,245,208,.55)",
     f"--ak-aurora-a1:{ORANGE};--ak-aurora-a2:{BLEU};--ak-aurora-glow:rgba(255,106,26,.55)"),
    ("#0d1320 0%", "#0d0f2a 0%"),
    ("radial-gradient(closest-side,#2ee6b0,transparent)", f"radial-gradient(closest-side,{ORANGE},transparent)"),
    ("radial-gradient(closest-side,#7c5cff,transparent)", f"radial-gradient(closest-side,{BLEU},transparent)"),
    ("radial-gradient(closest-side,#22d3ee,transparent)", "radial-gradient(closest-side,#8d98ff,transparent)"),
    ("radial-gradient(closest-side,#f472b6,transparent)", "radial-gradient(closest-side,#ffb347,transparent)"),
    ("rgba(124,245,208,.1) 0 2px", "rgba(255,179,71,.1) 0 2px"),
    ('aria-label="Hero avec fond aurora animé"', 'aria-hidden="true"'),
    (_hero, ""),
])
