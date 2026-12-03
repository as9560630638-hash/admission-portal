import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const admissions = await prisma.studentAdmission.findMany({
    where: {
      centerId: session.centerId,
      ...(status && status !== "ALL" ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      course: { select: { name: true } },
      documents: true,
      feeTransactions: true,
    },
  });
  return NextResponse.json(admissions);
}
