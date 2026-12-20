import { getSession } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, getDashboardPath, getPublicUrl, getSessionCookieOptions, LEGACY_COOKIE_NAME, SESSION_COOKIE_NAME, type SessionUser,  } from "@/lib/auth";

// Hardcoded fallback for when DB is unavailable (Vercel SQLite edge case)
const DEMO_FALLBACK: Record<string, { id: string; name: string; role: string; centerId: string | null; password: string }> = {
  "admin@admissionportal.in":      { id: "demo-admin",      name: "Admin User",      role: "ADMIN",       centerId: null,              password: "Admin@123" },
  "manager@admissionportal.in":    { id: "demo-manager",    name: "Anjali Singh",    role: "MANAGER",     centerId: null,              password: "Manager@123" },
  "accountant@admissionportal.in": { id: "demo-accountant", name: "Suresh Gupta",    role: "ACCOUNTANT",  centerId: null,              password: "Accountant@123" },
  "abc@computercentre.in":         { id: "demo-center1",    name: "Ramesh Kumar",    role: "CENTER",      centerId: "demo-center1",    password: "Center@123" },
  "xyz@techinstitute.in":          { id: "demo-center2",    name: "Sita Devi",       role: "CENTER",      centerId: "demo-center2",    password: "Center@123" },
  "pqr@digitalacademy.in":         { id: "demo-center3",    name: "Mahesh Verma",    role: "CENTER",      centerId: "demo-center3",    password: "Center@123" },
  "coord1@admissionportal.in":     { id: "demo-coord1",     name: "Rajiv Nair",      role: "COORDINATOR", centerId: null,              password: "Coord@123" },
};

function redirectTo(req: NextRequest, path: string): NextResponse {
  return NextResponse.redirect(getPublicUrl(req, path));
}

export async function POST(req: NextRequest) {
  let email = "";
  let password = "";

  const contentType = req.headers.get("content-type") || "";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const text = await req.text();
    const params = new URLSearchParams(text);
    email = (params.get("email") || "").trim().toLowerCase();
    password = params.get("password") || "";
  } else {
    // JSON fallback
    try {
      const body = await req.json();
      email = (body.email || "").trim().toLowerCase();
      password = body.password || "";
    } catch {
      return redirectTo(req, "/?login=1&error=bad_request");
    }
  }

  if (!email || !password) {
    return redirectTo(req, "/?login=1&error=required");
  }

  let user: SessionUser | null = null;

  try {
    const dbUser = await prisma.user.findUnique({ where: { email } });
    if (dbUser) {
      const valid = await bcrypt.compare(password, dbUser.passwordHash);
      if (!valid) return redirectTo(req, `/?login=1&error=invalid&email=${encodeURIComponent(email)}`);
      user = { id: dbUser.id, name: dbUser.name, email: dbUser.email, role: dbUser.role, centerId: dbUser.centerId };
    }
  } catch {
    // DB unavailable — fall through to demo fallback
  }

  if (!user) {
    const fb = DEMO_FALLBACK[email];
    if (!fb || fb.password !== password) {
      return redirectTo(req, `/?login=1&error=invalid&email=${encodeURIComponent(email)}`);
    }
    user = { id: fb.id, name: fb.name, email, role: fb.role, centerId: fb.centerId };
  }

  const token = await createSessionToken(user);
  const dashboard = getDashboardPath(user.role);

  const res = NextResponse.redirect(getPublicUrl(req, dashboard), { status: 303 });
  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(undefined, req));
  res.cookies.set(LEGACY_COOKIE_NAME, "", getSessionCookieOptions(0, req)); // clear old cookie
  return res;
}
