import { useState } from "react";
import { Download, Play, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { runU09DynoApi, type U09DynoRunResponseDto } from "@/lib/apiClient";

export default function U09BombDisposalDyno() {
  const [packId, setPackId] = useState<"pack_a_extract_crutches" | "pack_b_monolith_routing">(
    "pack_a_extract_crutches"
  );

  // Pack A 开关（默认全部开启旧拐杖，勾选取消即代表“拆除该拐杖”）
  const [keep5StepChain, setKeep5StepChain] = useState(false);
  const [keepScarePrompt, setKeepScarePrompt] = useState(false);
  const [keepFragileRegex, setKeepFragileRegex] = useState(false);

  // Pack B 节点路由配置
  const [dateExtractNode, setDateExtractNode] = useState<"u09_extract_fast" | "u09_judge_strong">(
    "u09_extract_fast"
  );
  const [textCleanNode, setTextCleanNode] = useState<"u09_extract_fast" | "u09_judge_strong">(
    "u09_extract_fast"
  );
  const [triageNode, setTriageNode] = useState<"u09_extract_fast" | "u09_judge_strong">(
    "u09_extract_fast"
  );
  const [complexJudgeNode, setComplexJudgeNode] = useState<
    "u09_extract_fast" | "u09_judge_strong"
  >("u09_judge_strong");

  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<U09DynoRunResponseDto | null>(null);

  const handleRunDyno = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await runU09DynoApi({
        packId,
        packACrutches: {
          forced_5step_chain: keep5StepChain,
          scare_prompt_300: keepScarePrompt,
          fragile_regex_12: keepFragileRegex,
        },
        packBRouting: {
          dateExtractNode,
          textCleanNode,
          triageNode,
          complexJudgeNode,
        },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "测功机运行失败，请稍后重试。");
    } finally {
      setRunning(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const blob = new Blob([result.reportMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `u09-bomb-disposal-report-${result.runId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-sky-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-semibold text-sky-700">
            TRACK 03 · U09 历史遗留拆弹包与 30 条双半区测功机运行器
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            现场开关旧拐杖与双向路由，用数据验证换代减法红利
          </h3>
          <p className="text-xs text-slate-600 max-w-2xl">
            固定 30 条样本（15 条历史成功底线抓漂移 + 15 条历史失败硬骨头探上限），实时对比改造前后的通过率、P95 延迟与单次成本。
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunDyno}
          disabled={running}
          className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{running ? "正在批跑 30 条样本..." : "运行 30 条测功机对照"}</span>
        </button>
      </div>

      {/* Pack Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPackId("pack_a_extract_crutches")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
            packId === "pack_a_extract_crutches"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
        >
          拆弹包 A：文档提取旧拐杖（5 步强拆 + 恐吓词 + 12 正则）
        </button>
        <button
          type="button"
          onClick={() => setPackId("pack_b_monolith_routing")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
            packId === "pack_b_monolith_routing"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
        >
          拆弹包 B：单模型一刀切路由（双向路由分层配置）
        </button>
      </div>

      {/* Controls */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
        <div className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-sky-700" />
          <span>
            {packId === "pack_a_extract_crutches"
              ? "取消勾选以「拆除」旧拐杖模块（保留底盘层结构校验）："
              : "按节点复杂度配置路由（轻量提取档 vs 旗舰研判档）："}
          </span>
        </div>

        {packId === "pack_a_extract_crutches" ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="p-3 rounded-lg border border-slate-200 bg-white flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={keep5StepChain}
                onChange={(e) => setKeep5StepChain(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <div className="font-semibold text-slate-900">保留 5 步串行强拆链</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  未勾选 = 已拆除（交由新模型原生规划）
                </div>
              </div>
            </label>
            <label className="p-3 rounded-lg border border-slate-200 bg-white flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={keepScarePrompt}
                onChange={(e) => setKeepScarePrompt(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <div className="font-semibold text-slate-900">保留 300 字恐吓提示词</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  未勾选 = 已拆除（改由底盘 Schema 校验兜底）
                </div>
              </div>
            </label>
            <label className="p-3 rounded-lg border border-slate-200 bg-white flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={keepFragileRegex}
                onChange={(e) => setKeepFragileRegex(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <div className="font-semibold text-slate-900">保留 12 条脆弱正则兜底</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  未勾选 = 已拆除（避免误截断嵌套引号）
                </div>
              </div>
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "日期抽取节点", val: dateExtractNode, set: setDateExtractNode },
              { label: "文本清洗节点", val: textCleanNode, set: setTextCleanNode },
              { label: "常规初筛节点", val: triageNode, set: setTriageNode },
              { label: "复杂条款研判节点", val: complexJudgeNode, set: setComplexJudgeNode },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5">
                <div className="font-semibold text-slate-900">{item.label}</div>
                <select
                  value={item.val}
                  onChange={(e) =>
                    item.set(e.target.value as "u09_extract_fast" | "u09_judge_strong")
                  }
                  className="w-full px-2 py-1.5 rounded-md border border-slate-300 bg-slate-50 text-xs"
                >
                  <option value="u09_extract_fast">轻量提取档（低延迟低成本）</option>
                  <option value="u09_judge_strong">旗舰研判档（高难推理上限）</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-700">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-2 text-slate-800 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{result.packTitle}</span>
            </div>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载《三层隔离与换代拆弹对比报告》(.md)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <div className="text-[11px] font-mono text-slate-500">总通过率（30 条双半区）</div>
              <div className="text-xl font-bold font-mono text-slate-900">
                {result.baselineMetrics.passRatePct}% → {result.currentMetrics.passRatePct}%
              </div>
              <div className="text-xs text-emerald-700 font-medium">
                变化：{result.delta.passRateDeltaPct >= 0 ? "+" : ""}
                {result.delta.passRateDeltaPct}%（成功区漂移 {result.currentMetrics.baselineRegressions} 条）
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <div className="text-[11px] font-mono text-slate-500">P95 延迟</div>
              <div className="text-xl font-bold font-mono text-slate-900">
                {result.baselineMetrics.p95LatencyMs}ms → {result.currentMetrics.p95LatencyMs}ms
              </div>
              <div className="text-xs text-sky-700 font-medium">
                差值：{result.delta.p95LatencyDeltaMs >= 0 ? "+" : ""}
                {result.delta.p95LatencyDeltaMs}ms
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
              <div className="text-[11px] font-mono text-slate-500">单次估算成本</div>
              <div className="text-xl font-bold font-mono text-slate-900">
                ¥{result.baselineMetrics.avgCostCny.toFixed(4)} → ¥
                {result.currentMetrics.avgCostCny.toFixed(4)}
              </div>
              <div className="text-xs text-emerald-700 font-medium">
                降本幅度：{result.delta.costReductionPct}%
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
