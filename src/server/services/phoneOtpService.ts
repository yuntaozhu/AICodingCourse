import crypto from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { phoneOtpChallenges } from "../../db/schema.ts";
import { getOrCreateUser } from "../../db/users.ts";
import { findUserByPhone } from "../auth.ts";
import {
  type AuthOtpMode,
  isOtpCooldownActive,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  validateAuthAccountIntent,
} from "./emailOtpService.ts";
import { getSessionSigningSecret, signToken } from "./tokenService.ts";

export { OTP_MAX_ATTEMPTS, OTP_RESEND_COOLDOWN_SECONDS, OTP_TTL_SECONDS };

/**
 * Normalizes mainland China 11-digit mobile numbers (`1[3-9]xxxxxxxxx` / `86...` / `+86...`)
 * and standard E.164 international phone numbers (`+[1-9]\d{6,14}`).
 * Returns `null` if the input cannot be parsed as a valid phone number.
 */
export function normalizePhoneNumber(raw: string): string | null {
  const stripped = raw.trim().replace(/[\s()-]/g, "");
  if (!stripped) return null;

  let candidate = stripped;
  if (candidate.startsWith("00")) {
    candidate = `+${candidate.slice(2)}`;
  }

  if (/^1[3-9]\d{9}$/.test(candidate)) {
    return `+86${candidate}`;
  }
  if (/^861[3-9]\d{9}$/.test(candidate)) {
    return `+${candidate}`;
  }
  if (candidate.startsWith("+86")) {
    return /^\+861[3-9]\d{9}$/.test(candidate) ? candidate : null;
  }

  if (/^\+[1-9]\d{6,14}$/.test(candidate)) {
    return candidate;
  }
  return null;
}

export function maskPhoneNumber(phone: string): string {
  const normalized = normalizePhoneNumber(phone) || phone.trim();
  if (/^\+861[3-9]\d{9}$/.test(normalized)) {
    const local = normalized.slice(3);
    return `+86 ${local.slice(0, 3)}****${local.slice(-4)}`;
  }
  if (normalized.length > 7) {
    return `${normalized.slice(0, 4)}****${normalized.slice(-4)}`;
  }
  return normalized;
}

export function hashPhoneOtpCode(phone: string, code: string, customSalt?: string): string {
  const normalizedPhone = normalizePhoneNumber(phone) || phone.trim();
  const salt = customSalt || crypto.randomBytes(16).toString("hex");
  const digest = crypto
    .createHmac("sha256", getSessionSigningSecret())
    .update(`phone:${normalizedPhone}:${salt}:${code.trim()}`)
    .digest("hex");
  return `${salt}:${digest}`;
}

