import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const universities = await prisma.university.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { courses: true, admissions: true } } },
  });
  return NextResponse.json(universities);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await req.json();
  const university = await prisma.university.create({ data });
  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "CREATED_UNIVERSITY",
      entityType: "University",
      details: `${university.name} added`,
    },
  });
  return NextResponse.json(university);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, ...data } = await req.json();
  const university = await prisma.university.update({ where: { id }, data });
  return NextResponse.json(university);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await req.json();
  await prisma.university.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
