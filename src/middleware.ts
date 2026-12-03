import { NextRequest, NextResponse } from "next/server";

const BYPASS: Record<string, object> = {
  "/admin":      { id: "bypass:ADMIN",      name: "Admin User",      email: "admin@portal.local",      role: "ADMIN" },
  "/manager":    { id: "bypass:MANAGER",    name: "Manager User",    email: "manager@portal.local",    role: "MANAGER" },
  "/accountant": { id: "bypass:ACCOUNTANT", name: "Accountant User", email: "accountant@portal.local", role: "ACCOUNTANT" },
  "/center":     { id: "bypass:CENTER",     name: "Centre User",     email: "center@portal.local",     role: "CENTER", centerId: "bypass" },
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const prefix = Object.keys(BYPASS).find(p => pathname === p || pathname.startsWith(p + "/"));
  if (!prefix) return NextResponse.next();

  const cookie = Buffer.from(JSON.stringify(BYPASS[prefix])).toString("base64");
  const res = NextResponse.next();
  res.cookies.set("session", cookie, { path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/manager/:path*", "/accountant/:path*", "/center/:path*"],
};
