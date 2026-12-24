import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { passwordAccounts, users } from "../../db/schema.ts";
import { getOrCreateUser } from "../../db/users.ts";
import { signToken } from "./tokenService.ts";

const USERNAME_PATTERN = /^[a-zA-Z0-9_.+\-@]{3,64}$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsernameAndPassword(username: string, password: string): string | null {
  if (!USERNAME_PATTERN.test(username.trim())) {
    return "用户名需为 3 至 64 位字母、数字、下划线、点、加号、连字符或邮箱地址。";
  }
  if (password.length < 6 || password.length > 128) {
    return "密码长度需在 6 至 128 个字符之间。";
  }
  return null;
}

export function hashPassword(password: string, customSalt?: string): string {
  const salt = customSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const sep = storedHash.indexOf(":");
  if (sep <= 0) return false;
  const salt = storedHash.slice(0, sep);
  const expectedHex = storedHash.slice(sep + 1);
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export async function registerWithPassword(input: {
  username: string;
  password: string;
  displayName?: string;
}) {
  const validationError = validateUsernameAndPassword(input.username, input.password);
  if (validationError) {
    return { ok: false as const, status: 400, code: "INVALID_INPUT", error: validationError };
  }

  const normalized = normalizeUsername(input.username);
  const [existing] = await db
    .select({ id: passwordAccounts.id })
    .from(passwordAccounts)
    .where(eq(passwordAccounts.username, normalized))
    .limit(1);

  if (existing) {
    return {
      ok: false as const,
      status: 409,
      code: "ACCOUNT_EXISTS",
      error: "该用户名已被注册，请直接登录。",
    };
  }

  const cleanDisplayName = (input.displayName ?? "").replace(/\s+/g, " ").trim() || input.username.trim();
  const derivedEmail = normalized.includes("@") ? normalized : `${normalized}@local.test`;
  const dbUser = await getOrCreateUser({
    uid: `pwd-${normalized}`,
    email: derivedEmail,
    displayName: cleanDisplayName.slice(0, 40),
    avatarUrl: "",
  });

  await db.insert(passwordAccounts).values({
    username: normalized,
    userId: dbUser.id,
    passwordHash: hashPassword(input.password),
  });

  const token = signToken({ userId: dbUser.id, email: dbUser.email });
  return {
    ok: true as const,
    token,
    isNewUser: true,
    user: {
      id: dbUser.id,
      email: dbUser.email,
      displayName: dbUser.displayName,
      avatarUrl: dbUser.avatarUrl,
    },
  };
}

export async function loginWithPassword(input: {
  username: string;
  password: string;
}) {
  const normalized = normalizeUsername(input.username);
  if (!normalized || !input.password) {
    return {
      ok: false as const,
      status: 400,
      code: "INVALID_INPUT",
      error: "请输入用户名和密码。",
    };
  }

  const rows = await db
    .select({
      account: passwordAccounts,
      user: users,
    })
    .from(passwordAccounts)
    .innerJoin(users, eq(passwordAccounts.userId, users.id))
    .where(eq(passwordAccounts.username, normalized))
    .limit(1);

  if (rows.length === 0) {
    return {
      ok: false as const,
      status: 401,
      code: "INVALID_CREDENTIALS",
      error: "用户名或密码不正确。",
    };
  }

  const { account, user } = rows[0];
  if (!verifyPassword(input.password, account.passwordHash)) {
    return {
      ok: false as const,
      status: 401,
      code: "INVALID_CREDENTIALS",
      error: "用户名或密码不正确。",
    };
  }

  const token = signToken({ userId: user.id, email: user.email });
  return {
    ok: true as const,
    token,
    isNewUser: false,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
    },
  };
}
