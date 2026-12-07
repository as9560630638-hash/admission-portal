import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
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

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, remarks, rejectionReason } = body;

  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  if (status === "REJECTED" && (!rejectionReason || !rejectionReason.trim())) {
    return NextResponse.json(
      { error: "A rejection reason (rejectionReason) is mandatory when rejecting an admission." },
      { status: 400 }
    );
  }

  // Scope guard: center can only update its own admissions
  const admission = await prisma.studentAdmission.findUnique({
    where: { id },
    select: { centerId: true, applicationNo: true },
  });
  if (!admission) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (admission.centerId !== session.centerId) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const updated = await prisma.studentAdmission.update({
    where: { id },
    data: {
      status,
      remarks: remarks || null,
      ...(status === "REJECTED"
        ? { rejectionReason: rejectionReason.trim(), rejectedByRole: session.role, rejectedAt: new Date() }
        : {}),
    },
  });

  return NextResponse.json(updated);
}
