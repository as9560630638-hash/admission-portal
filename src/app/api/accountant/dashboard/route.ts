import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ACCOUNTANT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [totalStudents, paidFee, totalFee, centers] = await Promise.all([
    prisma.studentAdmission.count({ where: { status: "APPROVED" } }),
    prisma.studentAdmission.aggregate({ _sum: { paidFee: true } }),
    prisma.studentAdmission.aggregate({ _sum: { totalFee: true } }),
    prisma.computerCenter.findMany({
      where: { status: "ACTIVE" },
      include: {
        _count: { select: { admissions: true } },
        admissions: {
          where: { status: "APPROVED" },
          select: { totalFee: true, paidFee: true },
        },
      },
    }),
  ]);

  const semData = await prisma.feeTransaction.groupBy({
    by: ["semester"],
    _sum: { amount: true },
    orderBy: { semester: "asc" },
  });

  const paidTotal = paidFee._sum.paidFee || 0;
  const totalFeeTotal = totalFee._sum.totalFee || 0;
  const pendingFee = totalFeeTotal - paidTotal;

  return NextResponse.json({
    totalStudents,
    paidFee: paidTotal,
    pendingFee,
    totalFee: totalFeeTotal,
    semData,
    centers: centers.map((c) => ({
      id: c.id,
      name: c.name,
      students: c._count.admissions,
      paidPct: c.admissions.length > 0
        ? Math.round(
            (c.admissions.reduce((a, s) => a + s.paidFee, 0) /
              c.admissions.reduce((a, s) => a + s.totalFee, 0)) *
              100
          )
        : 0,
    })),
  });
}
