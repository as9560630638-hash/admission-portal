import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ACCOUNTANT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const centerId = searchParams.get("centerId");

  const admissions = await prisma.studentAdmission.findMany({
    where: {
      status: "APPROVED",
      ...(centerId ? { centerId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      course: { select: { name: true } },
      center: { select: { name: true } },
      feeTransactions: { orderBy: { paidAt: "desc" } },
    },
  });
  return NextResponse.json(admissions);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ACCOUNTANT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { admissionId, amount, paymentMode, referenceNo, semester } = await req.json();

  const [txn] = await prisma.$transaction([
    prisma.feeTransaction.create({
      data: {
        admissionId,
        amount,
        paymentMode,
        referenceNo,
        semester,
        recordedById: session.id,
      },
    }),
    prisma.studentAdmission.update({
      where: { id: admissionId },
      data: { paidFee: { increment: amount } },
    }),
  ]);

  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "FEE_RECORDED",
      entityType: "FeeTransaction",
      details: `₹${amount} recorded via ${paymentMode}`,
    },
  });

  return NextResponse.json(txn);
}
