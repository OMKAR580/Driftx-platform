import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Legacy checkout is disabled. Use /api/bookings/create-order." },
    { status: 410 },
  );
}
