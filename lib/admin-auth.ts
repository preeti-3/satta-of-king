import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "sok_admin_session";

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function sign(username: string) {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  if (!secret) return "";
  return createHmac("sha256", secret).update(username).digest("hex");
}

export function validateAdminCredentials(username: string, password: string) {
  const expectedUsername = process.env.ADMIN_USERNAME || "";
  const expectedPassword = process.env.ADMIN_PASSWORD || "";
  if (!expectedUsername || !expectedPassword || !process.env.ADMIN_SESSION_SECRET) return false;
  return safeEqual(username, expectedUsername) && safeEqual(password, expectedPassword);
}

export function createAdminSessionToken(username: string) {
  return `${username}.${sign(username)}`;
}

export async function isAdminAuthenticated() {
  const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value || "";
  const separator = token.lastIndexOf(".");
  if (separator < 1) return false;
  const username = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expectedUsername = process.env.ADMIN_USERNAME || "";
  const expectedSignature = sign(username);
  return Boolean(expectedUsername && expectedSignature && safeEqual(username, expectedUsername) && safeEqual(signature, expectedSignature));
}
