import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { users } from "../../db/schema.ts";

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");
let productionSecretMissingWarned = false;

export function isSessionSecretConfigured(): boolean {
  const configured = process.env.SESSION_SECRET?.trim();
  return Boolean(configured && configured.length >= 16);
}

export function getSessionSigningSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.AICODING_ENV === "production";

  if (isProduction) {
    throw new Error(
      "SESSION_SECRET must be configured with at least 16 characters in production."
    );
  }

  if (!productionSecretMissingWarned) {
    productionSecretMissingWarned = true;
    console.warn(
      "[tokenService] SESSION_SECRET missing or too short; using ephemeral in-process secret (dev only)."
    );
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export function signToken(payload: { userId: number; email: string }): string {
  const secret = getSessionSigningSecret();
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  // Shorten TTL for production sessions (7 days); keep longer for local/dev convenience.
  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.AICODING_ENV === "production";
  const ttlSeconds = isProduction ? 7 * 24 * 3600 : 30 * 24 * 3600;
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${signature}`;
}

export async function verifyToken(token: string): Promise<{ userId: number; email: string } | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const secret = getSessionSigningSecret();
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(`${header}.${body}`)
      .digest("base64url");

    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      userId?: number;
      email?: string;
      exp?: number;
    };
    if (!parsed.userId || !parsed.email || (parsed.exp && parsed.exp < Math.floor(Date.now() / 1000))) {
      return null;
    }

    // Verify user exists
    const [dbUser] = await db.select().from(users).where(eq(users.id, parsed.userId)).limit(1);
    if (!dbUser) return null;

    return { userId: dbUser.id, email: dbUser.email };
  } catch {
    return null;
  }
}
