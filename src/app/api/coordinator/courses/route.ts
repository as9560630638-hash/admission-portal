import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "COORDINATOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const centers = await prisma.computerCenter.findMany({
    where: { coordinatorId: session.id },
    select: { id: true, name: true },
  });
  const centerIds = centers.map(c => c.id);

  const courses = await prisma.course.findMany({
    where: { centerId: { in: centerIds }, isActive: true },
    include: {
      courseCategory: { select: { name: true } },
      timelines: { where: { isActive: true }, orderBy: { durationMonths: "asc" } },
      center: { select: { name: true, code: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(courses);
}
