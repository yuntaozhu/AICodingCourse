import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Loader2, MessageSquareText, Quote, Send, Sparkles, X } from "lucide-react";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";
import {
  useOntologyStore,
  type AskPresetType,
  type OntologyAskContext,
} from "./ontologyStore";

export type { AskPresetType, OntologyAskContext };

interface OntologyAskPanelProps {
  ontology: KnowledgeOntology;
  context: OntologyAskContext | null;
  onClose: () => void;
}

interface AskResponsePayload {
  ok: boolean;
  provider: "doubao" | "gemini" | "cache" | "unconfigured";
  intentMode: "practical_mapping" | "contrastive_challenge";
  cached: boolean;
  answer: string;
}

const PROVIDER_LABELS: Record<AskResponsePayload["provider"], string> = {
  doubao: "豆包 · 火山方舟",
  gemini: "Google Gemini",
  cache: "命中预置缓存",
  unconfigured: "离线提示",
};

/**
 * 将 AI 回答中的本体节点名称渲染为可点击高亮胶囊，实现回答与左侧图谱双向锚定。
 */
function renderAnswerWithEntityPills(
  text: string,
  entities: OntologyEntity[],
  onHighlightNode: (entity: OntologyEntity) => void
): ReactNode {
  const sorted = [...entities]
    .filter((e) => e.label.trim().length >= 3)
    .sort((a, b) => b.label.length - a.label.length);
  if (sorted.length === 0) return text;

  const escaped = sorted.map((e) =>
    e.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`(${escaped.join("|")})`, "g");
  const entityByLabel = new Map(sorted.map((e) => [e.label, e]));
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const matched = entityByLabel.get(part);
    if (!matched) return part;
    return (
      <button
        key={`${matched.id}-${idx}`}
        type="button"
        onClick={() => onHighlightNode(matched)}
        title={`点击在结构图中定位「${matched.label}」`}
        className="mx-0.5 inline-flex items-center rounded-md border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 hover:border-sky-400 transition-colors cursor-pointer"
      >
        {part}
      </button>
    );
  });
}

/**
 * 拆分“本文实测依据”与“边界外延伸推断”，让读者一眼分辨事实与模型推断。
 */
function splitGroundedAndInferred(answer: string): {
  grounded: string;
  inferred: string | null;
} {
  const markers = [
    "本文未覆盖该细节，以下为通用工程推断",
    "以下为通用工程推断",
    "延伸推断：",
  ];
  for (const marker of markers) {
    const idx = answer.indexOf(marker);
    if (idx !== -1) {
      return {
        grounded: answer.slice(0, idx).trim(),
        inferred: answer.slice(idx).trim(),
      };
    }
  }
  return { grounded: answer, inferred: null };
}

/**
 * 右侧滑出式上下文追问抽屉（桌面端 440px 右侧抽屉、移动端底部半屏 Sheet），
 * 消除点击追问时的页面上下跳动，并支持节点双向高亮联动。
 */
