import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "COORDINATOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const center = await prisma.computerCenter.findFirst({ where: { coordinatorId: session.id } });
  if (!center) {
    return NextResponse.json({ admissions: [] });
  }

  const admissions = await prisma.studentAdmission.findMany({
    where: { centerId: center.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      applicationNo: true,
      studentName: true,
      phone: true,
      status: true,
      rejectionReason: true,
      createdAt: true,
      course: { select: { name: true } },
    },
  });

  return NextResponse.json({ admissions });
}
