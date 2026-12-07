import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/session";
import { PIN_UNLOCK_COOKIE, verifyPinUnlockToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requirePinUnlock(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(PIN_UNLOCK_COOKIE)?.value;
  return verifyPinUnlockToken(token);
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await prisma.systemSetting.findUnique({ where: { id: "singleton" } });
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }
  const data = await req.json();
  // Never allow overwriting the secondaryPinHash via this endpoint
  const { secondaryPinHash: _removed, ...safeData } = data;
  const settings = await prisma.systemSetting.upsert({
    where: { id: "singleton" },
    update: safeData,
    create: { id: "singleton", ...safeData },
  });
  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "SETTINGS_UPDATED",
      entityType: "SystemSetting",
      details: "System settings updated",
    },
  });
  return NextResponse.json(settings);
}
