import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true, name: true, email: true, role: true, centerId: true, createdAt: true,
      center: { select: { name: true, code: true } },
      managedCenters: { select: { id: true, name: true, code: true } },
      coordCenters: { select: { id: true, name: true, code: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, email, password, role, centerId } = body;

  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: "name, email, password and role are required" }, { status: 400 });
  }

  const validRoles = ["ADMIN", "MANAGER", "ACCOUNTANT", "CENTER", "COORDINATOR"];
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  // Verify center exists if centerId supplied
  if (centerId) {
    const center = await prisma.computerCenter.findUnique({ where: { id: centerId } });
    if (!center) return NextResponse.json({ error: "Center not found" }, { status: 404 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase(), passwordHash, role, centerId: centerId || null },
    select: { id: true, name: true, email: true, role: true, centerId: true },
  });

  // If role is MANAGER or COORDINATOR and centerId given, update center's manager/coordinator
  if (centerId) {
    if (role === "MANAGER") {
      await prisma.computerCenter.update({ where: { id: centerId }, data: { managerId: user.id } });
    } else if (role === "COORDINATOR") {
      await prisma.computerCenter.update({ where: { id: centerId }, data: { coordinatorId: user.id } });
    }
  }

  return NextResponse.json({ user }, { status: 201 });
}
