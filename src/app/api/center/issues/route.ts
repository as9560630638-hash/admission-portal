import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const issues = await prisma.issueTicket.findMany({
    where: { centerId: session.centerId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(issues);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await req.json();
  const count = await prisma.issueTicket.count();
  const ticketNo = `IS-${1000 + count + 1}`;
  const issue = await prisma.issueTicket.create({
    data: { ...data, ticketNo, centerId: session.centerId },
  });
  return NextResponse.json(issue);
}
