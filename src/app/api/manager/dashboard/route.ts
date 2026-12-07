import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [newAdmissions, pending, rejected, docsPending, recent] = await Promise.all([
    prisma.studentAdmission.count({ where: { status: "APPROVED" } }),
    prisma.studentAdmission.count({ where: { status: "PENDING" } }),
    prisma.studentAdmission.count({ where: { status: "REJECTED" } }),
    prisma.studentAdmission.count({ where: { docsStatus: { not: "VERIFIED" } } }),
    prisma.studentAdmission.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { name: true } },
        center: { select: { name: true } },
        college: { select: { name: true } },
        university: { select: { name: true } },
      },
    }),
  ]);

  return NextResponse.json({ newAdmissions, pending, rejected, docsPending, recent });
}
