import { registerSW } from "virtual:pwa-register";

export function registerPWA() {
  // Only register in production builds — never in dev (Lovable preview)
  if (import.meta.env.DEV) return;

  // Never register inside an iframe (Lovable preview embeds the app)
  const isInIframe = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  // Never register on Lovable preview hosts
  const host = window.location.hostname;
  const isPreviewHost =
    host.includes("id-preview--") ||
    host.includes("lovableproject.com") ||
    host.includes("lovable.app");

  if (isInIframe || isPreviewHost) {
    // Clean up any previously registered service workers in these contexts
    navigator.serviceWorker?.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    });
    return;
  }

  registerSW({ immediate: true });
}
