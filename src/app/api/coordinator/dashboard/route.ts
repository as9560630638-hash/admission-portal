import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "COORDINATOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Coordinator can only see their assigned center(s)
  const assignedCenter = await prisma.computerCenter.findFirst({
    where: { coordinatorId: session.id },
    select: { id: true, name: true, code: true, city: true, state: true, status: true, walletBalance: true },
  });

  const centerId = assignedCenter?.id ?? null;

  const [totalAdmissions, pendingAdmissions, approvedAdmissions, totalCommission, pendingCommission] =
    await Promise.all([
      centerId ? prisma.studentAdmission.count({ where: { centerId } }) : Promise.resolve(0),
      centerId ? prisma.studentAdmission.count({ where: { centerId, status: "PENDING" } }) : Promise.resolve(0),
      centerId ? prisma.studentAdmission.count({ where: { centerId, status: "APPROVED" } }) : Promise.resolve(0),
      prisma.coordinatorCommission.aggregate({ where: { coordinatorId: session.id }, _sum: { amount: true } }),
      prisma.coordinatorCommission.aggregate({ where: { coordinatorId: session.id, status: "PENDING" }, _sum: { amount: true } }),
    ]);

  const recentAdmissions = centerId
    ? await prisma.studentAdmission.findMany({
        where: { centerId },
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

  return NextResponse.json({
    center: assignedCenter,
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
