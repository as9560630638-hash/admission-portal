import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const centerId = searchParams.get("centerId");
  const collegeId = searchParams.get("collegeId");
  const universityId = searchParams.get("universityId");

  const courses = await prisma.course.findMany({
    where: {
      isActive: true,
      ...(centerId ? { centerId } : {}),
      ...(collegeId ? { collegeId } : {}),
      ...(universityId ? { universityId } : {}),
    },
  });
  return NextResponse.json(courses);
}
