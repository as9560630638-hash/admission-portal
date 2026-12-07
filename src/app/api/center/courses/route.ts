import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const courses = await prisma.course.findMany({
    where: { centerId: session.centerId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(courses);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await req.json();
  const course = await prisma.course.create({
    data: { ...data, centerId: session.centerId },
  });
  return NextResponse.json(course);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, ...data } = await req.json();
  const existing = await prisma.course.findFirst({
    where: { id, centerId: session.centerId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const course = await prisma.course.update({ where: { id }, data });
  return NextResponse.json(course);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await req.json();
  const existing = await prisma.course.findFirst({
    where: { id, centerId: session.centerId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.course.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
