import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Collect ALL centers this manager is assigned to
  const [managerCenters, managerUser] = await Promise.all([
    prisma.computerCenter.findMany({ where: { managerId: session.id }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: session.id }, select: { centerId: true } }),
  ]);
  const ids = [...new Set([
    ...managerCenters.map(c => c.id),
    ...(managerUser?.centerId ? [managerUser.centerId] : []),
  ])];
  const scope = ids.length > 0 ? { centerId: { in: ids } } : {};

  const [newAdmissions, pending, rejected, docsPending, recent] = await Promise.all([
    prisma.studentAdmission.count({ where: { ...scope, status: "APPROVED" } }),
    prisma.studentAdmission.count({ where: { ...scope, status: "PENDING" } }),
    prisma.studentAdmission.count({ where: { ...scope, status: "REJECTED" } }),
    prisma.studentAdmission.count({ where: { ...scope, docsStatus: { not: "VERIFIED" } } }),
    prisma.studentAdmission.findMany({
      where: scope,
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
