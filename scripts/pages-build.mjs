// Publication GitHub Pages (branche main, dossier racine) : copie l'aperçu statique dans ./site
// et écrit ./index.html à la racine, qui pointe vers site/. Formulaires en mode aperçu (localStorage).
import fs from "node:fs";
import path from "node:path";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(ROOT, "preview-dist");
const DST = path.join(ROOT, "site");
fs.rmSync(DST, { recursive: true, force: true });
fs.cpSync(SRC, DST, { recursive: true });
fs.rmSync(path.join(DST, "index.html"));
const html = fs.readFileSync(path.join(SRC, "index.html"), "utf8")
  .replace('href="app.css"', 'href="site/app.css"')
  .replace('src="app.js"', 'src="site/app.js"');
if (!html.includes("site/app.js") || !html.includes("site/app.css")) throw new Error("chemins non réécrits");
fs.writeFileSync(path.join(ROOT, "index.html"), html);
fs.writeFileSync(path.join(ROOT, ".nojekyll"), "");
console.log("GitHub Pages → index.html + site/ (" + fs.readdirSync(path.join(DST, "chunks")).length + " chunks)");
