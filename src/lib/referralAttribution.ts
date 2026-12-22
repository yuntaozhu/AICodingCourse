export interface ReferralAttribution {
  ref?: string;
  utmSource?: string;
  utmCampaign?: string;
  capturedAt: string;
}

const STORAGE_KEY = "cc_referral_attribution";

/**
 * 从当前 URL 解析 ?ref= / ?utm_source= / ?utm_campaign= 并持久化到本地。
 * 已有归因记录时仅当 URL 带有新参数才覆盖，保证首访或最新渠道不丢失。
 */
export function captureReferralAttributionFromUrl(): ReferralAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref")?.trim() || undefined;
    const utmSource = params.get("utm_source")?.trim() || undefined;
    const utmCampaign = params.get("utm_campaign")?.trim() || undefined;

    if (ref || utmSource || utmCampaign) {
      const record: ReferralAttribution = {
        ref,
        utmSource,
        utmCampaign,
        capturedAt: new Date().toISOString().slice(0, 10),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      return record;
    }
    return getStoredReferralAttribution();
  } catch {
    return null;
  }
}

export function getStoredReferralAttribution(): ReferralAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ReferralAttribution;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function formatReferralAttributionTag(): string {
  const rec = getStoredReferralAttribution();
  if (!rec) return "";
  const parts: string[] = [];
  if (rec.ref) parts.push(`ref:${rec.ref}`);
  if (rec.utmSource) parts.push(`utm:${rec.utmSource}`);
  if (rec.utmCampaign) parts.push(`camp:${rec.utmCampaign}`);
  return parts.join("|");
}
