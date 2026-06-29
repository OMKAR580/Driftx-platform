import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Generic payment orders are disabled. Use /api/bookings/create-order." },
    { status: 410 },
  );
}
