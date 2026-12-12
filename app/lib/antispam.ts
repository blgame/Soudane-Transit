import { NextResponse } from "next/server";

/**
 * Protections communes aux formulaires du site :
 * 1. champ piège (honeypot) « siteWeb » ;
 * 2. limite d'envois par adresse IP ;
 * 3. vérification Cloudflare Turnstile.
 */

export type AntispamFields = {
  siteWeb?: unknown;
  "cf-turnstile-response"?: unknown;
};

const RATE_LIMIT_MAX = 5; // envois autorisés…
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // …par tranche de 10 minutes et par visiteur

// Mémoire propre à chaque instance du serveur : c'est une protection « au mieux »,
// qui suffit à freiner un envoi en masse depuis une même adresse.
const hits = new Map<string, number[]>();

function getClientIp(request: Request) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null
  );
}

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);

  // Nettoyage pour que la mémoire ne grossisse pas indéfiniment.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

async function verifyTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.warn("TURNSTILE_SECRET_KEY absent : vérification anti-robot désactivée.");
    return true;
  }
  if (!token) return false;

  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form
    });
    const result = (await res.json()) as { success?: boolean };
    return result.success === true;
  } catch (error) {
    console.error("Turnstile verification error:", error);
    return false;
  }
}

/**
 * Renvoie une réponse à retourner tout de suite si l'envoi doit être bloqué,
 * ou `null` si le formulaire peut être traité normalement.
 */
export async function blockSpam(
  request: Request,
  body: AntispamFields,
  { formName, fakeSuccessMessage }: { formName: string; fakeSuccessMessage: string }
) {
  // Champ piège rempli : c'est un robot. On répond « succès » sans rien envoyer pour ne pas l'alerter.
  if (typeof body.siteWeb === "string" && body.siteWeb.trim()) {
    return NextResponse.json({ message: fakeSuccessMessage });
  }

  const ip = getClientIp(request);
  if (isRateLimited(`${formName}:${ip ?? "inconnu"}`)) {
    return NextResponse.json(
      { message: "Trop d'envois en peu de temps. Merci de réessayer dans quelques minutes." },
      { status: 429 }
    );
  }

  const token = typeof body["cf-turnstile-response"] === "string" ? body["cf-turnstile-response"].trim() : "";
  if (!(await verifyTurnstile(token, ip))) {
    return NextResponse.json(
      { message: "La vérification anti-robot a échoué. Merci de cocher la case et de réessayer." },
      { status: 400 }
    );
  }

  return null;
}
