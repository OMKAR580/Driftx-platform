import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/server/db";
import { rateLimit } from "@/server/security/rateLimit";

const schema = z.object({
  purpose: z.string().min(2).max(120),
  amountPaise: z.number().int().min(100).max(50_000_00),
  customerName: z.string().max(120).optional(),
  customerEmail: z.string().email().max(320).optional(),
  customerPhone: z.string().max(20).optional(),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = rateLimit({ key: `pay-create:${ip}`, limit: 20, windowMs: 10 * 60_000 });
  if (!rl.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const order = await prisma.paymentOrder.create({
    data: {
      purpose: parsed.data.purpose,
      amountPaise: parsed.data.amountPaise,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      provider: process.env.PAYMENT_PROVIDER ?? "razorpay",
      status: "PENDING",
    },
  });

  // NOTE: Integrate gateway here:
  // - create provider order
  // - store providerOrderId on PaymentOrder
  // - return provider payload for client checkout UI
  return NextResponse.json({
    id: order.id,
    status: order.status,
  });
}

