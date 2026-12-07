// Shim de next/dynamic pour l'aperçu statique (hors Next.js)
import { lazy, Suspense, type ComponentType } from "react";
export default function dynamic<P extends object>(loader: () => Promise<{ default: ComponentType<P> }>) {
  const L = lazy(loader);
  return function Dyn(props: P) {
    return (
      <Suspense fallback={null}>
        <L {...props} />
      </Suspense>
    );
  };
}
