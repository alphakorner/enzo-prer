// Aperçu statique : même code que le site Next.js, formulaires conservés dans le navigateur.
window.__ENZO_PREVIEW__ = true;
import { createRoot } from "react-dom/client";
import Experience from "@/components/Experience";
import "@/app/globals.css";

createRoot(document.getElementById("root")!).render(<Experience />);
