/** Envoi des formulaires. En aperçu statique (sans serveur), les envois restent dans le navigateur. */
export type FormKind = "avant-premiere" | "contact" | "communaute";
declare global {
  interface Window { __ENZO_PREVIEW__?: boolean }
}

export async function submitForm(kind: FormKind, data: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.__ENZO_PREVIEW__) {
    try {
      const key = "enzo-preview-" + kind;
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      list.push({ ...data, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, preview: true } as const;
  }
  const res = await fetch(`/api/${kind}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: json.error || "Envoi impossible, réessaie dans un instant.", errors: json.errors } as const;
  return { ok: true } as const;
}

/** Consentement lecteurs intégrés (géré par la bannière cookies AK) */
export const CONSENT_KEY = "enzo-consent";
export function getConsent(): { audience: boolean; embeds: boolean } | null {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
  } catch {
    return null;
  }
}
export function setConsent(c: { audience: boolean; embeds: boolean }) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(c));
  } catch {}
  window.dispatchEvent(new CustomEvent("enzo:consent", { detail: c }));
}
