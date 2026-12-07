"use client";
import AkIsland, { type AkReady } from "@/components/ak/AkIsland";
import SplitText from "@/components/ui/SplitText";
import { submitForm } from "@/lib/api";

/** Collabs & demandes pro — AK Design : AlphaKorner/form-contact, relié à /api/contact. */
const ready: AkReady = ({ root }) => {
  const form = root.querySelector<HTMLFormElement>(".ak-ct-form")!;
  const sum = root.getElementById("ak-ct-sum")!;
  const v = (id: string) => (root.getElementById(id) as HTMLInputElement | null);
  const onSubmit = async () => {
    // le composant AK valide d'abord ; s'il affiche des erreurs, on n'envoie rien
    await Promise.resolve();
    if (sum.classList.contains("show")) return;
    const data = {
      nom: v("ak-ct-name")?.value, email: v("ak-ct-mail")?.value, tel: v("ak-ct-tel")?.value,
      sujet: v("ak-ct-sub")?.value, message: v("ak-ct-msg")?.value, consent: v("ak-ct-rgpd")?.checked === true,
    };
    const started = Date.now();
    const r = await submitForm("contact", data);
    if (!r.ok) {
      setTimeout(() => {
        form.classList.remove("sent");
        sum.querySelector("strong")!.textContent = "La demande n'est pas partie :";
        sum.querySelector("ul")!.innerHTML = "";
        const li = document.createElement("li");
        li.textContent = r.error || "Envoi impossible.";
        sum.querySelector("ul")!.appendChild(li);
        sum.classList.add("show");
      }, Math.max(0, 1200 - (Date.now() - started)));
    }
  };
  form.addEventListener("submit", onSubmit);
  return () => form.removeEventListener("submit", onSubmit);
};

export default function Collabs() {
  return (
    <section id="collabs" className="collabs" aria-labelledby="col-h">
      <div className="wrap">
        <header className="sec-head">
          <p className="kicker">Pro</p>
          <SplitText as="h2" text="Travaillons ensemble" className="h-xl reveal-chars" />
          <span id="col-h" className="sr-only">Travaillons ensemble</span>
          <p className="lead">Partenariats de marque, placements, événements, presse, featurings : chaque demande arrive directement à l'équipe d'Enzo.</p>
        </header>
        <AkIsland name="pro-contact" onReady={ready} glueCss=".ak-body{min-height:0!important;padding:0!important;background:transparent!important;display:block!important}.ak-ct-aside h1{font-family:Unbounded,Outfit,sans-serif;letter-spacing:-.03em}" />
      </div>
    </section>
  );
}
