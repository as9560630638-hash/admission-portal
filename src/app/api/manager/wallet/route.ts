import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Collect all centers this manager is responsible for
  const [managerCenters, managerUser] = await Promise.all([
    prisma.computerCenter.findMany({ where: { managerId: session.id }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: session.id }, select: { centerId: true } }),
  ]);
  const allowedIds = [...new Set([
    ...managerCenters.map(c => c.id),
    ...(managerUser?.centerId ? [managerUser.centerId] : []),
  ])];

  if (allowedIds.length === 0) {
    return NextResponse.json({ centers: [], transactions: [] });
  }

  const [centers, transactions] = await Promise.all([
    prisma.computerCenter.findMany({
      where: { id: { in: allowedIds } },
      select: { id: true, name: true, code: true, walletBalance: true, status: true },
      orderBy: { name: "asc" },
    }),
    prisma.walletTransaction.findMany({
      where: { centerId: { in: allowedIds } },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { center: { select: { name: true, code: true } } },
    }),
  ]);

  return NextResponse.json({ centers, transactions });
}
