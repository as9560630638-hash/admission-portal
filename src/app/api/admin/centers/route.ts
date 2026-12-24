import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const centers = await prisma.computerCenter.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { admissions: true, courses: true, issues: true } },
      manager: { select: { id: true, name: true, email: true } },
      coordinator: { select: { id: true, name: true, email: true } },
    },
  });
  return NextResponse.json(centers);
}

async function validateManagerCoordinator(managerId?: string | null, coordinatorId?: string | null) {
  if (managerId) {
    const mgr = await prisma.user.findUnique({ where: { id: managerId }, select: { role: true } });
    if (!mgr) return "Manager user not found";
    if (mgr.role !== "MANAGER") return "Assigned manager must have MANAGER role";
  }
  if (coordinatorId) {
    const coord = await prisma.user.findUnique({ where: { id: coordinatorId }, select: { role: true } });
    if (!coord) return "Coordinator user not found";
    if (coord.role !== "COORDINATOR") return "Assigned coordinator must have COORDINATOR role";
  }
  return null;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { password, managerId, coordinatorId, ...centerData } = await req.json();

  if (!managerId) return NextResponse.json({ error: "A Manager must be assigned before creating a center." }, { status: 400 });
  if (!coordinatorId) return NextResponse.json({ error: "A Coordinator must be assigned before creating a center." }, { status: 400 });

  const roleErr = await validateManagerCoordinator(managerId, coordinatorId);
  if (roleErr) return NextResponse.json({ error: roleErr }, { status: 400 });

  const center = await prisma.computerCenter.create({
    data: { ...centerData, managerId: managerId || null, coordinatorId: coordinatorId || null },
  });
  if (password) {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        name: center.contactPerson || center.name,
        email: center.email,
        passwordHash,
        role: "CENTER",
        centerId: center.id,
      },
    });
  }
  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "CREATED_CENTER",
      entityType: "ComputerCenter",
      details: `${center.name} registered`,
    },
  });
  return NextResponse.json(center);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, managerId, coordinatorId, ...data } = await req.json();

  const roleErr = await validateManagerCoordinator(managerId, coordinatorId);
  if (roleErr) return NextResponse.json({ error: roleErr }, { status: 400 });

  const center = await prisma.computerCenter.update({
    where: { id },
    data: { ...data, managerId: managerId ?? undefined, coordinatorId: coordinatorId ?? undefined },
  });
  return NextResponse.json(center);
}
