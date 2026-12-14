"use client";

import { useEffect } from "react";

export default function RegisterSW() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ((window as unknown as { Capacitor?: unknown }).Capacitor) return;
    if (window.location.protocol === "file:") return;
    if (window.location.hostname === "appassets.androidplatform.net") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
