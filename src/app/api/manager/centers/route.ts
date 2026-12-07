import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [managerCenters, managerUser] = await Promise.all([
    prisma.computerCenter.findMany({
      where: { managerId: session.id },
      select: { id: true, name: true, code: true, city: true, state: true, status: true },
    }),
    prisma.user.findUnique({ where: { id: session.id }, select: { centerId: true } }),
  ]);

  const seen = new Set(managerCenters.map(c => c.id));
  if (managerUser?.centerId && !seen.has(managerUser.centerId)) {
    const extra = await prisma.computerCenter.findUnique({
      where: { id: managerUser.centerId },
      select: { id: true, name: true, code: true, city: true, state: true, status: true },
    });
    if (extra) managerCenters.push(extra);
  }

  return NextResponse.json(managerCenters);
}
