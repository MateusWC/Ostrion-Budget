declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown[];
  }
}

export const META_PIXEL_ID = "2631339887269149";

export function trackEvent(
  event: string,
  data?: Record<string, unknown>,
  eventId?: string
) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;

  if (eventId) {
    window.fbq("track", event, data || {}, { eventID: eventId });
  } else {
    window.fbq("track", event, data || {});
  }
}

export function pageView() {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  window.fbq("track", "PageView");
}
