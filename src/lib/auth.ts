import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { upsertLoginAttempt, getLoginAttempt, deleteLoginAttempt } from "./db/queries";

const COOKIE_NAME = "mz_sesi";
const SESSION_TTL_SEC = 12 * 60 * 60; // 12 hours
const LOGIN_LIMIT = 8;
const LOGIN_WINDOW_MIN = 10;

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    // In production, AUTH_SECRET must be set. Fallback only for local dev.
    if (process.env.NODE_ENV === "production") {
      console.error("[AUTH] AUTH_SECRET is missing in production! Using insecure fallback.");
    }
    const fallback = process.env.ADMIN_PASSWORD || "dev-secret-change-me";
    return new TextEncoder().encode(fallback);
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(): Promise<string> {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SEC}s`)
    .sign(getSecret());
  return token;
}

export async function verifySession(token: string): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function destroySession(): Promise<void> {
  // No-op for JWT; client clears cookie
}

export function getSessionCookieName(): string {
  return COOKIE_NAME;
}

export function getSessionTtlSec(): number {
  return SESSION_TTL_SEC;
}

// Rate limit login by IP
export async function bolehLogin(ip: string): Promise<boolean> {
  const now = new Date();
  const rec = await getLoginAttempt(ip);
  if (!rec || now > rec.resetAt) {
    await upsertLoginAttempt(ip, 0, new Date(now.getTime() + LOGIN_WINDOW_MIN * 60 * 1000));
    return true;
  }
  return rec.n < LOGIN_LIMIT;
}

export async function recordFailedLogin(ip: string): Promise<void> {
  const rec = await getLoginAttempt(ip);
  if (rec) {
    await upsertLoginAttempt(ip, rec.n + 1, rec.resetAt);
  }
}

export async function clearLoginAttempts(ip: string): Promise<void> {
  await deleteLoginAttempt(ip);
}

// Cookie helpers for server components / API routes
export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await getSessionToken();
  if (!token) return false;
  return verifySession(token);
}