export default function OntologyAskPanel({
  ontology,
  context,
  onClose,
}: OntologyAskPanelProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AskResponsePayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [customQuestion, setCustomQuestion] = useState("");

  const setSelectedEntityId = useOntologyStore((s) => s.setSelectedEntityId);
  const setFocusedEntityIds = useOntologyStore((s) => s.setFocusedEntityIds);
  const setZoomLayer = useOntologyStore((s) => s.setZoomLayer);
  const zoomLayer = useOntologyStore((s) => s.zoomLayer);

  useEffect(() => {
    if (!context) return;
    setResult(null);
    setErrorMsg(null);
    if (context.selectedQuote) {
      setCustomQuestion(`结合文中这段话「${context.selectedQuote.slice(0, 120)}」，在我司项目里具体怎么落地？`);
    } else {
      setCustomQuestion("");
    }
  }, [context]);

  useEffect(() => {
    if (!context) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [context, onClose]);

  const splitAnswer = useMemo(
    () => (result ? splitGroundedAndInferred(result.answer) : null),
    [result]
  );

  if (!context) return null;

  const handleHighlightNode = (entity: OntologyEntity) => {
    const neededLayer = (entity.layer ?? 0) as 0 | 1 | 2;
    if (neededLayer > zoomLayer) {
      setZoomLayer(neededLayer);
    }
    setSelectedEntityId(entity.id);
    setFocusedEntityIds([entity.id]);
  };

  const runAsk = async (
    presetType: AskPresetType,
    overrideQuestion?: string
  ) => {
    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const resp = await fetch("/api/blog/ask-ontology", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          slug: ontology.slug,
          nodeId: context.nodeId,
          scenarioId: context.scenarioId,
          presetType,
          checkedGateIds: context.checkedGateIds,
          techStack: context.techStack,
          userQuestion: overrideQuestion?.trim() || undefined,
          stream: true,
        }),
      });

      const contentType = resp.headers.get("content-type") || "";
      if (!resp.ok) {
        const data = (await resp.json()) as { error?: string };
        setErrorMsg(data.error || "追问请求失败，请稍后再试。");
        return;
      }

      if (contentType.includes("text/event-stream") && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let streamedText = "";
        let currentEvent = "message";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) {
              currentEvent = "message";
              continue;
            }
            if (line.startsWith("event:")) {
              currentEvent = line.slice(6).trim();
              continue;
            }
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            try {
              const payload = JSON.parse(jsonStr) as Record<string, unknown>;
              if (currentEvent === "delta" && typeof payload.delta === "string") {
                streamedText += payload.delta;
                setResult({
                  ok: true,
                  provider: "doubao",
                  intentMode: "practical_mapping",
                  cached: false,
                  answer: streamedText,
                });
              } else if (currentEvent === "done") {
                setResult(payload as unknown as AskResponsePayload);
              } else if (currentEvent === "error" && typeof payload.error === "string") {
                setErrorMsg(payload.error);
              }
            } catch {
              // ignore partial frame
            }
          }
        }
        return;
      }

      const data = (await resp.json()) as AskResponsePayload & { error?: string };
      setResult(data);
    } catch {
      setErrorMsg("网络异常，暂时无法连接服务端 AI 协读接口。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside
      aria-label="上下文追问抽屉"
      className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:top-0 sm:right-0 sm:bottom-0 z-50 w-full sm:w-[440px] max-h-[82vh] sm:max-h-none flex flex-col rounded-t-2xl sm:rounded-none border-t sm:border-t-0 sm:border-l border-slate-200 bg-white shadow-[0_-10px_40px_rgba(15,23,42,0.12)] sm:shadow-[-12px_0_40px_rgba(15,23,42,0.12)]"
    >
      {/* 抽屉顶栏 */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-4 py-3.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquareText className="h-4 w-4 text-sky-600 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-900 truncate">
              基于本文实证的上下文追问
              {context.nodeLabel ? ` · ${context.nodeLabel}` : ""}
            </h4>
            <p className="text-[11px] text-slate-500">
              按 Esc 关闭 · 回答中的蓝色节点名可点击联动左侧结构图
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer shrink-0"
          aria-label="关闭追问抽屉"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 抽屉内容区 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {context.selectedQuote && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-2 text-[11px] text-slate-700 flex items-start gap-2">
            <Quote className="h-3.5 w-3.5 text-sky-600 shrink-0 mt-0.5" />
            <span className="line-clamp-3 leading-relaxed">
              已选原文：{context.selectedQuote}
            </span>
          </div>
        )}

        {/* 预设诱导按钮（免打字，命中缓存 <100ms） */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            disabled={loading}
            onClick={() => runAsk("how_to_apply")}
            className="rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 font-medium text-sky-800 hover:bg-sky-50 disabled:opacity-50 cursor-pointer"
          >
            在我司项目怎么落地？
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => runAsk("what_breaks")}
            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 font-medium text-rose-800 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
          >
            不这么做哪步翻车？
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => runAsk("when_invalid")}
            className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 font-medium text-amber-800 hover:bg-amber-50 disabled:opacity-50 cursor-pointer"
          >
            什么时候会失效？
          </button>
        </div>

        {/* 补充简短追问（限 300 字） */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customQuestion.trim() || loading) return;
            runAsk(context.presetType || "how_to_apply", customQuestion);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            maxLength={300}
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            placeholder="补充你的具体场景（限 300 字）..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !customQuestion.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span>追问</span>
          </button>
        </form>

        {loading && !result && (
          <div className="flex items-center gap-2 text-xs text-slate-600 py-3">
            <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
            <span>正在结合本文本体与失效边界生成回答…</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {errorMsg}
          </div>
        )}

        {result && splitAnswer && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-b border-slate-100 pb-2">
              <span>
                {result.intentMode === "contrastive_challenge"
                  ? "对比挑战（先给边界再反问校准）"
                  : "工程映射（结合语境给可执行改法）"}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700">
                {PROVIDER_LABELS[result.provider]}
              </span>
            </div>

            {splitAnswer.grounded && (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
                <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-emerald-700">
                  本文实测与边界依据
                </div>
                <div className="whitespace-pre-wrap leading-relaxed text-slate-800">
                  {renderAnswerWithEntityPills(
                    splitAnswer.grounded,
                    ontology.entities,
                    handleHighlightNode
                  )}
                </div>
              </div>
            )}

            {splitAnswer.inferred && (
              <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-amber-800">
                  <Sparkles className="h-3 w-3" />
                  <span>延伸推断 · 非本文实测</span>
                </div>
                <div className="whitespace-pre-wrap leading-relaxed text-slate-700">
                  {renderAnswerWithEntityPills(
                    splitAnswer.inferred,
                    ontology.entities,
                    handleHighlightNode
                  )}
                </div>
              </div>
            )}

            {/* 回答后低门槛继续探针 */}
            {!loading && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    runAsk(
                      "what_breaks",
                      "请举一个真实工程里违反这条结论后翻车的具体反例。"
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  + 举一个真实翻车反例
                </button>
                <button
                  type="button"
                  onClick={() =>
                    runAsk(
                      "how_to_apply",
                      "如果只有 1 个人开发、没有专职基建，怎么把这一步简化到今天就能用？"
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  + 只有 1 人开发怎么简化？
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
