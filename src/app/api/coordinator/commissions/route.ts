import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "COORDINATOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const commissions = await prisma.coordinatorCommission.findMany({
    where: { coordinatorId: session.id },
    orderBy: { createdAt: "desc" },
    include: {
      center: { select: { name: true, code: true } },
      admission: { select: { applicationNo: true, studentName: true } },
    },
  });

  return NextResponse.json({ commissions });
}
