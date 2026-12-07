import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [totalCenters, totalUniversities, totalColleges, settings, recentLogs, totalFees] = await Promise.all([
    prisma.computerCenter.count({ where: { status: "ACTIVE" } }),
    prisma.university.count({ where: { isActive: true } }),
    prisma.college.count({ where: { isActive: true } }),
    prisma.systemSetting.findUnique({ where: { id: "singleton" } }),
    prisma.activityLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { name: true } } },
    }),
    prisma.feeTransaction.aggregate({ _sum: { amount: true } }),
  ]);

  return NextResponse.json({
    totalCenters,
    totalUniversities,
    totalColleges,
    totalFees: totalFees._sum.amount || 0,
    settings,
    recentLogs,
  });
}
