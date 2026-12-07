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
  const centers = await prisma.computerCenter.findMany({
    select: { id: true, name: true, code: true, walletBalance: true },
    orderBy: { name: "asc" },
  });
  const transactions = await prisma.walletTransaction.findMany({
    take: 20,
    orderBy: { createdAt: "desc" },
    include: { center: { select: { name: true } } },
  });
  return NextResponse.json({ centers, transactions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await requirePinUnlock())) {
    return NextResponse.json({ error: "PIN_REQUIRED" }, { status: 403 });
  }
  const { centerId, amount, note } = await req.json();
  const [txn] = await prisma.$transaction([
    prisma.walletTransaction.create({
      data: { centerId, amount, type: "RECHARGE", note },
    }),
    prisma.computerCenter.update({
      where: { id: centerId },
      data: { walletBalance: { increment: amount } },
    }),
  ]);
  await prisma.activityLog.create({
    data: {
      actorId: session.id,
      role: session.role,
      action: "WALLET_RECHARGED",
      entityType: "WalletTransaction",
      details: `Wallet recharged ₹${amount}`,
    },
  });
  return NextResponse.json(txn);
}
