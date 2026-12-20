import { getSession } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createPinUnlockToken, PIN_UNLOCK_COOKIE, getPinCookieOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let pin = "";
  try {
    const body = await req.json();
    pin = typeof body.pin === "string" ? body.pin.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!pin) {
    return NextResponse.json({ error: "PIN is required" }, { status: 400 });
  }

  const settings = await prisma.systemSetting.findUnique({ where: { id: "singleton" } });
  if (!settings?.secondaryPinHash) {
    return NextResponse.json({ error: "Secondary PIN not configured" }, { status: 400 });
  }

  const valid = await bcrypt.compare(pin, settings.secondaryPinHash);
  if (!valid) {
    return NextResponse.json({ error: "Incorrect PIN" }, { status: 401 });
  }

  const token = await createPinUnlockToken(session.id);
  const res = NextResponse.json({ success: true, unlockedFor: 1800 });
  res.cookies.set(PIN_UNLOCK_COOKIE, token, getPinCookieOptions(undefined, req));
  return res;
}
