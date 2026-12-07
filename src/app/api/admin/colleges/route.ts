import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const colleges = await prisma.college.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { courses: true, admissions: true } } },
  });
  return NextResponse.json(colleges);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await req.json();
  const college = await prisma.college.create({ data });
  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "CREATED_COLLEGE",
      entityType: "College",
      details: `${college.name} added`,
    },
  });
  return NextResponse.json(college);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, ...data } = await req.json();
  const college = await prisma.college.update({ where: { id }, data });
  return NextResponse.json(college);
}
