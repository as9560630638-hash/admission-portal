import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const center = await prisma.computerCenter.findUnique({
    where: { id: session.centerId },
    include: {
      manager: { select: { id: true, name: true, email: true } },
      coordinator: { select: { id: true, name: true, email: true } },
    },
  });
  return NextResponse.json(center);
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "CENTER" || !session.centerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, address, city, state, phone, email, contactPerson } = await req.json();

  const center = await prisma.computerCenter.update({
    where: { id: session.centerId },
    data: {
      ...(name ? { name } : {}),
      ...(address ? { address } : {}),
      ...(city ? { city } : {}),
      ...(state ? { state } : {}),
      ...(phone ? { phone } : {}),
      ...(email ? { email } : {}),
      ...(contactPerson !== undefined ? { contactPerson } : {}),
    },
  });

  return NextResponse.json(center);
}
