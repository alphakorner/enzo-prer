"use client";
/**
 * AVANT-PREMIÈRE — fin de la séquence : les particules forment un portail autour du formulaire.
 * Inscription réelle (API /api/avant-premiere), validation partagée client/serveur, RGPD, anti-bot.
 * Aucun composant AK ne couvre une inscription e-mail sans mot de passe : formulaire écrit sur mesure.
 */
import { AnimatePresence, motion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { S } from "@/lib/scene";
import { interests, release } from "@/content/site";
import { submitForm } from "@/lib/api";
import { validateSignup, type Errors } from "@/lib/validation";
import SplitText from "@/components/ui/SplitText";
import Icon from "@/components/ui/Icon";

export default function AvantPremiere() {
  const root = useRef<HTMLElement>(null);
  const [form, setForm] = useState({ prenom: "", email: "", interests: ["musique"] as string[], consent: false, website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 65%",
        end: "bottom 30%",
        onToggle: (s) => (S.signupActive = s.isActive ? 1 : 0),
        onUpdate: (s) => (S.signup = s.progress),
      });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".ap-title .ch", { yPercent: 120, rotate: 6, stagger: 0.03, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".ap-title", start: "top 85%" } });
      gsap.from(".ap-card", { y: 80, opacity: 0, scale: 0.94, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".ap-card", start: "top 90%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  const set = (k: keyof typeof form, v: unknown) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k as string]) setErrors((e) => ({ ...e, [k]: "" }));
  };
  const toggle = (id: string) => set("interests", form.interests.includes(id) ? form.interests.filter((x) => x !== id) : [...form.interests, id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { errors: errs } = validateSignup(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      (root.current?.querySelector(`[name="${Object.keys(errs)[0]}"]`) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    const r = await submitForm("avant-premiere", form);
    if (r.ok) setState("done");
    else {
      setState("error");
      setMsg(r.error || "Envoi impossible.");
      if (r.errors) setErrors(r.errors);
    }
  }

  return (
    <section ref={root} id="avant-premiere" className="ap" aria-labelledby="ap-h">
      <div className="wrap ap-grid">
        <header>
          <p className="kicker">Avant-première</p>
          <SplitText as="h2" text="Avant tout le monde" className="ap-title h-xl" />
          <span id="ap-h" className="sr-only">Avant tout le monde</span>
          <p className="lead">
            Inscris-toi : tu reçois « {release.title} » en écoute privée avant sa sortie, les vidéos en avant-première et les dates des lives spéciaux.
          </p>
          <ul className="ap-perks">
            <li><Icon name="headphones" size={18} /> Écoute privée des sons</li>
            <li><Icon name="play" size={18} /> Vidéos 24 h avant</li>
            <li><Icon name="calendar" size={18} /> Invitations aux lives &amp; events</li>
          </ul>
        </header>
        <div className="ap-card">
          <AnimatePresence mode="wait">
            {state === "done" ? (
              <motion.div key="ok" className="ap-done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 20 }} role="status">
                <svg viewBox="0 0 72 72" aria-hidden><circle cx="36" cy="36" r="30" /><path d="m24 37 8 8 16-17" /></svg>
                <h3>C'est noté, {form.prenom} !</h3>
                <p>Tu seras parmi les premiers prévenus à l'adresse {form.email}.</p>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -20 }} aria-describedby="ap-legal">
                <div className="field">
                  <label htmlFor="ap-prenom">Prénom</label>
                  <input id="ap-prenom" name="prenom" autoComplete="given-name" value={form.prenom} onChange={(e) => set("prenom", e.target.value)} aria-invalid={!!errors.prenom} aria-describedby="ap-prenom-e" placeholder="Ton prénom" />
                  <p className="err" id="ap-prenom-e">{errors.prenom}</p>
                </div>
                <div className="field">
                  <label htmlFor="ap-email">E-mail</label>
                  <input id="ap-email" name="email" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby="ap-email-e" placeholder="toi@exemple.fr" />
                  <p className="err" id="ap-email-e">{errors.email}</p>
                </div>
                <fieldset className="field">
                  <legend>Je veux être prévenu·e pour</legend>
                  <div className="ap-chips">
                    {interests.map((i) => (
                      <label key={i.id} className="ap-chip">
                        <input type="checkbox" checked={form.interests.includes(i.id)} onChange={() => toggle(i.id)} />
                        <span>{i.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <input className="hp" tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={(e) => set("website", e.target.value)} aria-hidden />
                <label className="ap-consent">
                  <input type="checkbox" name="consent" checked={form.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent} aria-describedby="ap-consent-e" />
                  <span>J'accepte de recevoir les e-mails d'avant-première d'Enzo Prer. Désinscription en un clic. <a href="#confidentialite">Confidentialité</a></span>
                </label>
                <p className="err" id="ap-consent-e">{errors.consent}</p>
                <button className="btn btn-solid btn-wide" disabled={state === "sending"} aria-busy={state === "sending"}>
                  {state === "sending" ? "Inscription…" : "Je m'inscris"} <Icon name="arrow" size={18} />
                </button>
                {state === "error" && <p className="err form-err" role="alert">{msg}</p>}
                <p id="ap-legal" className="ap-legal">Ton e-mail sert uniquement à t'envoyer les avant-premières. Jamais revendu.</p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
