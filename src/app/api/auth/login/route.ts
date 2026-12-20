import { getSession } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, getDashboardPath, getSessionCookieOptions, LEGACY_COOKIE_NAME, SESSION_COOKIE_NAME, type SessionUser,  } from "@/lib/auth";

const DEMO_FALLBACK_USERS: Record<string, SessionUser & { password: string }> = {
  "admin@admissionportal.in": {
    id: "cmx07ahjo0009ohus3feb8jh5",
    name: "Admin User",
    email: "admin@admissionportal.in",
    role: "ADMIN",
    centerId: null,
    password: "Admin@123",
  },
  "manager@admissionportal.in": {
    id: "cmx07ahmy000aohusqfkkkqd5",
    name: "Anjali Singh",
    email: "manager@admissionportal.in",
    role: "MANAGER",
    centerId: null,
    password: "Manager@123",
  },
  "accountant@admissionportal.in": {
    id: "cmx07ahqj000bohus0dpo18t4",
    name: "Suresh Gupta",
    email: "accountant@admissionportal.in",
    role: "ACCOUNTANT",
    centerId: null,
    password: "Accountant@123",
  },
  "abc@computercentre.in": {
    id: "cmx07ahtv000dohusq8ce766w",
    name: "Ramesh Kumar",
    email: "abc@computercentre.in",
    role: "CENTER",
    centerId: "cmx07ahf70005ohusc526jnmq",
    password: "Center@123",
  },
  "xyz@techinstitute.in": {
    id: "cmx07ahwz000fohus3kbqswyu",
    name: "Sita Devi",
    email: "xyz@techinstitute.in",
    role: "CENTER",
    centerId: "cmx07ahfh0006ohusb26hl18i",
    password: "Center@123",
  },
  "pqr@digitalacademy.in": {
    id: "cmx07ai06000hohuszqqthiro",
    name: "Mahesh Verma",
    email: "pqr@digitalacademy.in",
    role: "CENTER",
    centerId: "cmx07ahfq0007ohusqhf5uxc0",
    password: "Center@123",
  },
};

export async function POST(req: NextRequest) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  let authenticatedUser: SessionUser | null = null;
  let dbUnavailable = false;

  try {
    const dbUser = await prisma.user.findUnique({ where: { email } });
    if (dbUser) {
      const passwordValid = await bcrypt.compare(password, dbUser.passwordHash);
      if (!passwordValid) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }
      authenticatedUser = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        centerId: dbUser.centerId,
      };
    }
  } catch (err) {
    console.error("[auth/login] Prisma lookup error:", err);
    dbUnavailable = true;
  }

  // Fallback only if user wasn't found via DB failure (still enforces exact password match)
  if (!authenticatedUser && dbUnavailable) {
    const fallback = DEMO_FALLBACK_USERS[email];
    if (fallback && fallback.password === password) {
      authenticatedUser = {
        id: fallback.id,
        name: fallback.name,
        email: fallback.email,
        role: fallback.role,
        centerId: fallback.centerId,
      };
    }
  }

  if (!authenticatedUser) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const token = await createSessionToken(authenticatedUser);
  const redirectTo = getDashboardPath(authenticatedUser.role);

  const res = NextResponse.json({
    success: true,
    role: authenticatedUser.role,
    redirectTo,
    user: authenticatedUser,
  });

  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(undefined, req));
  res.cookies.set(LEGACY_COOKIE_NAME, "", getSessionCookieOptions(0, req));
  return res;
}
