"use client";
/** Bouton WebXR : n'apparaît que si le navigateur supporte une session immersive VR. */
import { useEffect, useState } from "react";

export default function XRButton() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const xr = (navigator as Navigator & { xr?: { isSessionSupported: (m: string) => Promise<boolean> } }).xr;
    xr?.isSessionSupported("immersive-vr").then(setOk).catch(() => setOk(false));
  }, []);
  if (!ok) return null;
  return (
    <button
      className="xr-btn"
      onClick={async () => {
        const { xrStore } = await import("@/components/three/xr");
        xrStore.enterVR().catch(() => {});
      }}
    >
      Vivre en VR
    </button>
  );
}
