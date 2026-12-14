import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";

// Single-password admin gate — no user accounts, no auth provider.
// Set ADMIN_PASSWORD in the environment. The cookie stores a hash of the
// password (plus an optional server secret), never the password itself.

const COOKIE = "byss_admin";

function expectedToken() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  const secret = process.env.ADMIN_SECRET || "byss-admin-v1";
  return crypto.createHmac("sha256", secret).update(pw).digest("hex");
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function verifyPassword(input: string) {
  const token = expectedToken();
  if (!token) return null;
  const secret = process.env.ADMIN_SECRET || "byss-admin-v1";
  const candidate = crypto.createHmac("sha256", secret).update(input).digest("hex");
  return safeEqual(candidate, token) ? token : null;
}

export function isAdminAuthed() {
  const token = expectedToken();
  if (!token) return false;
  const cookie = cookies().get(COOKIE)?.value;
  if (!cookie) return false;
  return safeEqual(cookie, token);
}

export function setAdminCookie(token: string) {
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours
  });
}

export function clearAdminCookie() {
  cookies().delete(COOKIE);
}
