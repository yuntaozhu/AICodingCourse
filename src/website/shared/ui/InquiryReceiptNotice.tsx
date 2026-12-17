import type { InquiryReceipt } from "@/website/shared/hooks/useInquiryForm";

export default function InquiryReceiptNotice({
  receipt,
  cooldownRemaining,
}: {
  receipt: InquiryReceipt | null;
  cooldownRemaining: number;
}) {
  if (!receipt) return null;
  return (
    <div
      role="status"
      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 space-y-0.5"
    >
      <div className="font-semibold">提交回执 #{receipt.id}</div>
      <div className="font-mono text-emerald-700">
        {receipt.submittedAt}
        {receipt.sourcePage ? ` · 来源 ${receipt.sourcePage}` : ""}
        {receipt.trackTab ? ` · ${receipt.trackTab}` : ""}
      </div>
      {cooldownRemaining > 0 && (
        <div className="text-emerald-700">
          已收到，请勿重复提交，{cooldownRemaining}s 后可再次提交。
        </div>
      )}
    </div>
  );
}
