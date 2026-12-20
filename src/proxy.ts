import { NextRequest, NextResponse } from "next/server";
import {
  getDashboardPath,
  getPublicUrl,
  getSessionCookieOptions,
  getSessionFromRequest,
  LEGACY_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

const ROUTE_ROLE_MAP: Array<{ prefix: string; role: string }> = [
  { prefix: "/admin", role: "ADMIN" },
  { prefix: "/manager", role: "MANAGER" },
  { prefix: "/accountant", role: "ACCOUNTANT" },
  { prefix: "/center", role: "CENTER" },
  { prefix: "/coordinator", role: "COORDINATOR" },
];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const matched = ROUTE_ROLE_MAP.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(entry.prefix + "/")
  );

  if (!matched) {
    return NextResponse.next();
  }

  const user = await getSessionFromRequest(req);

  if (!user) {
    const loginUrl = getPublicUrl(req, "/");
    loginUrl.searchParams.set("login", "1");
    loginUrl.searchParams.set("from", pathname);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0, req));
    res.cookies.set(LEGACY_COOKIE_NAME, "", getSessionCookieOptions(0, req));
    return res;
  }

  if (user.role.toUpperCase() !== matched.role) {
    const ownDashboard = getDashboardPath(user.role);
    return NextResponse.redirect(getPublicUrl(req, ownDashboard));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/manager/:path*",
    "/accountant/:path*",
    "/center/:path*",
    "/coordinator/:path*",
  ],
};
