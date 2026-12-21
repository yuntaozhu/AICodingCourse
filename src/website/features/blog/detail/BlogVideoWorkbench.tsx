import { useMemo, useState } from "react";
import { Code2, ExternalLink, ListVideo, PlayCircle, Quote } from "lucide-react";
import type { BlogVideoChapter, BlogVideoEmbed } from "@/data/blogPosts";

interface BlogVideoWorkbenchProps {
  videoEmbed: BlogVideoEmbed;
  bodyMarkdown: string;
}

function parseDurationSeconds(duration: string): number {
  const parts = duration
    .split(":")
    .map((p) => Number.parseInt(p, 10))
    .filter((n) => Number.isFinite(n));
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 1800;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function buildTimedVideoUrl(baseUrl: string, seconds: number): string {
  if (!baseUrl) return "#";
  if (seconds <= 0) return baseUrl;
  const sep = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${sep}t=${seconds}`;
}

/**
 * 直播与视频结构化工作台：
 * 播放器下方提供判断打点进度条、章节下拉切换、演讲要点 / 金句 / 代码速查表，
 * 支持点击“从 XX:XX 开始播放”直达对应时间轴。
 */
export default function BlogVideoWorkbench({
  videoEmbed,
  bodyMarkdown,
}: BlogVideoWorkbenchProps) {
  const totalSeconds = useMemo(() => parseDurationSeconds(videoEmbed.duration), [videoEmbed.duration]);

  const chapters: BlogVideoChapter[] = useMemo(() => {
    if (videoEmbed.chapters && videoEmbed.chapters.length > 0) {
      return videoEmbed.chapters;
    }
    const headings = bodyMarkdown
      .split("\n")
      .filter((line) => line.startsWith("## "))
      .slice(0, 6)
      .map((line) => line.replace(/^##\s+/, "").replace(/[`*]/g, "").trim());

    if (headings.length === 0) {
      return [
        {
          timeLabel: "00:00",
          seconds: 0,
          title: videoEmbed.coverCaption || "完整讲解回放",
          takeaway: "点击下方时间轴按钮可跳转原视频对应位置。",
        },
      ];
    }

    return headings.map((title, idx) => {
      const sec = Math.floor((idx / headings.length) * totalSeconds);
      return {
        timeLabel: formatSeconds(sec),
        seconds: sec,
        title,
        takeaway: `第 ${idx + 1} 节核心判断与工程边界说明`,
      };
    });
  }, [videoEmbed.chapters, videoEmbed.coverCaption, bodyMarkdown, totalSeconds]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [followSync, setFollowSync] = useState(true);
  const [activeTab, setActiveTab] = useState<"takeaways" | "quotes" | "code">("takeaways");

  const activeChapter = chapters[activeIdx] ?? chapters[0];
  const progressPct = totalSeconds > 0 ? Math.min(100, Math.round((activeChapter.seconds / totalSeconds) * 100)) : 0;

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {videoEmbed.coverImageUrl && (
        <div className="relative bg-slate-900">
          <img
            src={videoEmbed.coverImageUrl}
            alt={videoEmbed.coverCaption}
            className="max-h-80 w-full object-cover opacity-90"
          />
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-mono text-white backdrop-blur">
              {videoEmbed.platformLabel} · 时长 {videoEmbed.duration}
            </span>
            <a
              href={buildTimedVideoUrl(videoEmbed.url, activeChapter.seconds)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              从 {activeChapter.timeLabel} 开始播放
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}

      {/* 判断打点进度条 */}
      <div className="border-t border-slate-200 bg-slate-950 px-4 py-3 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
          <span>
            判断打点进度 · {String(activeIdx + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={followSync}
                onChange={(e) => setFollowSync(e.target.checked)}
                className="accent-sky-400"
              />
              <span>跟随高亮</span>
            </label>
            <select
              aria-label="切换视频章节"
              value={activeIdx}
              onChange={(e) => setActiveIdx(Number(e.target.value))}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200"
            >
              {chapters.map((ch, idx) => (
                <option key={idx} value={idx}>
                  {ch.timeLabel} · {ch.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 进度条与打点白点 */}
        <div className="relative mt-3 h-2 w-full rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
          {chapters.map((ch, idx) => {
            const leftPct = totalSeconds > 0 ? Math.min(98, Math.max(2, (ch.seconds / totalSeconds) * 100)) : 0;
            const isActive = idx === activeIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                title={`${ch.timeLabel} ${ch.title}`}
                style={{ left: `${leftPct}%` }}
                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? "h-3.5 w-3.5 bg-emerald-400 ring-2 ring-white"
                    : "h-2.5 w-2.5 bg-white/90 hover:bg-sky-300"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* 结构化工作台：要点 / 金句 / 代码速查 */}
      <div className="p-4 space-y-3 bg-slate-50/70">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "takeaways", label: "判断与要点", icon: ListVideo },
                { id: "quotes", label: "原话金句", icon: Quote },
                { id: "code", label: "规则与代码速查", icon: Code2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-sky-700 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-sky-300"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {!videoEmbed.coverImageUrl && (
            <a
              href={buildTimedVideoUrl(videoEmbed.url, activeChapter.seconds)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              从 {activeChapter.timeLabel} 开始播放
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="space-y-2">
          {chapters.map((ch, idx) => {
            const highlighted = followSync && idx === activeIdx;
            const content =
              activeTab === "quotes"
                ? ch.quote || `“${ch.title} —— ${ch.takeaway}”`
                : activeTab === "code"
                  ? ch.codeHint || `// ${ch.timeLabel} · ${ch.title}：先定边界再执行`
                  : ch.takeaway;

            return (
              <div
                key={idx}
                onClick={() => setActiveIdx(idx)}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border p-3 transition-colors cursor-pointer ${
                  highlighted
                    ? "border-sky-400 bg-sky-50/80"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <span className="font-mono text-sky-700">{ch.timeLabel}</span>
                    <span className="truncate">{ch.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{content}</p>
                </div>

                <a
                  href={buildTimedVideoUrl(videoEmbed.url, ch.seconds)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-mono text-sky-700 hover:border-sky-400 hover:bg-white"
                >
                  <PlayCircle className="h-3 w-3" />
                  从 {ch.timeLabel} 播放
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
