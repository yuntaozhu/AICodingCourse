import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { submitInquiry } from "@/lib/apiClient";
import {
  captureReferralAttributionFromUrl,
  formatReferralAttributionTag,
} from "@/lib/referralAttribution";

export type InquiryKind = "cohort" | "enterprise" | "school";

/** 服务端 inquirySchema 的字段边界，保持与 src/server/app.ts 一致。 */
export const INQUIRY_LIMITS = {
  nameMax: 80,
  contactMin: 3,
  contactMax: 120,
  organizationMax: 120,
  messageMin: 5,
  messageMax: 1000,
} as const;

export const INQUIRY_COOLDOWN_SECONDS = 30;

export interface UseInquiryFormOptions<TType extends InquiryKind> {
  defaultType: TType;
  defaultOrganization?: string;
  /**
   * 结构化来源归因。最终写入 message 前缀：`[来源:<sourcePage>|轨道:<trackTab>] `。
   * 管理端可按此前缀筛选 sourcePage。
   */
  sourcePage?: string;
  /** 当前选中的 track tab（可选，随渲染更新）。 */
  trackTab?: string;
  /** @deprecated 请改用 sourcePage / trackTab。仍兼容旧调用方。 */
  messagePrefix?: string;
  successText: string;
  /** 用户原文（不含前缀）最小长度，默认与服务端一致 5。 */
  minMessageLength?: number;
}

export interface InquiryReceipt {
  id: number;
  submittedAt: string;
  sourcePage: string;
  trackTab?: string;
}

export function buildInquiryAttribution(sourcePage?: string, trackTab?: string): string {
  captureReferralAttributionFromUrl();
  const refTag = formatReferralAttributionTag();
  if (!sourcePage && !trackTab && !refTag) return "";
  const parts = [sourcePage, trackTab ? `轨道:${trackTab}` : "", refTag].filter(Boolean);
  return `[来源:${parts.join("|")}] `;
}

/** 从 message 前缀解析来源（管理端筛选用）。 */
export function parseInquiryAttribution(message: string): {
  sourcePage: string;
  trackTab: string;
  body: string;
} {
  const match = /^\[来源:([^\]|]*)(?:\|轨道:([^\]]*))?\]\s*/.exec(message);
  if (!match) return { sourcePage: "", trackTab: "", body: message };
  return {
    sourcePage: (match[1] ?? "").trim(),
    trackTab: (match[2] ?? "").trim(),
    body: message.slice(match[0].length),
  };
}

export function useInquiryForm<TType extends InquiryKind>({
  defaultType,
  defaultOrganization = "",
  sourcePage = "",
  trackTab,
  messagePrefix = "",
  successText,
  minMessageLength = INQUIRY_LIMITS.messageMin,
}: UseInquiryFormOptions<TType>) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [organization, setOrganization] = useState("");
  const [inquiryType, setInquiryType] = useState<TType>(defaultType);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const inFlightRef = useRef(false);

  // 倒计时：成功提交后 INQUIRY_COOLDOWN_SECONDS 内禁止再次提交，防重复点击/刷单。
  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = window.setTimeout(() => setCooldownRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownRemaining]);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      // ref 级别同步锁：state 更新是异步的，双击可能在 disabled 生效前触发两次。
      if (inFlightRef.current || cooldownRemaining > 0) return;

      const trimmedName = name.trim();
      const trimmedContact = contact.trim();
      const trimmedMessage = message.trim();
      const attribution = `${buildInquiryAttribution(sourcePage, trackTab)}${messagePrefix}`;
      const maxRaw = INQUIRY_LIMITS.messageMax - attribution.length;

      // 先校验用户原文再加前缀，否则前缀会让过短留言绕过服务端 min(5)。
      let validationError: string | null = null;
      if (!trimmedName) validationError = "请填写姓名或称呼。";
      else if (trimmedName.length > INQUIRY_LIMITS.nameMax)
        validationError = `姓名/称呼不能超过 ${INQUIRY_LIMITS.nameMax} 个字符。`;
      else if (trimmedContact.length < INQUIRY_LIMITS.contactMin)
        validationError = "请填写有效邮箱或微信号（至少 3 个字符）。";
      else if (trimmedContact.length > INQUIRY_LIMITS.contactMax)
        validationError = `联系方式不能超过 ${INQUIRY_LIMITS.contactMax} 个字符。`;
      else if (trimmedMessage.length < minMessageLength)
        validationError = `请至少用 ${minMessageLength} 个字简述您的需求（当前 ${trimmedMessage.length} 字）。`;
      else if (trimmedMessage.length > maxRaw)
        validationError = `需求说明过长，请控制在 ${maxRaw} 字以内（当前 ${trimmedMessage.length} 字）。`;
      else if ((organization.trim() || defaultOrganization).length > INQUIRY_LIMITS.organizationMax)
        validationError = `机构名称不能超过 ${INQUIRY_LIMITS.organizationMax} 个字符。`;

      if (validationError) {
        setStatus({ ok: false, text: validationError });
        return;
      }

      inFlightRef.current = true;
      setStatus(null);
      setSubmitting(true);
      try {
        const result = await submitInquiry({
          name: trimmedName,
          contact: trimmedContact,
          organization: organization.trim() || defaultOrganization,
          inquiryType,
          message: `${attribution}${trimmedMessage}`,
        });
        setStatus({ ok: true, text: successText });
        setReceipt({
          id: result.id,
          submittedAt: new Date().toLocaleString("zh-CN", { hour12: false }),
          sourcePage,
          trackTab,
        });
        setCooldownRemaining(INQUIRY_COOLDOWN_SECONDS);
        setName("");
        setContact("");
        setOrganization("");
        setMessage("");
      } catch (err) {
        setStatus({
          ok: false,
          text: err instanceof Error ? err.message : "提交失败，请检查填写信息后重试。",
        });
      } finally {
        inFlightRef.current = false;
        setSubmitting(false);
      }
    },
    [
      name,
      contact,
      message,
      organization,
      inquiryType,
      sourcePage,
      trackTab,
      messagePrefix,
      minMessageLength,
      defaultOrganization,
      successText,
      cooldownRemaining,
    ],
  );

  return {
    name,
    setName,
    contact,
    setContact,
    organization,
    setOrganization,
    inquiryType,
    setInquiryType,
    message,
    setMessage,
    submitting,
    status,
    receipt,
    cooldownRemaining,
    /** 提交按钮是否应禁用（提交中或冷却中）。 */
    submitDisabled: submitting || cooldownRemaining > 0,
    handleSubmit,
  };
}
