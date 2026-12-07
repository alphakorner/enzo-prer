import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { rateLimited, store } from "./store";

type Validator = (d: Record<string, unknown>) => { data: Record<string, unknown>; errors: Record<string, string> };

export function formHandler(kind: string, validate: Validator) {
  return async function POST(req: NextRequest) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimited(ip, kind)) return NextResponse.json({ error: "Trop d'envois, réessaie dans une minute." }, { status: 429 });
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }
    if (body.website) return NextResponse.json({ ok: true }); // pot de miel anti-bot
    const { data, errors } = validate(body);
    if (Object.keys(errors).length) return NextResponse.json({ error: "Champs invalides.", errors }, { status: 422 });
    try {
      await store(kind, data);
    } catch (e) {
      console.error(`[form ${kind}]`, e);
      const msg = (e as Error).message === "NOT_CONFIGURED"
        ? "Le formulaire n'est pas encore relié (FORMS_WEBHOOK_URL ou RESEND_API_KEY)."
        : "Envoi impossible, réessaie dans un instant.";
      return NextResponse.json({ error: msg }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
  };
}