export function verifyPhoneOtpHash(phone: string, code: string, storedCodeHash: string): boolean {
  const sepIdx = storedCodeHash.indexOf(":");
  if (sepIdx <= 0) return false;
  const salt = storedCodeHash.slice(0, sepIdx);
  const expectedStored = hashPhoneOtpCode(phone, code, salt);
  const actualBuf = Buffer.from(storedCodeHash, "utf8");
  const expectedBuf = Buffer.from(expectedStored, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function isDevPreviewAllowed(): boolean {
  if (process.env.ALLOW_DEV_OTP_PREVIEW === "true") return true;
  return process.env.NODE_ENV !== "production";
}

function resolveConfiguredSmsWebhookUrl(): URL | null {
  const rawUrl = process.env.SMS_WEBHOOK_URL?.trim();
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    const isProd = process.env.NODE_ENV === "production";
    if (parsed.protocol === "https:") return parsed;
    if (!isProd && parsed.protocol === "http:") return parsed;
    return null;
  } catch {
    return null;
  }
}

async function sendOtpSmsViaProvider(
  phone: string,
  code: string,
  mode: AuthOtpMode = "auto"
): Promise<{ ok: true } | { ok: false; error: string }> {
  const webhookUrl = resolveConfiguredSmsWebhookUrl();
  if (!webhookUrl) {
    return { ok: false, error: "SMS_WEBHOOK_URL 未配置或协议不合法" };
  }

  const webhookToken = process.env.SMS_WEBHOOK_TOKEN?.trim();
  const signName = process.env.SMS_SIGN_NAME?.trim() || "CodingEverything";
  const phoneLocal = phone.startsWith("+86") ? phone.slice(3) : phone;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (webhookToken) {
    headers.Authorization = `Bearer ${webhookToken}`;
  }

  try {
    const resp = await fetch(webhookUrl.toString(), {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        phone,
        phoneLocal,
        code,
        signName,
        ttlMinutes: Math.round(OTP_TTL_SECONDS / 60),
        message: `【${signName}】您的${mode === "register" ? "注册" : "登录"}验证码为 ${code}，10 分钟内有效，请勿泄露给他人。`,
      }),
    });
    if (!resp.ok) {
      const detail = await resp.text().catch(() => "");
      console.error("[phoneOtpService] SMS webhook failed:", resp.status, detail.slice(0, 200));
      return { ok: false, error: "短信发送服务暂时不可用，请稍后重试。" };
    }
    return { ok: true };
  } catch (err) {
    console.error("[phoneOtpService] SMS webhook error:", err);
    return { ok: false, error: "短信网关连接异常，请稍后重试。" };
  }
}

