import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const categories = await prisma.courseCategory.findMany({
    include: { subcategories: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, description, parentId, categoryId, subcategory } = body;

  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  // Support both parentId (legacy) and categoryId (new) for subcategory creation
  const parentCategoryId = parentId || categoryId;

  if (subcategory || parentCategoryId) {
    if (!parentCategoryId) return NextResponse.json({ error: "categoryId is required for subcategory" }, { status: 400 });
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
