import { NextResponse } from "next/server";
import { sendCAPIEvent } from "@/lib/meta-capi";

export async function POST(request: Request) {
  const body = await request.json();

  const { event_name, event_id, email, phone, value, currency } = body;

  if (!event_name) {
    return NextResponse.json({ error: "event_name required" }, { status: 400 });
  }

  await sendCAPIEvent(event_name, {
    eventId: event_id,
    email,
    phone,
    value,
    currency,
    requestData: request,
  });

  return NextResponse.json({ success: true });
}
