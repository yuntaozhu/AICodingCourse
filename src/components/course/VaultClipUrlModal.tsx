import { useState } from "react";
import { Globe, Loader2, X } from "lucide-react";
import { clipUrlToVaultApi } from "@/lib/apiClient";
import type { PersonalVaultItem } from "@/data/personalVaultStore";

interface VaultClipUrlModalProps {
  isOpen: boolean;
  isLoggedIn: boolean;
  onClose: () => void;
  onClipped: (item: PersonalVaultItem) => void;
}

export default function VaultClipUrlModal({
  isOpen,
  isLoggedIn,
  onClose,
  onClipped,
}: VaultClipUrlModalProps) {
  const [url, setUrl] = useState("");
  const [moduleCode, setModuleCode] = useState("M1");
  const [tagsInput, setTagsInput] = useState("web-clip");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isLoggedIn) {
      setError("网页正文抓取需通过服务端安全爬虫执行，请先登录后使用。");
      return;
    }
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setError("请输入以 http:// 或 https:// 开头的公开网址。");
      return;
    }
    setLoading(true);
    try {
      const tags = tagsInput
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await clipUrlToVaultApi({
        url: trimmed,
        moduleCode,
        tags,
        persist: true,
      });
      if (res.item) {
        onClipped(res.item);
        setUrl("");
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "网页剪藏失败，请检查网址是否可公开访问。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="网页剪藏入库"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Globe className="w-4 h-4 text-sky-700" />
            <span>网页剪藏入库（URL → Markdown）</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="block font-semibold text-slate-700" htmlFor="clip-url-input">
              公开文章或文档网址
            </label>
            <input
              id="clip-url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/article"
              required
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700" htmlFor="clip-mod-input">
                归属模块
              </label>
              <input
                id="clip-mod-input"
                type="text"
                value={moduleCode}
                onChange={(e) => setModuleCode(e.target.value)}
                placeholder="M1"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700" htmlFor="clip-tags-input">
                标签（逗号分隔）
              </label>
              <input
                id="clip-tags-input"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="web-clip, geo"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{loading ? "抓取转换中..." : "抓取并存入知识库"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