export async function requestPhoneOtp(
  rawPhone: string,
  options?: { mode?: AuthOtpMode; displayName?: string }
) {
  const phone = normalizePhoneNumber(rawPhone);
  if (!phone) {
    return {
      ok: false as const,
      status: 400,
      error: "请输入有效的 11 位中国大陆手机号或国际号码（如 +8613800138000）。",
    };
  }

  const existing = await findUserByPhone(phone);
  const intent = validateAuthAccountIntent({
    mode: options?.mode,
    channelLabel: "手机号",
    existingUserExists: Boolean(existing),
    displayName: options?.displayName,
  });
  if (intent.ok === false) {
    return intent;
  }

  const now = new Date();
  const [latest] = await db
    .select()
    .from(phoneOtpChallenges)
    .where(and(eq(phoneOtpChallenges.phone, phone), isNull(phoneOtpChallenges.consumedAt)))
    .orderBy(desc(phoneOtpChallenges.createdAt))
    .limit(1);

  if (latest) {
    const cooldown = isOtpCooldownActive(latest.createdAt, now);
    if (cooldown.active) {
      return {
        ok: false as const,
        status: 429,
        retryAfterSeconds: cooldown.retryAfterSeconds,
        error: `短信验证码发送过于频繁，请 ${cooldown.retryAfterSeconds} 秒后再试。`,
      };
    }
  }

  const hasSmsProvider = Boolean(resolveConfiguredSmsWebhookUrl());
  if (!hasSmsProvider && !isDevPreviewAllowed()) {
    return {
      ok: false as const,
      status: 503,
      error: "手机短信验证码服务尚未配置（请管理员配置 SMS_WEBHOOK_URL 环境变量）。",
    };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashPhoneOtpCode(phone, code);
  const expiresAt = new Date(now.getTime() + OTP_TTL_SECONDS * 1000);

  const [challenge] = await db
    .insert(phoneOtpChallenges)
    .values({
      phone,
      codeHash,
      expiresAt,
      attempts: 0,
      maxAttempts: OTP_MAX_ATTEMPTS,
    })
    .returning();

  if (hasSmsProvider) {
    const sent = await sendOtpSmsViaProvider(phone, code, intent.mode);
    if (sent.ok === false) {
      await db
        .update(phoneOtpChallenges)
        .set({ consumedAt: new Date() })
        .where(eq(phoneOtpChallenges.id, challenge.id));
      return {
        ok: false as const,
        status: 502,
        error: "error" in sent ? sent.error : "短信发送失败，请稍后重试。",
      };
    }
    return {
      ok: true as const,
      deliveryMode: "sms" as const,
      maskedPhone: maskPhoneNumber(phone),
      expiresInSeconds: OTP_TTL_SECONDS,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    };
  }

  const masked = maskPhoneNumber(phone);
  console.info(`[DEV SMS OTP PREVIEW] phone=${masked} code=${code}`);
  return {
    ok: true as const,
    deliveryMode: "dev_preview" as const,
    maskedPhone: masked,
    expiresInSeconds: OTP_TTL_SECONDS,
    cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    devPreviewCode: code,
  };
}

export async function verifyPhoneOtpAndLogin(
  rawPhone: string,
  rawCode: string,
  options?: { mode?: AuthOtpMode; displayName?: string }
) {
  const phone = normalizePhoneNumber(rawPhone);
  if (!phone) {
    return {
      ok: false as const,
      status: 400,
      error: "手机号格式不合法，请重新输入。",
    };
  }

  const code = rawCode.trim();
  const now = new Date();

  const [challenge] = await db
    .select()
    .from(phoneOtpChallenges)
    .where(and(eq(phoneOtpChallenges.phone, phone), isNull(phoneOtpChallenges.consumedAt)))
    .orderBy(desc(phoneOtpChallenges.createdAt))
    .limit(1);

  if (!challenge) {
    return {
      ok: false as const,
      status: 400,
      error: "请先获取手机短信验证码后再继续。",
    };
  }

  if (challenge.expiresAt.getTime() <= now.getTime()) {
    return {
      ok: false as const,
      status: 400,
      error: "短信验证码已过期，请重新发送。",
    };
  }

  if (challenge.attempts >= challenge.maxAttempts) {
    return {
      ok: false as const,
      status: 429,
      error: "验证码错误次数过多，请等待冷却后重新获取验证码。",
    };
  }

  const matched = verifyPhoneOtpHash(phone, code, challenge.codeHash);
  if (!matched) {
    const nextAttempts = challenge.attempts + 1;
    await db
      .update(phoneOtpChallenges)
      .set({ attempts: nextAttempts })
      .where(eq(phoneOtpChallenges.id, challenge.id));
    const remaining = Math.max(0, challenge.maxAttempts - nextAttempts);
    return {
      ok: false as const,
      status: remaining === 0 ? 429 : 400,
      error:
        remaining > 0
          ? `验证码不正确，还可尝试 ${remaining} 次。`
          : "验证码错误次数过多，请重新获取验证码。",
    };
  }

  const existing = await findUserByPhone(phone);
  const intent = validateAuthAccountIntent({
    mode: options?.mode,
    channelLabel: "手机号",
    existingUserExists: Boolean(existing),
    displayName: options?.displayName,
  });
  if (intent.ok === false) {
    return intent;
  }

  const consumed = await db
    .update(phoneOtpChallenges)
    .set({ consumedAt: now })
    .where(and(eq(phoneOtpChallenges.id, challenge.id), isNull(phoneOtpChallenges.consumedAt)))
    .returning();

  if (consumed.length === 0) {
    return {
      ok: false as const,
      status: 400,
      error: "该验证码已被使用，请重新获取。",
    };
  }

  const phoneUid = `phone-${phone.replace(/^\+/, "")}`;
  const dbUser = await getOrCreateUser({
    uid: existing?.uid || phoneUid,
    email: existing?.email || `${phoneUid}@phone.local`,
    phone,
    displayName:
      existing?.displayName ||
      intent.cleanedDisplayName ||
      `手机用户 ${phone.slice(-4)}`,
    avatarUrl: existing?.avatarUrl || "",
  });

  const token = signToken({ userId: dbUser.id, email: dbUser.email });
  return {
    ok: true as const,
    token,
    isNewUser: !existing,
    user: {
      id: dbUser.id,
      email: dbUser.email,
      phone: dbUser.phone ?? phone,
      displayName: dbUser.displayName,
      avatarUrl: dbUser.avatarUrl,
    },
  };
}
