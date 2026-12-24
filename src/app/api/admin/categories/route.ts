import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { PIN_UNLOCK_COOKIE, verifyPinUnlockToken } from "@/lib/auth";

async function requirePinUnlock(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(PIN_UNLOCK_COOKIE)?.value;
  return verifyPinUnlockToken(token);
}

// GET — read-only, no PIN needed
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await prisma.courseCategory.findMany({
    include: { subcategories: { orderBy: { name: "asc" } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(categories);
}

// POST — create category or subcategory (PIN required)
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }

  const body = await req.json();
  const { name, description, parentId, categoryId, subcategory } = body;

  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  const parentCategoryId = parentId || categoryId;

  if (subcategory || parentCategoryId) {
    if (!parentCategoryId) {
      return NextResponse.json({ error: "categoryId is required for subcategory" }, { status: 400 });
    }
    const parent = await prisma.courseCategory.findUnique({ where: { id: parentCategoryId } });
    if (!parent) return NextResponse.json({ error: "Parent category not found" }, { status: 404 });

    const sub = await prisma.courseSubcategory.create({
      data: { name, description: description || null, categoryId: parentCategoryId },
    });
    return NextResponse.json(sub, { status: 201 });
  }

  const category = await prisma.courseCategory.create({
    data: { name, description: description || null },
  });
  return NextResponse.json(category, { status: 201 });
}

// PUT — edit category or subcategory (PIN required)
export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }

  const body = await req.json();
  const { id, type, name, description, isActive } = body;
  // type: "category" | "subcategory"
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  if (type === "subcategory") {
    const sub = await prisma.courseSubcategory.update({
      where: { id },
      data: {
        ...(name != null ? { name } : {}),
        ...(description != null ? { description } : {}),
        ...(isActive != null ? { isActive } : {}),
      },
    });
    return NextResponse.json(sub);
  }

  const category = await prisma.courseCategory.update({
    where: { id },
    data: {
      ...(name != null ? { name } : {}),
      ...(description != null ? { description } : {}),
      ...(isActive != null ? { isActive } : {}),
    },
  });
  return NextResponse.json(category);
}

// DELETE — remove category or subcategory (PIN required)
export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type"); // "category" | "subcategory"
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  if (type === "subcategory") {
    // Unlink courses from this subcategory first
    await prisma.course.updateMany({ where: { subcategoryId: id }, data: { subcategoryId: null } });
    await prisma.discount.deleteMany({ where: { subcategoryId: id } });
    await prisma.courseSubcategory.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  }

  // Category: unlink courses + subcategories first
  await prisma.course.updateMany({ where: { categoryId: id }, data: { categoryId: null, subcategoryId: null } });
  await prisma.discount.deleteMany({ where: { categoryId: id } });
  // Subcategories cascade-delete via schema? No explicit onDelete, so delete manually
  const subs = await prisma.courseSubcategory.findMany({ where: { categoryId: id }, select: { id: true } });
  for (const s of subs) {
    await prisma.course.updateMany({ where: { subcategoryId: s.id }, data: { subcategoryId: null } });
    await prisma.discount.deleteMany({ where: { subcategoryId: s.id } });
  }
  await prisma.courseSubcategory.deleteMany({ where: { categoryId: id } });
  await prisma.courseCategory.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
