import type { NextRequest } from "next/server";

export type UserRole = "ADMIN" | "MANAGER" | "ACCOUNTANT" | "CENTER" | "COORDINATOR";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole | string;
  centerId?: string | null;
};

type SessionPayload = SessionUser & {
  iat: number;
  exp: number;
};

export const SESSION_COOKIE_NAME = "ap_session";
export const LEGACY_COOKIE_NAME = "session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export const ROLE_DASHBOARD: Record<string, string> = {
  ADMIN: "/admin",
  MANAGER: "/manager",
  ACCOUNTANT: "/accountant",
  CENTER: "/center",
  COORDINATOR: "/coordinator",
};

export function getDashboardPath(role?: string | null): string {
  if (!role) return "/";
  return ROLE_DASHBOARD[role.toUpperCase()] || "/";
}

export function isRequestHttps(req?: Request): boolean {
  if (!req) return process.env.NODE_ENV === "production";
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProto) return forwardedProto === "https";
  return req.url.startsWith("https://");
}

export function getPublicUrl(req: Request, path: string): URL {
  const proto =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (req.url.startsWith("https://") ? "https" : "http");
  const rawHost =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host")?.trim();

  const isLocalHostHeader =
    !rawHost || /^localhost(?::\d+)?$/i.test(rawHost) || /^127\.0\.0\.1(?::\d+)?$/.test(rawHost);

  if (rawHost && !isLocalHostHeader) {
    return new URL(path, `${proto}://${rawHost}`);
  }

  const envOrigin = (process.env.NEXTAUTH_URL || process.env.AUTH_URL || "").trim();
  if (envOrigin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(envOrigin)) {
    return new URL(path, envOrigin);
  }

  return new URL(path, req.url);
}

export function getSessionCookieOptions(maxAge = SESSION_TTL_SECONDS, req?: Request) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isRequestHttps(req),
    maxAge,
  };
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "admission-portal-hmac-secret-2026"
  );
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    centerId: user.centerId ?? null,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const headerB64 = toBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await importHmacKey();
  const sigBuffer = await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));
  const sigB64 = toBase64Url(new Uint8Array(sigBuffer));
  return `${signingInput}.${sigB64}`;
}

export async function verifySessionToken(token?: string | null): Promise<SessionUser | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  const sigBytes = fromBase64Url(sigB64);
  const payloadBytes = fromBase64Url(payloadB64);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const key = await importHmacKey();
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes as unknown as BufferSource,
      encoder.encode(`${headerB64}.${payloadB64}`)
    );
    if (!valid) return null;

    const data = JSON.parse(decoder.decode(payloadBytes)) as Partial<SessionPayload>;
    if (!data.id || !data.email || !data.role || !data.exp) return null;
    if (data.exp < Math.floor(Date.now() / 1000)) return null;

    return {
      id: data.id,
      name: data.name || data.email,
      email: data.email,
      role: data.role,
      centerId: data.centerId ?? null,
    };
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

// ─── Secondary PIN unlock token ──────────────────────────────────────────────
export const PIN_UNLOCK_COOKIE = "ap_pin_unlock";
export const PIN_UNLOCK_TTL = 60 * 30; // 30 minutes

export async function createPinUnlockToken(adminId: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload = JSON.stringify({ sub: adminId, iat: now, exp: now + PIN_UNLOCK_TTL, purpose: "fee_unlock" });
  const headerB64 = toBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payloadB64 = toBase64Url(encoder.encode(payload));
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await importHmacKey();
  const sigBuffer = await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));
  return `${signingInput}.${toBase64Url(new Uint8Array(sigBuffer))}`;
}

export async function verifyPinUnlockToken(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [h, p, s] = parts;
  const sigBytes = fromBase64Url(s);
  if (!sigBytes) return false;
  try {
    const key = await importHmacKey();
    const valid = await globalThis.crypto.subtle.verify("HMAC", key, sigBytes as unknown as BufferSource, encoder.encode(`${h}.${p}`));
    if (!valid) return false;
    const payloadBytes = fromBase64Url(p);
    if (!payloadBytes) return false;
    const data = JSON.parse(decoder.decode(payloadBytes));
    if (data.purpose !== "fee_unlock") return false;
    if (data.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export function getPinCookieOptions(maxAge = PIN_UNLOCK_TTL, req?: Request) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isRequestHttps(req),
    maxAge,
  };
}

export function formatIndianCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
