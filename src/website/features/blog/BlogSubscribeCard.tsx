import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { subscribeBlogApi, type BlogSubscriberFrequency } from "@/lib/apiClient";

interface BlogSubscribeCardProps {
  sourceSlug?: string;
  compact?: boolean;
}

export default function BlogSubscribeCard({ sourceSlug = "", compact = false }: BlogSubscribeCardProps) {
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<BlogSubscriberFrequency>("weekly");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setStatus("loading");
    setMessage(null);
    try {
      const res = await subscribeBlogApi({
        email: trimmed,
        frequency,
        sourceSlug: sourceSlug || undefined,
      });
      setStatus("ok");
      setMessage(res.message);
      setEmail("");
    } catch (err) {
      setStatus("err");
      setMessage(err instanceof Error ? err.message : "订阅失败，请稍后重试。");
    }
  };

  return (
    <section
      id="blog-subscribe-card"
      className={
        compact
          ? "rounded-xl border border-slate-200 bg-slate-50/80 p-4"
          : "mt-8 rounded-xl border border-sky-200 bg-sky-50/60 p-5"
      }
    >
      <div className="flex items-start gap-2">
        <Mail className="h-4 w-4 text-sky-700 shrink-0 mt-0.5" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-slate-900">订阅专栏更新（无第三方追踪）</h2>
          {!compact && (
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              先登记邮箱与推送频率。当前为订阅名单登记，自动发信管线尚未开通。开通后将按所选频率推送，并可一键退订。
            </p>
          )}
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="flex-1 block text-xs">
              <span className="sr-only">邮箱</span>
              <input
                type="email"
                required
                maxLength={120}
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                placeholder="your@email.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </label>
            <label className="text-xs text-slate-600">
              <span className="sr-only">频率</span>
              <select
                value={frequency}
                onChange={(ev) => setFrequency(ev.target.value as BlogSubscriberFrequency)}
                className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
              >
                <option value="weekly">每周精选</option>
                <option value="monthly">每月汇总</option>
                <option value="breaking">重要更新即时</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={status === "loading"}
              className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {status === "loading" ? "提交中…" : "订阅"}
            </button>
          </form>
          {message && (
            <p
              className={`mt-2 text-xs ${status === "ok" ? "text-emerald-700" : "text-amber-800"}`}
              role="status"
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}