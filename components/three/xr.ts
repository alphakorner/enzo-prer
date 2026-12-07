"use client";
import { createXRStore } from "@react-three/xr";
/** Session WebXR (casques compatibles) : la scène 3D du site devient explorable en VR. */
export const xrStore = createXRStore({ emulate: false, offerSession: false });
