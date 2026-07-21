declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown[];
  }
}

export const META_PIXEL_ID = "1177193624606335";

function isReady(): boolean {
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

function hasConsent(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.includes("cookie-consent=accepted");
}

export function trackEvent(
  event: string,
  data?: Record<string, unknown>,
  eventId?: string
) {
  if (!isReady() || !hasConsent()) return;

  if (eventId) {
    window.fbq!("track", event, data || {}, { eventID: eventId });
  } else {
    window.fbq!("track", event, data || {});
  }
}

export function pageView() {
  if (!isReady() || !hasConsent()) return;
  window.fbq!("track", "PageView");
}
