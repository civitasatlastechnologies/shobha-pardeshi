import { NextResponse } from "next/server";
import { clearAdminSession } from "@/src/lib/custom-auth";

export async function POST() {
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
