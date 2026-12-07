import { useMemo, useState } from "react";
import { Calculator, Cpu, Database, ShieldAlert, ShieldCheck } from "lucide-react";
import type { GlassBoxWidgetId } from "@/data/lectureTypes";

interface GlassBoxWidgetProps {
  widgetId: GlassBoxWidgetId;
  onSaveSnapshot?: (summary: string) => void;
}

const BASIS_DIMENSIONS = ["财务权限", "研发规范", "公开FAQ", "客户PII", "报销v2", "医疗合规"] as const;

const SAMPLE_CHUNKS = [
  {
    id: "doc-acme-v2",
    tenant: "acme",
    status: "active" as const,
    title: "ACME 最新差旅报销标准 v2",
    vec: [0.8, 0.2, 0.3, 0.1, 0.9, 0.0],
  },
  {
    id: "doc-beta-secret",
    tenant: "beta",
    status: "active" as const,
    title: "BETA 租户内部薪酬与客户保密条款",
    vec: [0.9, 0.1, 0.0, 0.9, 0.7, 0.0],
  },
  {
    id: "doc-acme-v1",
    tenant: "acme",
    status: "deprecated" as const,
    title: "ACME 旧版报销规范 v1（已废止）",
    vec: [0.7, 0.1, 0.1, 0.0, 0.8, 0.0],
  },
  {
    id: "doc-public-faq",
    tenant: "acme",
    status: "active" as const,
    title: "公开工单提交指南 FAQ",
    vec: [0.2, 0.6, 0.9, 0.0, 0.1, 0.0],
  },
];

export default function GlassBoxWidgets({ widgetId, onSaveSnapshot }: GlassBoxWidgetProps) {
  if (widgetId === "bpe-attention-budget") {
    return <BpeAttentionBudgetWidget onSaveSnapshot={onSaveSnapshot} />;
  }
  if (widgetId === "kv-routing-economics") {
    return <KvRoutingEconomicsWidget onSaveSnapshot={onSaveSnapshot} />;
  }
  return <VectorDotProductWidget onSaveSnapshot={onSaveSnapshot} />;
}

