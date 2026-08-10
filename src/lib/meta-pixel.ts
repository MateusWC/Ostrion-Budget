declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown[];
  }
}

export const META_PIXEL_ID = "2073934933202054";

function genEventId(): string {
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function trackEvent(
  event: string,
  data?: Record<string, unknown>,
  eventId?: string
) {
  const id = eventId || genEventId();

  // 1. Browser pixel (bloqueado por adblock, mas funciona sem)
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", event, data || {}, { eventID: id });
  }

  // 2. CAPI server-side (sempre funciona, mesmo com adblock)
  fetch("/api/meta/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event_name: event,
      event_id: id,
      email: data?.email,
      phone: data?.phone,
      value: data?.value,
      currency: data?.currency,
    }),
  }).catch(() => {});

  return id;
}
