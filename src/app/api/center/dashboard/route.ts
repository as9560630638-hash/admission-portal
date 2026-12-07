import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cid = session.centerId;

  const [totalAdmissions, activeStudents, openIssues, pendingDocs, issues] = await Promise.all([
    prisma.studentAdmission.count({ where: { centerId: cid } }),
    prisma.studentAdmission.count({ where: { centerId: cid, status: "APPROVED" } }),
    prisma.issueTicket.count({ where: { centerId: cid, status: { not: "RESOLVED" } } }),
    prisma.studentAdmission.count({ where: { centerId: cid, docsStatus: { not: "VERIFIED" } } }),
    prisma.issueTicket.findMany({
      where: { centerId: cid },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const statusBreakdown = await prisma.studentAdmission.groupBy({
    by: ["status"],
    where: { centerId: cid },
    _count: { status: true },
  });

  return NextResponse.json({
    totalAdmissions,
    activeStudents,
    openIssues,
    pendingDocs,
    issues,
    statusBreakdown,
  });
}
