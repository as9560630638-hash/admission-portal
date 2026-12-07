import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "COORDINATOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get ALL centers assigned to this coordinator
  const assignedCenters = await prisma.computerCenter.findMany({
    where: { coordinatorId: session.id },
    select: { id: true, name: true, code: true, city: true, state: true, status: true, walletBalance: true },
  });

  const centerIds = assignedCenters.map(c => c.id);
  const scope = centerIds.length > 0 ? { centerId: { in: centerIds } } : null;

  const [totalAdmissions, pendingAdmissions, approvedAdmissions, totalCommission, pendingCommission] =
    await Promise.all([
      scope ? prisma.studentAdmission.count({ where: scope }) : Promise.resolve(0),
      scope ? prisma.studentAdmission.count({ where: { ...scope, status: "PENDING" } }) : Promise.resolve(0),
      scope ? prisma.studentAdmission.count({ where: { ...scope, status: "APPROVED" } }) : Promise.resolve(0),
      prisma.coordinatorCommission.aggregate({ where: { coordinatorId: session.id }, _sum: { amount: true } }),
      prisma.coordinatorCommission.aggregate({ where: { coordinatorId: session.id, status: "PENDING" }, _sum: { amount: true } }),
    ]);

  const recentAdmissions = scope
    ? await prisma.studentAdmission.findMany({
        where: scope,
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          applicationNo: true,
          studentName: true,
          status: true,
          createdAt: true,
          course: { select: { name: true } },
        },
      })
    : [];

  // Return first center for backward compat (settings page, dashboard banner)
  const center = assignedCenters[0] ?? null;

  return NextResponse.json({
    center,
    centers: assignedCenters,
    stats: {
      totalAdmissions,
      pendingAdmissions,
      approvedAdmissions,
      totalCommission: totalCommission._sum.amount || 0,
      pendingCommission: pendingCommission._sum.amount || 0,
    },
    recentAdmissions,
  });
}
