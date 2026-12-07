import { getSession } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPinUnlockToken, PIN_UNLOCK_COOKIE } from "@/lib/auth";
import { cookies } from "next/headers";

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

  const discounts = await prisma.discount.findMany({
    include: { category: true, subcategory: true, course: true, timeline: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ discounts });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "Secondary PIN required", requirePin: true }, { status: 403 });
  }

  const body = await req.json();
  const { name, scope, type, value, categoryId, subcategoryId, courseId, timelineId, validFrom, validUntil } = body;

  if (!name || !scope || !type || value == null) {
    return NextResponse.json({ error: "name, scope, type and value are required" }, { status: 400 });
  }

  const discount = await prisma.discount.create({
    data: {
      name,
      scope,
      type,
      value: parseFloat(value),
      categoryId: categoryId || null,
      subcategoryId: subcategoryId || null,
      courseId: courseId || null,
      timelineId: timelineId || null,
      validFrom: validFrom ? new Date(validFrom) : null,
      validUntil: validUntil ? new Date(validUntil) : null,
    },
  });
  return NextResponse.json({ discount }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "Secondary PIN required", requirePin: true }, { status: 403 });
  }

  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const discount = await prisma.discount.update({
    where: { id },
    data: { ...updates, value: updates.value != null ? parseFloat(updates.value) : undefined },
  });
  return NextResponse.json({ discount });
}
