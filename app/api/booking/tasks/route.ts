import { NextResponse } from "next/server";
import { bookingTasks } from "../../../../lib/booking";

export function GET() {
  return NextResponse.json({ results: bookingTasks });
}