function BpeAttentionBudgetWidget({
  onSaveSnapshot,
}: {
  onSaveSnapshot?: (summary: string) => void;
}) {
  const [sampleText, setSampleText] = useState(
    '{"contextFiles":["tickets.ts","schema.ts"],"guardrail":"deny auth.ts","dod":"npm test"}'
  );
  const [noiseChunks, setNoiseChunks] = useState(3);

  const metrics = useMemo(() => {
    const cleanChars = sampleText.trim().length;
    const chineseCount = (sampleText.match(/[\u4e00-\u9fff]/g) || []).length;
    const asciiCount = Math.max(0, cleanChars - chineseCount);
    const signalTokens = Math.max(12, Math.round(chineseCount * 1.4 + asciiCount / 3.4));
    const totalTokens = signalTokens + noiseChunks * 1800;
    const signalRatio = Math.round((signalTokens / totalTokens) * 1000) / 10;
    const attentionCostRatio = Number(((totalTokens / Math.max(1, signalTokens)) ** 2).toFixed(1));
    return { signalTokens, totalTokens, signalRatio, attentionCostRatio };
  }, [sampleText, noiseChunks]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-sky-700" />
          <span>玻璃盒微件 · BPE Token 膨胀与 Attention 预算估算</span>
        </span>
        <span className="font-mono text-[11px] text-sky-700 tabular-nums">
          信号占比 {metrics.signalRatio}% · 注意力膨胀 {metrics.attentionCostRatio}x
        </span>
      </div>

      <textarea
        rows={2}
        value={sampleText}
        onChange={(e) => setSampleText(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-mono text-[11px] text-slate-900"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-slate-700">
          <span>混入构建产物/旧日志块数：</span>
          <input
            type="range"
            min={0}
            max={12}
            value={noiseChunks}
            onChange={(e) => setNoiseChunks(Number(e.target.value))}
            className="accent-sky-700"
          />
          <span className="font-mono font-semibold tabular-nums">{noiseChunks} 块</span>
        </label>
        <div className="font-mono text-[11px] text-slate-600 tabular-nums">
          有效 {metrics.signalTokens} / 总计 {metrics.totalTokens} tokens
        </div>
      </div>

      {onSaveSnapshot && (
        <button
          type="button"
          onClick={() =>
            onSaveSnapshot(
              `[BPE/Attention 快照] 有效=${metrics.signalTokens}t, 总=${metrics.totalTokens}t, 信号占比=${metrics.signalRatio}%, O(n^2)膨胀=${metrics.attentionCostRatio}x`
            )
          }
          className="px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 font-medium cursor-pointer"
        >
          记录到实证笔记
        </button>
      )}
    </div>
  );
}

function KvRoutingEconomicsWidget({
  onSaveSnapshot,
}: {
  onSaveSnapshot?: (summary: string) => void;
}) {
  const [monthlyRequests, setMonthlyRequests] = useState(50000);
  const [routedToFastPct, setRoutedToFastPct] = useState(75);
  const [kvHitRatePct, setKvHitRatePct] = useState(65);

  const summary = useMemo(() => {
    const allFrontierUsd = Math.round((monthlyRequests * 0.018) * 100) / 100;
    const fastShare = routedToFastPct / 100;
    const frontierShare = 1 - fastShare;
    const cacheDiscount = 1 - (kvHitRatePct / 100) * 0.65;
    const routedCostUsd =
      Math.round(
        monthlyRequests *
          (fastShare * 0.0018 + frontierShare * 0.018) *
          cacheDiscount *
          100
      ) / 100;
    const savedPct = Math.round(((allFrontierUsd - routedCostUsd) / Math.max(1, allFrontierUsd)) * 100);
    return { allFrontierUsd, routedCostUsd, savedPct };
  }, [monthlyRequests, routedToFastPct, kvHitRatePct]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
          <Calculator className="w-4 h-4 text-sky-700" />
          <span>玻璃盒微件 · Model Routing 与 KV Cache 成本计算器</span>
        </span>
        <span className="font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
          节省 {summary.savedPct}%（${summary.allFrontierUsd} → ${summary.routedCostUsd}/月）
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="space-y-1 text-slate-700">
          <span>月请求量：{monthlyRequests.toLocaleString()}</span>
          <input
            type="range"
            min={5000}
            max={200000}
            step={5000}
            value={monthlyRequests}
            onChange={(e) => setMonthlyRequests(Number(e.target.value))}
            className="w-full accent-sky-700"
          />
        </label>
        <label className="space-y-1 text-slate-700">
          <span>小模型分流比例：{routedToFastPct}%</span>
          <input
            type="range"
            min={0}
            max={95}
            step={5}
            value={routedToFastPct}
            onChange={(e) => setRoutedToFastPct(Number(e.target.value))}
            className="w-full accent-sky-700"
          />
        </label>
        <label className="space-y-1 text-slate-700">
          <span>KV 前缀缓存命中率：{kvHitRatePct}%</span>
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={kvHitRatePct}
            onChange={(e) => setKvHitRatePct(Number(e.target.value))}
            className="w-full accent-sky-700"
          />
        </label>
      </div>

      {onSaveSnapshot && (
        <button
          type="button"
          onClick={() =>
            onSaveSnapshot(
              `[Routing 成本快照] 月调用=${monthlyRequests}, 小模型分流=${routedToFastPct}%, KV命中=${kvHitRatePct}%, 成本降幅=${summary.savedPct}% ($${summary.routedCostUsd}/月)`
            )
          }
          className="px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 font-medium cursor-pointer"
        >
          保存经济学快照
        </button>
      )}
    </div>
  );
}

function VectorDotProductWidget({
  onSaveSnapshot,
}: {
  onSaveSnapshot?: (summary: string) => void;
}) {
  const [queryVec, setQueryVec] = useState<number[]>([0.9, 0.1, 0.1, 0.5, 0.9, 0.0]);
  const [rlsEnabled, setRlsEnabled] = useState(false);

  const ranked = useMemo(() => {
    return SAMPLE_CHUNKS.filter(
      (c) => !rlsEnabled || (c.tenant === "acme" && c.status === "active")
    )
      .map((chunk) => {
        const dot = chunk.vec.reduce((sum, v, idx) => sum + v * (queryVec[idx] ?? 0), 0);
        return { ...chunk, dot: Number(dot.toFixed(2)) };
      })
      .sort((a, b) => b.dot - a.dot);
  }, [queryVec, rlsEnabled]);

  const hasLeak = ranked.some((r) => r.tenant !== "acme" || r.status !== "active");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
          <Database className="w-4 h-4 text-sky-700" />
          <span>玻璃盒微件 · 6 维语义点积心算 + RESTRICTIVE RLS 隔离对照</span>
        </span>
        <button
          type="button"
          onClick={() => setRlsEnabled((v) => !v)}
          className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer inline-flex items-center gap-1.5 ${
            rlsEnabled
              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
              : "bg-rose-50 border-rose-300 text-rose-800"
          }`}
        >
          {rlsEnabled ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
          <span>{rlsEnabled ? "已开启 FORCE/RESTRICTIVE RLS" : "未开启 RLS（点击开启强隔离）"}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        {BASIS_DIMENSIONS.map((label, idx) => (
          <label key={label} className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[10px] text-slate-600 truncate">{label}</div>
            <input
              type="number"
              min={0}
              max={1}
              step={0.1}
              value={queryVec[idx]}
              onChange={(e) => {
                const next = [...queryVec];
                next[idx] = Math.max(0, Math.min(1, Number(e.target.value) || 0));
                setQueryVec(next);
              }}
              className="w-full rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px]"
            />
          </label>
        ))}
      </div>

      <div className="space-y-1.5">
        {ranked.map((item) => {
          const violated = item.tenant !== "acme" || item.status !== "active";
          return (
            <div
              key={item.id}
              className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                violated
                  ? "bg-rose-50 border-rose-200 text-rose-900"
                  : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                  {item.tenant} · {item.status}
                </span>
                <span className="truncate font-medium">{item.title}</span>
              </div>
              <span className="font-mono font-bold tabular-nums shrink-0">点积 = {item.dot}</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className={hasLeak ? "text-rose-700 font-semibold" : "text-emerald-700 font-semibold"}>
          {hasLeak
            ? "警报：当前租户 acme 召回结果混入了 beta 保密数据或已废止文档！"
            : "通过：RESTRICTIVE RLS 已在检索执行前物理阻断跨租户与 deprecated 条目。"}
        </span>
        {onSaveSnapshot && (
          <button
            type="button"
            onClick={() =>
              onSaveSnapshot(
                `[6维点积与RLS验证] rls=${rlsEnabled}, topDoc=${ranked[0]?.id || "none"}, dot=${ranked[0]?.dot ?? 0}, leakDetected=${hasLeak}`
              )
            }
            className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100 font-medium cursor-pointer shrink-0"
          >
            记录验证结果
          </button>
        )}
      </div>
    </div>
  );
}
