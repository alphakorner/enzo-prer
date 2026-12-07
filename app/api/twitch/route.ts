import { NextResponse } from "next/server";

/**
 * Statut live Twitch (API Helix). Variables : TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET, TWITCH_LOGIN.
 * Sans configuration → { configured: false } et le site affiche le planning.
 */
export const revalidate = 60;

let token: { v: string; exp: number } | null = null;

async function appToken(id: string, secret: string) {
  if (token && token.exp > Date.now()) return token.v;
  const r = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${id}&client_secret=${secret}&grant_type=client_credentials`,
    { method: "POST", cache: "no-store" }
  );
  const j = await r.json();
  token = { v: j.access_token, exp: Date.now() + (j.expires_in - 120) * 1000 };
  return token.v;
}

export async function GET() {
  const id = process.env.TWITCH_CLIENT_ID;
  const secret = process.env.TWITCH_CLIENT_SECRET;
  const login = process.env.TWITCH_LOGIN;
  if (!id || !secret || !login) return NextResponse.json({ configured: false, live: false });
  try {
    const t = await appToken(id, secret);
    const r = await fetch(`https://api.twitch.tv/helix/streams?user_login=${encodeURIComponent(login)}`, {
      headers: { "Client-Id": id, Authorization: `Bearer ${t}` },
      next: { revalidate: 60 },
    });
    const j = await r.json();
    const s = j.data?.[0];
    return NextResponse.json({
      configured: true,
      live: !!s,
      title: s?.title ?? null,
      viewers: s?.viewer_count ?? 0,
      game: s?.game_name ?? null,
    });
  } catch {
    return NextResponse.json({ configured: true, live: false, error: true });
  }
}
