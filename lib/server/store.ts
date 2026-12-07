import "server-only";
/**
 * Stockage des formulaires, par ordre de priorité :
 * 1. FORMS_WEBHOOK_URL  → POST JSON (Make, Zapier, n8n, Discord, Slack…)
 * 2. RESEND_API_KEY + FORMS_TO → e-mail via l'API Resend
 * 3. Développement local → fichier .data/<type>.jsonl
 */
import { promises as fs } from "node:fs";
import path from "node:path";

export async function store(kind: string, data: Record<string, unknown>) {
  const entry = { kind, ...data, at: new Date().toISOString() };
  const hook = process.env.FORMS_WEBHOOK_URL;
  if (hook) {
    const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry) });
    if (!r.ok) throw new Error("webhook " + r.status);
    return;
  }
  const key = process.env.RESEND_API_KEY;
  const to = process.env.FORMS_TO;
  if (key && to) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.FORMS_FROM || "Site Enzo Prer <onboarding@resend.dev>",
        to: [to],
        subject: `[Site] ${kind}`,
        text: Object.entries(entry).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n"),
      }),
    });
    if (!r.ok) throw new Error("resend " + r.status);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("NOT_CONFIGURED");
  const dir = path.join(process.cwd(), ".data");
  await fs.mkdir(dir, { recursive: true });
  await fs.appendFile(path.join(dir, `${kind}.jsonl`), JSON.stringify(entry) + "\n");
}

const hits = new Map<string, number[]>();
/** Limite simple : 5 envois / minute / IP / formulaire */
export function rateLimited(ip: string, kind: string) {
  const k = kind + ip;
  const now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(k, arr);
  return arr.length > 5;
}
