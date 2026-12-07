/** Validation partagée client / serveur. Retourne un dictionnaire d'erreurs (vide = OK). */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export type Errors = Record<string, string>;
const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validateSignup(d: Record<string, unknown>) {
  const data = {
    prenom: str(d.prenom, 60),
    email: str(d.email, 160).toLowerCase(),
    interests: Array.isArray(d.interests) ? d.interests.map((x) => str(x, 20)).slice(0, 6) : [],
    consent: d.consent === true,
  };
  const e: Errors = {};
  if (data.prenom.length < 2) e.prenom = "Indique ton prénom.";
  if (!EMAIL_RE.test(data.email)) e.email = "Adresse e-mail invalide.";
  if (!data.consent) e.consent = "Ton accord est nécessaire pour t'écrire.";
  return { data, errors: e };
}

export function validateContact(d: Record<string, unknown>) {
  const data = {
    nom: str(d.nom, 120), email: str(d.email, 160).toLowerCase(), tel: str(d.tel, 30),
    sujet: str(d.sujet, 80), message: str(d.message, 500), consent: d.consent === true,
  };
  const e: Errors = {};
  if (data.nom.length < 2) e.nom = "Nom requis.";
  if (!EMAIL_RE.test(data.email)) e.email = "E-mail invalide.";
  if (!data.sujet) e.sujet = "Sujet requis.";
  if (data.message.length < 20) e.message = "20 caractères minimum.";
  if (!data.consent) e.consent = "Consentement requis.";
  return { data, errors: e };
}

export function validateWall(d: Record<string, unknown>) {
  const data = { name: str(d.name, 40) || "Anonyme", message: str(d.message, 140) };
  const e: Errors = {};
  if (data.message.length < 2) e.message = "Message vide.";
  if (/https?:\/\//i.test(data.message)) e.message = "Les liens ne sont pas autorisés.";
  return { data, errors: e };
}
