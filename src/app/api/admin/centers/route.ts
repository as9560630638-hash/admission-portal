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

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { password, ...centerData } = await req.json();
  const center = await prisma.computerCenter.create({ data: centerData });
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
  const { id, ...data } = await req.json();
  const center = await prisma.computerCenter.update({ where: { id }, data });
  return NextResponse.json(center);
}
