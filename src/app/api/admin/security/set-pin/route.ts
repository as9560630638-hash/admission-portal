/**
 * POST /api/admin/security/set-pin
 * Set or change the Admin secondary transaction/fees PIN.
 * Requires: verified admin session + current admin account password.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { currentPassword?: string; newPin?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { currentPassword, newPin } = body;

  if (!currentPassword || typeof currentPassword !== "string") {
    return NextResponse.json({ error: "currentPassword is required" }, { status: 400 });
  }
  if (!newPin || typeof newPin !== "string") {
    return NextResponse.json({ error: "newPin is required" }, { status: 400 });
  }
  if (!/^\d{4,8}$/.test(newPin)) {
    return NextResponse.json({ error: "PIN must be 4–8 digits" }, { status: 400 });
  }

  // Verify admin's own account password before allowing PIN change
  const admin = await prisma.user.findUnique({
    where: { id: session.id },
    select: { passwordHash: true },
  });
  if (!admin) return NextResponse.json({ error: "Admin not found" }, { status: 404 });

  const passwordOk = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!passwordOk) {
    return NextResponse.json({ error: "Incorrect account password" }, { status: 401 });
  }

  const newPinHash = await bcrypt.hash(newPin, 12);
  await prisma.systemSetting.upsert({
    where: { id: "singleton" },
    update: { secondaryPinHash: newPinHash },
    create: { id: "singleton", secondaryPinHash: newPinHash },
  });

  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "SECURITY_PIN_CHANGED",
      entityType: "SystemSetting",
      details: "Secondary transaction/fees PIN updated",
    },
  });

  return NextResponse.json({ success: true, message: "Secondary PIN updated successfully" });
}
