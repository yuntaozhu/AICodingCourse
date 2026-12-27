import { useEffect, useState } from "react";
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  History,
  Presentation,
  QrCode,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import type { BlogPostRecord } from "@/data/blogPosts";

interface BlogPostHeaderProps {
  post: BlogPostRecord;
  savingToVault: boolean;
  copiedCitation: boolean;
  copiedShare?: boolean;
  copiedQuote?: boolean;
  savedNotice: string | null;
  onSaveToVault: () => void;
  onCopyCitation: () => void;
  onCopyShareLink?: () => void;
  onCopyQuoteCard?: () => void;
  onDownloadMarkdown: () => void;
  onDownloadMarpSlides?: () => void;
  onEnterPersonalVault: () => void;
}

/** Article masthead with metadata, Vault save, citation copy, markdown export, and changelog toggle. */
export default function BlogPostHeader({
  post,
  savingToVault,
  copiedCitation,
  copiedShare = false,
  copiedQuote = false,
  savedNotice,
  onSaveToVault,
  onCopyCitation,
  onCopyShareLink,
  onCopyQuoteCard,
  onDownloadMarkdown,
  onDownloadMarpSlides,
  onEnterPersonalVault,
}: BlogPostHeaderProps) {
  const [showChangelog, setShowChangelog] = useState(false);
  const [showWechatQr, setShowWechatQr] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [wechatQrDataUrl, setWechatQrDataUrl] = useState<string>("");

  useEffect(() => {
    if (!showWechatQr || typeof window === "undefined") return;
    let cancelled = false;
    const targetUrl = new URL(`${window.location.origin}/blog/${encodeURIComponent(post.slug)}`);
    targetUrl.searchParams.set("utm_source", "wechat");
    targetUrl.searchParams.set("utm_medium", "qr");
    QRCode.toDataURL(targetUrl.toString(), {
      width: 220,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setWechatQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setWechatQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [showWechatQr, post.slug]);

  return (
    <header className="border-b border-slate-200 pb-6">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-mono text-slate-500 tabular-nums">
        <span className="text-sky-700 font-semibold">
          {post.contentType === "video"
            ? "视频讲解"
            : post.contentType === "qa"
              ? "专题答疑"
              : "图文专栏"}
        </span>
        <span className="text-slate-300">·</span>
        <span>
          {post.editorialKind === "curated_til"
            ? "工程笔记"
            : post.editorialKind === "evergreen_synthesis"
              ? "常青专题"
              : "一手实证"}
        </span>
        <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-800">
          {post.maturityStage === "seedling"
            ? "seedling · 萌芽"
            : post.maturityStage === "growing"
              ? "growing · 生长"
              : "evergreen · 常青"}
        </span>
        <span className="text-slate-300">·</span>
        <span>版本 {post.version}</span>
        <span className="text-slate-300">·</span>
        <span>更新于 {post.updatedAt}</span>
        <span className="text-slate-300">·</span>
        <span>{post.readingMinutes} 分钟</span>
        <span className="text-slate-300">·</span>
        <a
          href="/colophon"
          className="text-sky-700 hover:underline"
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(
              new CustomEvent("app:navigate-page", { detail: { page: "colophon" } })
            );
          }}
        >
          方法与溯源
        </a>
        <span className="text-slate-300">·</span>
        <a
          href={`/blog/${encodeURIComponent(post.slug)}?ax=1`}
          className="text-slate-500 hover:text-sky-700 hover:underline"
          title="无脚本可读 HTML（爬虫 / 调试）"
        >
          AX
        </a>
      </div>

      <h1 className="mt-3 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
        {post.title}
      </h1>
      <p className="mt-2.5 text-base leading-relaxed text-slate-600">{post.subtitle}</p>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          onClick={onSaveToVault}
          disabled={savingToVault}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          <BookmarkPlus className="h-4 w-4" />
          {savingToVault ? "正在保存..." : "一键保存到我的知识库"}
        </button>

        <div className="relative flex flex-wrap items-center gap-2">
          {onCopyShareLink && (
            <button
              type="button"
              onClick={onCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 hover:border-sky-400 whitespace-nowrap cursor-pointer"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                  已复制链接
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-sky-700" />
                  分享链接
                </>
              )}
            </button>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMoreMenu((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 hover:border-slate-300 hover:text-slate-950 whitespace-nowrap cursor-pointer"
            >
              <span>更多操作</span>
              {showMoreMenu ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showMoreMenu && (
              <div className="absolute left-0 sm:right-0 sm:left-auto top-full mt-1.5 z-30 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg space-y-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setShowWechatQr((v) => !v);
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5 text-emerald-700" />
                  <span>微信扫码分享</span>
                </button>
                {onCopyQuoteCard && (
                  <button
                    type="button"
                    onClick={() => {
                      onCopyQuoteCard();
                      setShowMoreMenu(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 text-sky-700" />
                    <span>{copiedQuote ? "已复制金句" : "复制金句卡片"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onCopyCitation();
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5 text-sky-700" />
                  <span>{copiedCitation ? "已复制引用" : "复制规范引用"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDownloadMarkdown();
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-sky-700" />
                  <span>导出 .md 原文</span>
                </button>
                {onDownloadMarpSlides && (
                  <button
                    type="button"
                    onClick={() => {
                      onDownloadMarpSlides();
                      setShowMoreMenu(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Presentation className="h-3.5 w-3.5 text-sky-700" />
                    <span>导出幻灯片</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowChangelog((v) => !v);
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <History className="h-3.5 w-3.5 text-sky-700" />
                  <span>修订记录 ({post.changelog.length})</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showWechatQr && (
        <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-slate-700">
          <div className="shrink-0 rounded-lg border border-emerald-200 bg-white p-2">
            {wechatQrDataUrl ? (
              <img
                src={wechatQrDataUrl}
                alt={`${post.title} 微信分享二维码`}
                className="h-36 w-36"
              />
            ) : (
              <div className="flex h-36 w-36 items-center justify-center text-slate-400">
                生成中…
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-900">微信扫码转发图文卡片</span>
              <button
                type="button"
                onClick={() => setShowWechatQr(false)}
                className="rounded p-1 text-slate-500 hover:bg-emerald-100 hover:text-slate-900 cursor-pointer"
                aria-label="关闭微信扫码分享"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="leading-relaxed text-slate-600">
              用微信扫一扫进入本文，再点击右上角「…」转发到微信群或朋友圈，可完整保留标题、核心结论与封面图。
            </p>
            <p className="font-mono text-[11px] text-emerald-800">
              提示：微信对直接复制粘贴的链接常做纯文本折叠，扫码进入后再转发才会显示图文卡片。
            </p>
          </div>
        </div>
      )}

      {savedNotice && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-emerald-700" />
            {savedNotice}
          </span>
          <button
            type="button"
            onClick={onEnterPersonalVault}
            className="font-semibold text-emerald-800 underline hover:text-emerald-950 cursor-pointer"
          >
            打开我的知识库 →
          </button>
        </div>
      )}

      {showChangelog && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <div className="font-semibold text-slate-900">版本演进摘要</div>
          <ul className="mt-2 space-y-1.5 list-disc pl-4">
            {post.changelog.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
