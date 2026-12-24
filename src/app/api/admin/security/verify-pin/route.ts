import { getSession } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createPinUnlockToken, PIN_UNLOCK_COOKIE, getPinCookieOptions } from "@/lib/auth";

// In-memory brute-force guard: { adminId -> { attempts, lockedUntil } }
// Resets on process restart — acceptable for a server-rendered Next.js app.
// Use a persistent store (Redis/DB) if you need cross-instance lock.
const pinAttempts = new Map<string, { attempts: number; lockedUntil: number }>();

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS   = 15 * 60 * 1000; // 15 minutes

function checkRateLimit(adminId: string): void {
  const rec = pinAttempts.get(adminId);
  if (rec && rec.lockedUntil > Date.now()) {
    const remaining = Math.ceil((rec.lockedUntil - Date.now()) / 60_000);
    throw new Error(`Too many failed attempts. Try again in ${remaining} minute(s).`);
  }
}

function recordFailure(adminId: string): void {
  const rec = pinAttempts.get(adminId) ?? { attempts: 0, lockedUntil: 0 };
  rec.attempts += 1;
  if (rec.attempts >= MAX_ATTEMPTS) {
    rec.lockedUntil = Date.now() + LOCKOUT_MS;
  }
  pinAttempts.set(adminId, rec);
}

function clearAttempts(adminId: string): void {
  pinAttempts.delete(adminId);
}

// POST — verify PIN and issue unlock cookie
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    checkRateLimit(session.id);
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 429 });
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
    return NextResponse.json(
      { error: "Secondary PIN not configured. Please set it in Admin → Settings." },
      { status: 400 }
    );
  }

  const valid = await bcrypt.compare(pin, settings.secondaryPinHash);
  if (!valid) {
    recordFailure(session.id);
    const rec = pinAttempts.get(session.id);
    const attemptsLeft = Math.max(0, MAX_ATTEMPTS - (rec?.attempts ?? 0));
    return NextResponse.json(
      { error: "Incorrect PIN", attemptsLeft },
      { status: 401 }
    );
  }

  clearAttempts(session.id);
  const token = await createPinUnlockToken(session.id);
  const res = NextResponse.json({ success: true, unlockedFor: 1800 });
  res.cookies.set(PIN_UNLOCK_COOKIE, token, getPinCookieOptions(undefined, req));
  return res;
}

// DELETE — revoke the PIN unlock cookie immediately ("Lock Now")
export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const res = NextResponse.json({ success: true, message: "Fees & transactions locked." });
  res.cookies.set(PIN_UNLOCK_COOKIE, "", getPinCookieOptions(0, req));
  return res;
}
