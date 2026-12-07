/** Mentions légales & confidentialité — PLACEHOLDER : à compléter avec les informations de l'éditeur. */
export default function Legal() {
  return (
    <section className="legal wrap" aria-label="Informations légales">
      <details id="mentions">
        <summary>Mentions légales</summary>
        <p>Éditeur : Enzo Prer (identité, statut et adresse de l'éditeur à compléter). Hébergeur : à compléter (ex. Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis). Directeur de la publication : à compléter.</p>
      </details>
      <details id="confidentialite">
        <summary>Confidentialité &amp; cookies</summary>
        <p>Les données envoyées via les formulaires (avant-première, demandes pro, mur de la communauté) servent uniquement à te répondre ou à t'envoyer les avant-premières. Elles ne sont ni revendues ni cédées. Tu peux demander l'accès, la rectification ou la suppression de tes données à l'adresse de contact de l'éditeur. Les lecteurs YouTube, TikTok et Twitch ne sont chargés qu'après ton accord dans la bannière cookies ; tu peux le retirer à tout moment via le bouton « Cookies ».</p>
      </details>
    </section>
  );
}
