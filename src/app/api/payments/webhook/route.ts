import { NextResponse } from "next/server";

export async function POST(req: Request) {
  // Webhook-ready skeleton:
  // - verify signature using PAYMENT_WEBHOOK_SECRET
  // - map provider payload -> PaymentTransaction + update PaymentOrder.status
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 501 });

  await req.text();

  // TODO: verify provider signature (Razorpay/Stripe/etc.)
  // const signature = req.headers.get("x-razorpay-signature");
  // if (!verify(signature, raw, secret)) return NextResponse.json({ ok: false }, { status: 400 });

  return NextResponse.json({ ok: true });
}

