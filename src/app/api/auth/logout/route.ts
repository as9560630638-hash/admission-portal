import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { getPublicUrl, getSessionCookieOptions, LEGACY_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/auth";

function clearCookies(res: NextResponse, req?: Request) {
  res.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0, req));
  res.cookies.set(LEGACY_COOKIE_NAME, "", getSessionCookieOptions(0, req));
  return res;
}

export async function POST(req: Request) {
  return clearCookies(NextResponse.json({ success: true }), req);
}

export async function GET(req: Request) {
  return clearCookies(NextResponse.redirect(getPublicUrl(req, "/")), req);
}
