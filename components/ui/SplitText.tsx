/** Découpe un texte en mots/caractères animables (accessibles : texte complet en aria-label). */
import { createElement, type JSX } from "react";

export default function SplitText({
  text,
  as = "span",
  className,
  charClass = "ch",
}: {
  text: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  charClass?: string;
}) {
  const words = text.split(" ");
  return createElement(
    as,
    { className, "aria-label": text },
    words.map((w, wi) => (
      <span key={wi} className="w" aria-hidden>
        {[...w].map((c, ci) => (
          <span key={ci} className={charClass} style={{ ["--i" as string]: ci }}>
            {c}
          </span>
        ))}
        {wi < words.length - 1 ? " " : null}
      </span>
    ))
  );
}
