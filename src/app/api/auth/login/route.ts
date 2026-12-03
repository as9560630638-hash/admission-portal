import { NextRequest, NextResponse } from "next/server";
import { createSessionCookie } from "@/lib/auth";

const DEMO_USERS: Record<string, { name: string; role: string; centerId?: string }> = {
  "admin@admissionportal.in":      { name: "Admin User",       role: "ADMIN" },
  "manager@admissionportal.in":    { name: "Manager User",     role: "MANAGER" },
  "accountant@admissionportal.in": { name: "Accountant User",  role: "ACCOUNTANT" },
  "abc@computercentre.in":         { name: "Centre User",      role: "CENTER", centerId: "demo-center" },
};

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  const demo = DEMO_USERS[email?.toLowerCase?.()];
  if (!demo) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  const user = { id: `bypass:${demo.role}`, name: demo.name, email, role: demo.role, centerId: demo.centerId ?? null };
  const cookie = createSessionCookie(user);
  const res = NextResponse.json({ success: true, role: demo.role });
  res.cookies.set("session", cookie, { path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
  return res;
}
