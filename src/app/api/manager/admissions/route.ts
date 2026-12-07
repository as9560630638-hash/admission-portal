import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  // Per-center scoping: collect ALL centers this manager owns
  const [managerCenters, managerUser] = await Promise.all([
    prisma.computerCenter.findMany({ where: { managerId: session.id }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: session.id }, select: { centerId: true } }),
  ]);
  const allowedCenterIds = [...new Set([
    ...managerCenters.map(c => c.id),
    ...(managerUser?.centerId ? [managerUser.centerId] : []),
  ])];

  const admissions = await prisma.studentAdmission.findMany({
    where: {
      ...(allowedCenterIds.length > 0 ? { centerId: { in: allowedCenterIds } } : {}),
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

  const body = await req.json();

  // Build synced studentName from first+last if provided
  const firstName = (body.firstName || "").trim();
  const lastName = (body.lastName || "").trim();
  const studentName = firstName && lastName ? `${firstName} ${lastName}` : (body.studentName || "").trim();

  if (!studentName) {
    return NextResponse.json({ error: "Student name is required" }, { status: 400 });
  }
  if (!body.phone) {
    return NextResponse.json({ error: "Phone is required" }, { status: 400 });
  }
  if (!body.courseId) {
    return NextResponse.json({ error: "Course is required" }, { status: 400 });
  }

  // Aadhar validation: 12-digit if provided
  if (body.aadharNo && !/^\d{12}$/.test(body.aadharNo.replace(/\s/g, ""))) {
    return NextResponse.json({ error: "Aadhar number must be 12 digits" }, { status: 400 });
  }

  // Per-center scoping: use first assigned center (or user.centerId), never trust client
  const [firstCenter, admUser] = await Promise.all([
    prisma.computerCenter.findFirst({ where: { managerId: session.id }, orderBy: { createdAt: "asc" } }),
    prisma.user.findUnique({ where: { id: session.id }, select: { centerId: true } }),
  ]);
  const resolvedCenterId = firstCenter?.id ?? admUser?.centerId ?? null;

  const count = await prisma.studentAdmission.count();
  const applicationNo = `AP${new Date().getFullYear()}${String(count + 1).padStart(4, "0")}`;

  const admission = await prisma.studentAdmission.create({
    data: {
      applicationNo,
      studentName,
      firstName,
      lastName,
      fatherName: body.fatherName || "",
      motherName: body.motherName || "",
      guardianName: body.guardianName || body.fatherName || "",
      guardianPhone: body.guardianPhone || null,
      phone: body.phone,
      alternatePhone: body.alternatePhone || null,
      email: body.email || null,
      alternateEmail: body.alternateEmail || null,
      aadharNo: body.aadharNo || null,
      apaarId: body.apaarId || null,
      debId: body.debId || null,
      address: body.address || "",
      city: body.city || "",
      state: body.state || "",
      centerId: resolvedCenterId,
      collegeId: body.collegeId || null,
      universityId: body.universityId || null,
      boardId: body.boardId || null,
      courseId: body.courseId,
      timelineId: body.timelineId || null,
      totalFee: body.totalFee || 0,
      paidFee: 0,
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
      details: `${applicationNo} - ${studentName} admitted`,
    },
  });

  return NextResponse.json(admission, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, remarks, rejectionReason } = body;

  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  // Mandatory rejection reason
  if (status === "REJECTED" && (!rejectionReason || !rejectionReason.trim())) {
    return NextResponse.json(
      { error: "A rejection reason (rejectionReason) is mandatory when rejecting an admission." },
      { status: 400 }
    );
  }

  // Scope guard: manager can only update admissions for any of their centers
  const admission = await prisma.studentAdmission.findUnique({ where: { id }, select: { centerId: true, applicationNo: true } });
  if (!admission) return NextResponse.json({ error: "Admission not found" }, { status: 404 });

  const [putCenters, putUser] = await Promise.all([
    prisma.computerCenter.findMany({ where: { managerId: session.id }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: session.id }, select: { centerId: true } }),
  ]);
  const putAllowedIds = [...new Set([
    ...putCenters.map(c => c.id),
    ...(putUser?.centerId ? [putUser.centerId] : []),
  ])];

  if (putAllowedIds.length > 0 && !putAllowedIds.includes(admission.centerId!)) {
    return NextResponse.json({ error: "Access denied to this admission" }, { status: 403 });
  }

  const updated = await prisma.studentAdmission.update({
    where: { id },
    data: {
      status,
      remarks: remarks || null,
      ...(status === "REJECTED"
        ? {
            rejectionReason: rejectionReason.trim(),
            rejectedByRole: session.role,
            rejectedAt: new Date(),
          }
        : {}),
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: `ADMISSION_${status}`,
      entityType: "StudentAdmission",
      details: `${admission.applicationNo} ${status.toLowerCase()}${status === "REJECTED" ? ` — ${rejectionReason.trim()}` : ""}`,
    },
  });

  return NextResponse.json(updated);
}
