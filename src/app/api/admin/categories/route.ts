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
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, description, parentId } = body;

  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  if (parentId) {
    // Creating a subcategory
    const sub = await prisma.courseSubcategory.create({
      data: { name, description: description || null, categoryId: parentId },
    });
    return NextResponse.json({ subcategory: sub }, { status: 201 });
  }

  const category = await prisma.courseCategory.create({
    data: { name, description: description || null },
  });
  return NextResponse.json({ category }, { status: 201 });
}
