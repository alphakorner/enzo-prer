// AK Design → modules TS.
// Lit chaque composant de la bibliothèque AK Design copié dans ./ak/<nom>.html
// (code d'origine, seuls textes / liens / couleurs de marque modifiés — voir ./ak/_originals pour le diff)
// et génère ./components/ak/generated/<nom>.ts : { css, html, scripts, fonts }.
// Aucune réécriture du code : le CSS est seulement re-ciblé (:root/html/body → conteneur Shadow DOM),
// le JS est exécuté tel quel dans l'îlot (voir components/ak/AkIsland.tsx).
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(ROOT, "ak");
const OUT = path.join(ROOT, "components", "ak", "generated");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// :root / html / body deviennent les éléments .ak-html / .ak-body de l'îlot
function retarget(css) {
  return css
    .replace(/:root/g, ".ak-html")
    .replace(/(^|[\s,{}>+~(])html(?=[\s,{.:#\[>+~)])/g, "$1.ak-html")
    .replace(/(^|[\s,{}>+~(])body(?=[\s,{.:#\[>+~)])/g, "$1.ak-body");
}

const names = [];
for (const file of fs.readdirSync(SRC).filter((f) => f.endsWith(".html"))) {
  const name = file.replace(/\.html$/, "");
  const src = fs.readFileSync(path.join(SRC, file), "utf8");
  const head = src.split(/<body[^>]*>/i)[0];
  const fonts = [...head.matchAll(/<link[^>]+href="([^"]+)"[^>]*>/g)]
    .map((m) => m[1])
    .filter((u) => /fonts\.googleapis|stylesheet/.test(u) && u.startsWith("http"));
  let css = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  // @import de polices → hissés dans <head> (les @font-face ne s'appliquent pas en Shadow DOM)
  css = css.replace(/@import\s+url\(["']?([^"')]+)["']?\)\s*;?/g, (_, u) => {
    fonts.push(u);
    return "";
  });
  const bodyMatch = src.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  let body = bodyMatch ? bodyMatch[1] : "";
  const scripts = [];
  const external = [];
  body = body.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, (all, attrs, code) => {
    if (/type="text\/plain"/.test(attrs)) return all; // sources d'exemple non exécutées
    const srcAttr = attrs.match(/src="([^"]+)"/);
    if (srcAttr) external.push(srcAttr[1]);
    else if (code.trim()) scripts.push(code);
    return "";
  });
  // Le JS d'origine est émis tel quel dans une fonction (aucun eval : compatible CSP stricte)
  const fns = scripts.map((code) => `function (document, window, self, globalThis) {\n${code}\n}`).join(",\n");
  const mod =
    `// @ts-nocheck\n// Généré par scripts/ak-build.mjs depuis ak/${file} — ne pas éditer à la main.\n` +
    `const data = ${JSON.stringify({ css: retarget(css), html: body.trim(), external, fonts })};\n` +
    `const scripts = [\n${fns}\n];\nexport default { ...data, scripts };\n`;
  fs.writeFileSync(path.join(OUT, `${name}.ts`), mod);
  names.push(name);
}
const camel = (n) => n.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
fs.writeFileSync(
  path.join(OUT, "index.ts"),
  "// Généré — registre des composants AK Design\n" +
    names.map((n) => `import ${camel(n)} from "./${n}";`).join("\n") +
    `\nexport const AK = { ${names.map((n) => `"${n}": ${camel(n)}`).join(", ")} } as const;\nexport type AkName = keyof typeof AK;\n`
);
console.log(`AK Design : ${names.length} composants générés → components/ak/generated`);
