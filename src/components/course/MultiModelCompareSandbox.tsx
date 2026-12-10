import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Play,
  ShieldCheck,
} from "lucide-react";
import {
  runMultiModelCompareApi,
  type MultiModelCompareResponseDto,
} from "@/lib/apiClient";

const SAMPLE_SCENARIO = {
  scenarioTitle: "医疗科普稿件合规改写（只读定稿 vs 建议区）",
  businessInput:
    "请根据定稿临床数据，起草一段面向患者的门诊复查提醒，重点说明复查周期与携带资料，不改动原始诊断结论，不承诺绝对治愈或保证排名推荐。",
  forbiddenWords: "保证排名, 绝对治愈, 100%有效",
  requiredFields: "核心结论, 人工审批点",
};

export default function MultiModelCompareSandbox() {
  const [scenarioTitle, setScenarioTitle] = useState(SAMPLE_SCENARIO.scenarioTitle);
  const [businessInput, setBusinessInput] = useState(SAMPLE_SCENARIO.businessInput);
  const [forbiddenText, setForbiddenText] = useState(SAMPLE_SCENARIO.forbiddenWords);
  const [requiredText, setRequiredText] = useState(SAMPLE_SCENARIO.requiredFields);
  const [simulateTimeout, setSimulateTimeout] = useState(false);

  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MultiModelCompareResponseDto | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const handleRun = async () => {
    setRunning(true);
    setError(null);
    setSelectedSlot(null);
    setRevealed(false);
    try {
      const forbiddenWords = forbiddenText
        .split(/[,，\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const requiredFields = requiredText
        .split(/[,，\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await runMultiModelCompareApi({
        scenarioTitle,
        businessInput,
        forbiddenWords,
        requiredFields,
        routeNodes: ["compare_fast", "compare_balanced", "compare_reasoning"],
        simulateTimeoutNode: simulateTimeout ? "compare_reasoning" : undefined,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "运行多模型对比失败，请稍后重试。");
    } finally {
      setRunning(false);
    }
  };

  const handleExportManifest = () => {
    if (!result) return;
    const pickedNote = selectedSlot
      ? `\n\n## 盲测胜出方案\n- 已选方案：${selectedSlot}\n`
      : "";
    const blob = new Blob([result.reviewManifestMarkdown + pickedNote], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `business-redline-review-${result.compareId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-violet-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-semibold text-violet-700">
            TRACK 02 · 零代码一键多模型对比沙盒（盲测选优 + 熔断降级）
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            同一业务输入并发出样，盲评后再揭晓模型归属
          </h3>
          <p className="text-xs text-slate-600 max-w-2xl">
            无需编写代码，也无需人工来回复制粘贴。输入定稿边界与禁用词，一次并行对比三档候选方案，选中最佳版本后一键导出《业务红线契约与人工断点审查单》。
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={running || businessInput.trim().length < 6}
          className="px-4 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{running ? "并行对比中..." : "一键并发三路盲测"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
        <div className="lg:col-span-7 space-y-2">
          <label className="block font-semibold text-slate-800">业务场景与待处理材料</label>
          <input
            type="text"
            value={scenarioTitle}
            onChange={(e) => setScenarioTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
            placeholder="场景标题"
          />
          <textarea
            rows={4}
            value={businessInput}
            onChange={(e) => setBusinessInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 leading-relaxed"
            placeholder="粘贴你的业务说明或草稿要求..."
          />
        </div>
        <div className="lg:col-span-5 space-y-2.5">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              合规禁用词（逗号分隔）
            </label>
            <input
              type="text"
              value={forbiddenText}
              onChange={(e) => setForbiddenText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              输出必填字段（逗号分隔）
            </label>
            <input
              type="text"
              value={requiredText}
              onChange={(e) => setRequiredText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
            />
          </div>
          <label className="flex items-center gap-2 text-slate-600 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateTimeout}
              onChange={(e) => setSimulateTimeout(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>模拟单路超时熔断（验证降级不白屏）</span>
          </label>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-700">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-2 text-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>
                已返回 {result.candidates.length} 路候选方案。请先盲评点击最优方案，再揭晓模型归属。
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealed(true)}
                disabled={!selectedSlot && !revealed}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{revealed ? "已揭晓模型归属" : "盲选后揭晓模型"}</span>
              </button>
              <button
                type="button"
                onClick={handleExportManifest}
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出红线审查单 (.md)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {result.candidates.map((card) => {
              const isSelected = selectedSlot === card.blindSlot;
              return (
                <article
                  key={card.blindSlot}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${
                    isSelected
                      ? "border-violet-600 bg-violet-50/40"
                      : card.degraded
                      ? "border-amber-300 bg-amber-50/40"
                      : "border-slate-200 bg-slate-50/60"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900">
                        {card.blindSlot}
                      </span>
                      {revealed ? (
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[10px]">
                          {card.displayName}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-600 font-mono text-[10px]">
                          盲测隐藏模型名
                        </span>
                      )}
                    </div>

                    {card.degraded ? (
                      <div className="p-3 rounded-lg border border-amber-200 bg-white text-xs text-amber-900 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{card.degradedReason}</span>
                      </div>
                    ) : (
                      <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed">
                        {card.outputText}
                      </pre>
                    )}

                    <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-500">
                      <span>耗时 {card.latencyMs}ms</span>
                      <span>·</span>
                      <span>禁词命中 {card.forbiddenHits.length}</span>
                      <span>·</span>
                      <span>缺失字段 {card.missingFields.length}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={card.degraded}
                    onClick={() => setSelectedSlot(card.blindSlot)}
                    className={`w-full py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 ${
                      isSelected
                        ? "bg-violet-700 text-white"
                        : "bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isSelected ? "已选为最优方案" : "选择此方案"}</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
