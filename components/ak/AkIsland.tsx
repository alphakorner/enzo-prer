"use client";
/**
 * AkIsland — monte un composant AK Design tel quel dans un Shadow DOM.
 * - CSS d'origine isolé (aucun conflit avec le site ni entre composants)
 * - JS d'origine exécuté à l'identique ; seul `document` est redirigé vers l'îlot
 *   (getElementById / querySelector… cherchent dans le composant, comme dans sa page d'origine)
 * - `glueCss` : surcouche d'intégration (ex. retirer le cadre de démo), jamais les effets
 * - `onReady` : colle métier (brancher un formulaire sur l'API, liens d'ancre…)
 */
import { useEffect, useRef } from "react";
import { AK, type AkName } from "./generated";

const loadedFonts = new Set<string>();
const loadedScripts = new Map<string, Promise<void>>();

function hoistFont(href: string) {
  if (loadedFonts.has(href)) return;
  loadedFonts.add(href);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = href;
  document.head.appendChild(l);
}

function loadScript(src: string) {
  if (!loadedScripts.has(src)) {
    loadedScripts.set(
      src,
      new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => res();
        s.onerror = rej;
        document.head.appendChild(s);
      })
    );
  }
  return loadedScripts.get(src)!;
}

// Évènements qui remontent jusqu'au shadowRoot : délégation locale comme dans la page d'origine
const LOCAL_EVENTS = new Set([
  "click", "dblclick", "pointerdown", "pointerup", "mousedown", "mouseup", "input", "change",
  "submit", "focusin", "focusout", "touchstart", "touchend", "contextmenu",
]);

function makeDocument(root: ShadowRoot, htmlEl: HTMLElement, bodyEl: HTMLElement): Document {
  return new Proxy(document, {
    get(target, prop) {
      switch (prop) {
        case "getElementById":
          return (id: string) => root.getElementById(id);
        case "querySelector":
          return (s: string) => root.querySelector(s.replace(/^\s*(html|body)\b/, (m) => `.ak-${m.trim()}`));
        case "querySelectorAll":
          return (s: string) => root.querySelectorAll(s.replace(/^\s*(html|body)\b/, (m) => `.ak-${m.trim()}`));
        case "getElementsByClassName":
          return (c: string) => root.querySelectorAll("." + c.trim().split(/\s+/).join("."));
        case "getElementsByTagName":
          return (t: string) => root.querySelectorAll(t);
        case "body":
          return bodyEl;
        case "documentElement":
          return htmlEl;
        case "readyState":
          return "complete";
        case "activeElement":
          return root.activeElement ?? document.activeElement;
        case "addEventListener":
          return (type: string, fn: EventListener, opts?: AddEventListenerOptions | boolean) => {
            if (type === "DOMContentLoaded") return void setTimeout(() => fn(new Event(type)), 0);
            (LOCAL_EVENTS.has(type) ? root : document).addEventListener(type, fn, opts);
          };
        case "removeEventListener":
          return (type: string, fn: EventListener, opts?: EventListenerOptions | boolean) =>
            (LOCAL_EVENTS.has(type) ? root : document).removeEventListener(type, fn, opts);
      }
      const v = Reflect.get(target, prop);
      return typeof v === "function" ? v.bind(target) : v;
    },
  }) as Document;
}

function makeWindow(doc: Document): Window {
  return new Proxy(window, {
    get(target, prop) {
      if (prop === "document") return doc;
      if (prop === "addEventListener")
        return (type: string, fn: EventListener, opts?: AddEventListenerOptions | boolean) => {
          if (type === "load" || type === "DOMContentLoaded") return void setTimeout(() => fn(new Event(type)), 0);
          window.addEventListener(type, fn, opts);
        };
      const v = Reflect.get(target, prop);
      return typeof v === "function" && !/^[A-Z]/.test(String(prop)) ? v.bind(target) : v;
    },
  }) as Window;
}

export type AkReady = (ctx: { root: ShadowRoot; host: HTMLElement; body: HTMLElement }) => void | (() => void);

export default function AkIsland({
  name,
  id,
  className,
  glueCss = "",
  onReady,
  label,
}: {
  name: AkName;
  id?: string;
  className?: string;
  glueCss?: string;
  onReady?: AkReady;
  label?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || host.shadowRoot) return;
    const mod = AK[name];
    mod.fonts.forEach(hoistFont);
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML =
      `<style>:host{display:block;position:relative}.ak-html{color-scheme:dark}${mod.css}\n/* colle d'intégration */\n${glueCss}</style>` +
      `<div class="ak-html" data-theme="dark"><div class="ak-body">${mod.html}</div></div>`;
    const htmlEl = root.querySelector(".ak-html") as HTMLElement;
    const bodyEl = root.querySelector(".ak-body") as HTMLElement;
    const doc = makeDocument(root, htmlEl, bodyEl);
    const win = makeWindow(doc);
    let cleanup: void | (() => void);
    (async () => {
      for (const src of mod.external) await loadScript(src);
      for (const run of mod.scripts as ((d: Document, w: Window, s: Window, g: Window) => void)[]) {
        try {
          // Code AK Design exécuté à l'identique, document/window redirigés vers l'îlot
          run(doc, win, win, win);
        } catch (err) {
          console.error(`[AK ${name}]`, err);
        }
      }
      cleanup = readyRef.current?.({ root, host, body: bodyEl });
    })();
    return () => {
      if (typeof cleanup === "function") cleanup();
    };
  }, [name, glueCss]);

  return <div ref={hostRef} id={id} className={className} data-ak={name} aria-label={label} />;
}
