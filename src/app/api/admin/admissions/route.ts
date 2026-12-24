import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const admissions = await prisma.studentAdmission.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(search
        ? {
            OR: [
              { studentName: { contains: search } },
              { applicationNo: { contains: search } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      applicationNo: true,
      studentName: true,
      phone: true,
      status: true,
      rejectionReason: true,
      rejectedByRole: true,
      rejectedAt: true,
      totalFee: true,
      paidFee: true,
      createdAt: true,
      course: { select: { name: true } },
      center: { select: { name: true, code: true } },
    },
  });

  return NextResponse.json(admissions);
}
