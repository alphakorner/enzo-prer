// Construit un aperçu statique (HTML + JS + CSS) du site, sans serveur.
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "preview-dist");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
await build({
  entryPoints: [path.join(ROOT, "preview/entry.tsx")],
  bundle: true,
  minify: true,
  format: "esm",
  splitting: true,
  chunkNames: "chunks/[name]-[hash]",
  target: "es2020",
  outdir: OUT,
  entryNames: "app",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "next/dynamic": path.join(ROOT, "preview/next-dynamic.tsx"), "server-only": path.join(ROOT, "preview/next-dynamic.tsx") },
  loader: { ".svg": "text" },
  logLevel: "warning",
});
const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Enzo Prer — Site officiel</title>
<meta name="claude:search" content="Aperçu du site officiel du créateur de contenu Enzo Prer : expérience 3D WebGL immersive au défilement, vidéos, TikTok, Twitch, musique, avant-premières, collaborations et mur communautaire. Ambiance nuit d'encre, orange signal et bleu électrique, typographie Unbounded.">
<meta name="theme-color" content="#07070b">\n<link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22g%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ff6a1a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%233b4bff%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20rx%3D%2216%22%20fill%3D%22%2307070b%22%2F%3E%3Cpath%20d%3D%22M32%2010c13%200%2022%209%2022%2022s-9%2022-22%2022c-6%200-10-3-10-8%200-4%203-6%203-9s-5-4-5-10c0-9%205-17%2012-17z%22%20fill%3D%22url%28%23g%29%22%2F%3E%3C%2Fsvg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800;900&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="app.css">
</head>
<body>
<div id="root"></div>
<script type="module" src="app.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(OUT, "index.html"), html);
const size = (f) => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + " Ko";
console.log("Aperçu →", OUT, "| app.js", size("app.js"), "| app.css", size("app.css"));
