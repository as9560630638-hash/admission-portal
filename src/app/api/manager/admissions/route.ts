import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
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
    include: {
      course: { select: { name: true, baseFee: true } },
      center: { select: { name: true, code: true } },
      college: { select: { name: true } },
      university: { select: { name: true } },
      documents: true,
    },
  });
  return NextResponse.json(admissions);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await req.json();

  const count = await prisma.studentAdmission.count();
  const applicationNo = `AP${new Date().getFullYear()}${String(count + 1).padStart(3, "0")}`;

  const admission = await prisma.studentAdmission.create({
    data: {
      ...data,
      applicationNo,
      createdById: session.id,
    },
  });

  const docTypes = ["ID Proof", "Photo", "Marksheet", "Birth Certificate"];
  await prisma.documentItem.createMany({
    data: docTypes.map((dt) => ({ admissionId: admission.id, docType: dt, status: "PENDING" })),
  });

  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "ADMISSION_CREATED",
      entityType: "StudentAdmission",
      details: `${applicationNo} - ${data.studentName} admitted`,
    },
  });

  return NextResponse.json(admission);
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, status, remarks } = await req.json();
  const admission = await prisma.studentAdmission.update({
    where: { id },
    data: { status, remarks },
  });
  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: `ADMISSION_${status}`,
      entityType: "StudentAdmission",
      details: `${admission.applicationNo} ${status.toLowerCase()}`,
    },
  });
  return NextResponse.json(admission);
}
