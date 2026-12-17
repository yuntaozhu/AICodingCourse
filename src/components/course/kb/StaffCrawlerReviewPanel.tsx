import { useState } from "react";
import { Check, Globe, XCircle } from "lucide-react";
import type { KnowledgeBaseTrack } from "@/data/teamKnowledgeBase";
import {
  fetchUrlAsKbCandidateApi,
  reviewKbCandidateApi,
  type TeacherKbCandidateItem,
} from "@/lib/apiClient";

interface StaffCrawlerReviewPanelProps {
  candidates: TeacherKbCandidateItem[];
  onCandidatesChange: (
    updater: (prev: TeacherKbCandidateItem[]) => TeacherKbCandidateItem[]
  ) => void;
  onApprovedRefresh: () => Promise<void>;
}

export default function StaffCrawlerReviewPanel({
  candidates,
  onCandidatesChange,
  onApprovedRefresh,
}: StaffCrawlerReviewPanelProps) {
  const [crawlerOpen, setCrawlerOpen] = useState(false);
  const [crawlUrl, setCrawlUrl] = useState("");
  const [crawlTrack, setCrawlTrack] = useState<KnowledgeBaseTrack>("engineering");
  const [crawlModulesText, setCrawlModulesText] = useState("M4, M8");
  const [crawlManualTitle, setCrawlManualTitle] = useState("");
  const [crawlManualSummary, setCrawlManualSummary] = useState("");
  const [crawling, setCrawling] = useState(false);
  const [crawlNotice, setCrawlNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editVersion, setEditVersion] = useState("v1.0");

  const handleCrawlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crawlUrl.trim()) return;
    setCrawling(true);
    setCrawlNotice(null);
    try {
      const proposedModules = crawlModulesText
        .split(/[,，\s]+/)
        .map((m) => m.trim().toUpperCase())
        .filter(Boolean);
      const res = await fetchUrlAsKbCandidateApi({
        sourceUrl: crawlUrl.trim(),
        targetTrack: crawlTrack,
        proposedModules: proposedModules.length > 0 ? proposedModules : ["M1"],
        manualTitle: crawlManualTitle.trim() || undefined,
        manualSummary: crawlManualSummary.trim() || undefined,
      });
      onCandidatesChange((prev) => [res.candidate, ...prev]);
      setCrawlUrl("");
      setCrawlManualTitle("");
      setCrawlManualSummary("");
      setCrawlNotice({
        ok: true,
        text: res.fetchedLive
          ? "已安全抓取外链页面并入审校队列（需教师批准后才会进入只读教师知识库）。"
          : "外链已入审校队列（外链正文拉取未完整命中，已按人工摘要入队供复核）。",
      });
    } catch (err) {
      setCrawlNotice({
        ok: false,
        text: err instanceof Error ? err.message : "URL 采集校验失败。",
      });
    } finally {
      setCrawling(false);
    }
  };

  const handleReviewCandidate = async (
    candidateId: number,
    reviewStatus: "approved" | "rejected",
    overrides?: { title?: string; extractedSummary?: string; versionTag?: string }
  ) => {
    try {
      const res = await reviewKbCandidateApi(candidateId, {
        reviewStatus,
        ...overrides,
      });
      onCandidatesChange((prev) =>
        prev.map((c) => (c.id === candidateId ? res.candidate : c))
      );
      setEditingId(null);
      await onApprovedRefresh();
    } catch (err) {
      setCrawlNotice({
        ok: false,
        text: err instanceof Error ? err.message : "审校状态更新失败。",
      });
    }
  };

  return (
    <div className="pt-3 border-t border-slate-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-600 inline-flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-sky-700" />
          <span>教师采集通道：通过受控 URL 采集外部技术资料，经人工审核与编辑后补充到只读教师库</span>
        </span>
        <button
          type="button"
          onClick={() => setCrawlerOpen((prev) => !prev)}
          className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-700 font-semibold cursor-pointer whitespace-nowrap"
        >
          {crawlerOpen ? "收起知识采集与审校" : "知识采集与审校"}
        </button>
      </div>

      {crawlerOpen && (
        <div className="p-4 rounded-xl bg-slate-50 border border-sky-200 space-y-4 text-xs">
          <form onSubmit={handleCrawlSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="url"
                required
                value={crawlUrl}
                onChange={(e) => setCrawlUrl(e.target.value)}
                placeholder="https://...（仅允许公开 HTTPS/HTTP，自动拦截内网地址）"
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400"
              />
              <select
                value={crawlTrack}
                onChange={(e) => setCrawlTrack(e.target.value as KnowledgeBaseTrack)}
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800"
              >
                <option value="engineering">写代码与协作规范（M1–M10）</option>
                <option value="runtime-domain">Agent 与 RAG 运行规范（M11–M13）</option>
              </select>
              <input
                type="text"
                value={crawlModulesText}
                onChange={(e) => setCrawlModulesText(e.target.value)}
                placeholder="适用模块（如 M4, M12）"
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={crawlManualTitle}
                onChange={(e) => setCrawlManualTitle(e.target.value)}
                placeholder="候选标题（可选，未填时自动提取页面标题）"
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400"
              />
              <input
                type="text"
                value={crawlManualSummary}
                onChange={(e) => setCrawlManualSummary(e.target.value)}
                placeholder="补充摘要或要点（可选，用于无法直接抓取正文时的兜底说明）"
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">
                防 SSRF 校验会拦截 localhost、127.0.0.1、169.254.* 与私有网段。
              </span>
              <button
                type="submit"
                disabled={crawling}
                className="px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {crawling ? "安全抓取中..." : "采集并进入待审队列"}
              </button>
            </div>
          </form>

          {crawlNotice && (
            <div
              className={`p-2.5 rounded-lg border ${
                crawlNotice.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              {crawlNotice.text}
            </div>
          )}

          {candidates.length > 0 && (
            <div className="space-y-2">
              <div className="font-mono text-[11px] text-slate-500">
                审校队列（共 {candidates.length} 条）
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {candidates.map((cand) => {
                  const isEditing = editingId === cand.id;
                  return (
                    <div
                      key={cand.id}
                      className="p-3 rounded-xl border border-slate-200 bg-white space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-sky-700 font-semibold">
                          {cand.targetTrack === "runtime-domain" ? "Agent 运行时" : "工程规范"} ·{" "}
                          {cand.proposedModulesJson.join("/")} · {cand.versionTag}
                        </span>
                        <span
                          className={
                            cand.reviewStatus === "approved"
                              ? "text-emerald-700"
                              : cand.reviewStatus === "rejected"
                              ? "text-rose-700"
                              : "text-amber-700"
                          }
                        >
                          {cand.reviewStatus === "approved"
                            ? "已发布至教师库"
                            : cand.reviewStatus === "rejected"
                            ? "已下架/拒绝"
                            : "待审核"}
                        </span>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900"
                          />
                          <textarea
                            rows={3}
                            value={editSummary}
                            onChange={(e) => setEditSummary(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700"
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-500">版本号：</span>
                            <input
                              type="text"
                              value={editVersion}
                              onChange={(e) => setEditVersion(e.target.value)}
                              className="w-24 px-2 py-1 rounded border border-slate-300 font-mono text-xs"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                            >
                              取消
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleReviewCandidate(cand.id, "approved", {
                                  title: editTitle.trim() || cand.title,
                                  extractedSummary:
                                    editSummary.trim() || cand.extractedSummary,
                                  versionTag: editVersion.trim() || cand.versionTag,
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold cursor-pointer"
                            >
                              保存并发布
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="font-semibold text-slate-900">{cand.title}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {cand.sourceUrl}
                          </div>
                          <p className="text-slate-600 line-clamp-3 leading-relaxed">
                            {cand.extractedSummary}
                          </p>
                          <div className="flex flex-wrap justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(cand.id);
                                setEditTitle(cand.title);
                                setEditSummary(cand.extractedSummary);
                                setEditVersion(cand.versionTag || "v1.0");
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                            >
                              编辑内容/版本
                            </button>
                            {cand.reviewStatus === "pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleReviewCandidate(cand.id, "rejected")
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <XCircle className="w-3 h-3" />
                                  <span>拒绝</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleReviewCandidate(cand.id, "approved")
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>批准发布至教师库</span>
                                </button>
                              </>
                            )}
                            {cand.reviewStatus === "approved" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleReviewCandidate(cand.id, "rejected")
                                }
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>撤回下架</span>
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
