import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/types/store";

export const AUTH_COOKIE_NAME = "ai_store_session";

function getSecret(): string {
  return process.env.ADMIN_SECRET || "ai-store-secret-key-2026";
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "admin123";
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payloadB64).digest("hex");
}

export function createUserSessionToken(
  user: { id: number; role: string },
  rememberMe = false
): string {
  const maxAgeMs = (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000;
  const payload = JSON.stringify({
    uid: user.id,
    role: user.role,
    exp: Date.now() + maxAgeMs,
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function parseSessionToken(
  token: string | undefined
): { uid: number; role: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  const expectedSig = signPayload(payloadB64);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { uid?: number; role?: string; exp?: number };
    if (
      typeof decoded.uid !== "number" ||
      typeof decoded.exp !== "number" ||
      Date.now() > decoded.exp
    ) {
      return null;
    }
    return { uid: decoded.uid, role: decoded.role || "user" };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const parsed = parseSessionToken(token);
  if (!parsed) return null;

  const user = await prisma.user.findUnique({
    where: { id: parsed.uid },
    select: {
      id: true,
      username: true,
      email: true,
      fullName: true,
      avatar: true,
      role: true,
      status: true,
      balance: true,
      phone: true,
      telegram: true,
      occupation: true,
      hometown: true,
      isVerified: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  if (!user || user.status !== "active") return null;

  return {
    ...user,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "admin";
}
