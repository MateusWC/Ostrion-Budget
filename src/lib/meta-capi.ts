const META_PIXEL_ID = "2073934933202054";
const CAPI_URL = `https://graph.facebook.com/v19.0/${META_PIXEL_ID}/events`;

type CAPIEvent = {
  event_name: string;
  event_time: number;
  event_id?: string;
  action_source: "website" | "app" | "system";
  user_data: {
    em?: string[];
    ph?: string[];
    client_ip_address?: string;
    client_user_agent?: string;
    fbp?: string;
    fbc?: string;
  };
  custom_data?: Record<string, unknown>;
};

export async function sendCAPIEvent(
  eventName: string,
  params: {
    eventId?: string;
    email?: string;
    phone?: string;
    value?: number;
    currency?: string;
    requestData?: Request;
  } = {}
): Promise<void> {
  const accessToken = process.env.META_ACCESS_TOKEN;
  if (!accessToken) {
    console.log("[CAPI] META_ACCESS_TOKEN nao configurado — pulando");
    return;
  }

  const userData: CAPIEvent["user_data"] = {};

  if (params.email) {
    const normalized = params.email.trim().toLowerCase();
    userData.em = [normalized];
  }

  if (params.phone) {
    const normalized = params.phone.replace(/\D/g, "");
    if (normalized.length >= 10) {
      userData.ph = [normalized];
    }
  }

  if (params.requestData) {
    const forwarded = params.requestData.headers.get("x-forwarded-for");
    if (forwarded) {
      userData.client_ip_address = forwarded.split(",")[0].trim();
    }
    const ua = params.requestData.headers.get("user-agent");
    if (ua) {
      userData.client_user_agent = ua;
    }

    const fbp = params.requestData.headers.get("cookie")?.match(/_fbp=([^;]+)/)?.[1];
    if (fbp) userData.fbp = fbp;

    const fbc = params.requestData.headers.get("cookie")?.match(/_fbc=([^;]+)/)?.[1];
    if (fbc) userData.fbc = fbc;
  }

  const event: CAPIEvent = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    action_source: "website",
    user_data: userData,
  };

  if (params.eventId) {
    event.event_id = params.eventId;
  }

  if (params.value !== undefined) {
    event.custom_data = {
      value: params.value,
      currency: params.currency || "BRL",
    };
  }

  try {
    const res = await fetch(CAPI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: [event],
        access_token: accessToken,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.log("[CAPI] Erro:", res.status, errText.slice(0, 300));
    }
  } catch (err) {
    console.log("[CAPI] Falha na requisicao:", err instanceof Error ? err.message : "erro");
  }
}
