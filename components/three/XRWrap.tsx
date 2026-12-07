"use client";
/** Chargé uniquement sur les appareils compatibles WebXR (évite ~5 Mo de dépendances ailleurs). */
import { XR } from "@react-three/xr";
import type { ReactNode } from "react";
import { xrStore } from "./xr";
export default function XRWrap({ children }: { children: ReactNode }) {
  return <XR store={xrStore}>{children}</XR>;
}
