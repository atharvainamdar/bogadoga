"use client";

import { useEffect } from "react";

/** Registers the PWA service worker for offline shell + reader resilience. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Silent in local/dev when SW registration is blocked.
    });
  }, []);
  return null;
}
