import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/session";
import { PIN_UNLOCK_COOKIE, verifyPinUnlockToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requirePinUnlock(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(PIN_UNLOCK_COOKIE)?.value;
  return verifyPinUnlockToken(token);
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      courseCategory: { select: { name: true } },
      courseSubcategory: { select: { name: true } },
      timelines: { orderBy: { durationMonths: "asc" } },
    },
  });
  return NextResponse.json(courses);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }
  const body = await req.json();
  const { name, category, categoryId, subcategoryId, duration, baseFee, centerId, timelines } = body;
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  const course = await prisma.course.create({
    data: {
      name,
      category: category || "General",
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      duration: duration || "1 Year",
      baseFee: parseFloat(baseFee) || 0,
      centerId: centerId || null,
    },
  });

  // Create timelines if provided
  if (Array.isArray(timelines) && timelines.length > 0) {
    await prisma.courseTimeline.createMany({
      data: timelines.map((t: { label: string; durationMonths: number; billingMode: string; totalFee: number; semesterFee?: number; yearFee?: number }) => ({
        courseId: course.id,
        label: t.label,
        durationMonths: parseInt(String(t.durationMonths)) || 12,
        billingMode: t.billingMode || "YEAR_WISE",
        totalFee: parseFloat(String(t.totalFee)) || 0,
        semesterFee: t.semesterFee ? parseFloat(String(t.semesterFee)) : null,
        yearFee: t.yearFee ? parseFloat(String(t.yearFee)) : null,
      })),
    });
  }

  const result = await prisma.course.findUnique({
    where: { id: course.id },
    include: { timelines: true },
  });

  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "COURSE_CREATED",
      entityType: "Course",
      details: `${name} created`,
    },
  });

  return NextResponse.json(result, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }
  const { id, timelines, ...data } = await req.json();
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  // Atomic: update course fields + replace all timelines in one transaction
  const result = await prisma.$transaction(async (tx) => {
    const course = await tx.course.update({
      where: { id },
      data: {
        name: data.name,
        category: data.category,
        categoryId: data.categoryId ?? null,
        subcategoryId: data.subcategoryId ?? null,
        duration: data.duration,
        baseFee: data.baseFee != null ? parseFloat(String(data.baseFee)) : undefined,
        centerId: data.centerId ?? null,
        isActive: data.isActive,
      },
    });

    if (Array.isArray(timelines)) {
      // Delete existing timelines, re-create from request
      await tx.courseTimeline.deleteMany({ where: { courseId: id } });
      if (timelines.length > 0) {
        await tx.courseTimeline.createMany({
          data: timelines.map((t: { label: string; durationMonths: number; billingMode: string; totalFee: number; semesterFee?: number; yearFee?: number; isActive?: boolean }) => ({
            courseId: id,
            label: t.label,
            durationMonths: parseInt(String(t.durationMonths)) || 12,
            billingMode: t.billingMode || "YEAR_WISE",
            totalFee: parseFloat(String(t.totalFee)) || 0,
            semesterFee: t.semesterFee != null ? parseFloat(String(t.semesterFee)) : null,
            yearFee: t.yearFee != null ? parseFloat(String(t.yearFee)) : null,
            isActive: t.isActive ?? true,
          })),
        });
      }
    }

    return tx.course.findUnique({
      where: { id },
      include: {
        courseCategory: { select: { name: true } },
        courseSubcategory: { select: { name: true } },
        timelines: { orderBy: { durationMonths: "asc" } },
      },
    });
  });

  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "COURSE_UPDATED",
      entityType: "Course",
      details: `${data.name ?? id} updated`,
    },
  });

  return NextResponse.json(result);
}
