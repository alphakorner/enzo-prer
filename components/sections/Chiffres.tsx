"use client";
import AkIsland from "@/components/ak/AkIsland";

/** Chiffres — AK Design : AlphaKorner/txt-number-ticker. PLACEHOLDER : valeurs à mettre à jour dans ak-customize.py */
export default function Chiffres() {
  return (
    <section className="stats" aria-label="Enzo Prer en chiffres">
      <AkIsland
        name="stats"
        glueCss=".ak-body{min-height:0!important;background:transparent!important;display:block!important}.ak-tick-stage{margin:0 auto}.ak-tick-head{font-family:Unbounded,Inter,sans-serif}"
      />
    </section>
  );
}
