import { NextRequest, NextResponse } from "next/server";
import { login, createSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const user = await login(email, password);
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  const cookie = createSessionCookie(user);
  const res = NextResponse.json({ success: true, role: user.role });
  res.cookies.set("session", cookie, {
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
  });
  return res;
}
