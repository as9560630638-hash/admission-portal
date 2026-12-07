import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { getSessionCookieOptions, LEGACY_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/auth";

function clearCookies(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", getSessionCookieOptions(0));
  res.cookies.set(LEGACY_COOKIE_NAME, "", getSessionCookieOptions(0));
  return res;
}

export async function POST() {
  return clearCookies(NextResponse.json({ success: true }));
}

export async function GET(req: Request) {
  return clearCookies(NextResponse.redirect(new URL("/", req.url)));
}
