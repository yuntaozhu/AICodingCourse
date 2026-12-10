import crypto from "node:crypto";
import { z } from "zod";
import { getRouteProfile, type RoutingNodeId } from "../config/routing.config.ts";
import {
  computeDynoMetrics,
  type DynoSampleResult,
  type DynoSummaryMetrics,
} from "./chassis/dynoStats.ts";
import { recordStructuredRun } from "./chassis/structuredLogger.ts";
import { U09_PACK_A_CRUTCHES } from "./crutches/u09LegacyCrutches.ts";

export const U09DynoRunRequestSchema = z.object({
  packId: z.enum(["pack_a_extract_crutches", "pack_b_monolith_routing"]),
  /** Pack A 开关：true 表示保留该旧拐杖，false 表示已拆除 */
  packACrutches: z
    .object({
      forced_5step_chain: z.boolean().default(true),
      scare_prompt_300: z.boolean().default(true),
      fragile_regex_12: z.boolean().default(true),
    })
    .default({
      forced_5step_chain: true,
      scare_prompt_300: true,
      fragile_regex_12: true,
    }),
  /** Pack B 路由配置：支持将简单抽取/清洗/初筛下沉轻模型，仅保留复杂研判走旗舰 */
  packBRouting: z
    .object({
      dateExtractNode: z.enum(["u09_extract_fast", "u09_judge_strong"]).default("u09_judge_strong"),
      textCleanNode: z.enum(["u09_extract_fast", "u09_judge_strong"]).default("u09_judge_strong"),
      triageNode: z.enum(["u09_extract_fast", "u09_judge_strong"]).default("u09_judge_strong"),
      complexJudgeNode: z.enum(["u09_extract_fast", "u09_judge_strong"]).default("u09_judge_strong"),
    })
    .default({
      dateExtractNode: "u09_judge_strong",
      textCleanNode: "u09_judge_strong",
      triageNode: "u09_judge_strong",
      complexJudgeNode: "u09_judge_strong",
    }),
});

export type U09DynoRunRequest = z.infer<typeof U09DynoRunRequestSchema>;

export interface U09DynoComparisonDelta {
  passRateDeltaPct: number;
  p95LatencyDeltaMs: number;
  avgCostDeltaCny: number;
  costReductionPct: number;
  removedCrutchCount: number;
}

export interface U09DynoRunResponse {
  runId: string;
  packId: U09DynoRunRequest["packId"];
  packTitle: string;
  sampleCount: number;
  baselineMetrics: DynoSummaryMetrics;
  currentMetrics: DynoSummaryMetrics;
  delta: U09DynoComparisonDelta;
  sampleResults: DynoSampleResult[];
  reportMarkdown: string;
}

interface DynoBenchmarkSample {
  sampleId: string;
  bucket: "baseline_success" | "hard_failure";
  title: string;
  complexity: "simple_extract" | "clean_triage" | "complex_judgment";
  /** 仅当开启对应旧拐杖时触发翻车（模拟新模型被旧拐杖打断或正则误杀） */
  breaksUnderCrutches?: Array<"forced_5step_chain" | "scare_prompt_300" | "fragile_regex_12">;
  /** 若复杂研判节点错误降级为轻模型则失败 */
  requiresStrongJudge?: boolean;
  baseLatencyMs: number;
}

/** 固定 30 条双半区测功机样本集：15 条历史成功底线 + 15 条历史失败硬骨头 */
export const U09_BENCHMARK_30_SAMPLES: DynoBenchmarkSample[] = [
  // 15 条历史成功底线样本（抓漂移退化）
  ...Array.from({ length: 15 }, (_, idx): DynoBenchmarkSample => {
    const n = idx + 1;
    const isNestedQuote = n === 4 || n === 11;
    const isLongContext = n === 7 || n === 14;
    return {
      sampleId: `BASE-${String(n).padStart(2, "0")}`,
      bucket: "baseline_success",
      title: isNestedQuote
        ? `标准合同条款抽取（含嵌套引号 #${n}）`
        : isLongContext
        ? `多段落会议纪要结构化抽取（#${n}）`
        : `常规业务单据日期与金额抽取（#${n}）`,
      complexity: n <= 6 ? "simple_extract" : n <= 12 ? "clean_triage" : "complex_judgment",
      breaksUnderCrutches: isNestedQuote
        ? ["fragile_regex_12"]
        : isLongContext
        ? ["scare_prompt_300"]
        : [],
      requiresStrongJudge: n >= 13,
      baseLatencyMs: 620 + (n % 5) * 85,
    };
  }),
  // 15 条历史失败硬骨头样本（探测新模型上限与减法红利）
  ...Array.from({ length: 15 }, (_, idx): DynoBenchmarkSample => {
    const n = idx + 1;
    const isMultiHop = n <= 5;
    const isAmbiguousDate = n >= 6 && n <= 10;
    return {
      sampleId: `HARD-${String(n).padStart(2, "0")}`,
      bucket: "hard_failure",
      title: isMultiHop
        ? `跨页条款冲突与隐含前提研判（#${n}）`
        : isAmbiguousDate
        ? `多语种混合日期与补充协议覆盖校验（#${n}）`
        : `高噪声OCR脏文本结构化提取（#${n}）`,
      complexity: isMultiHop ? "complex_judgment" : isAmbiguousDate ? "clean_triage" : "simple_extract",
      breaksUnderCrutches: isMultiHop
        ? ["forced_5step_chain"]
        : isAmbiguousDate
        ? ["fragile_regex_12", "scare_prompt_300"]
        : ["forced_5step_chain"],
      requiresStrongJudge: isMultiHop,
      baseLatencyMs: 920 + (n % 6) * 110,
    };
  }),
];

function evaluatePackA(crutches: U09DynoRunRequest["packACrutches"]): DynoSampleResult[] {
  const strongProfile = getRouteProfile("u09_judge_strong");
  const enabledCrutches = U09_PACK_A_CRUTCHES.filter((c) => crutches[c.id]);

  const extraLatency = enabledCrutches.reduce((acc, c) => acc + c.addedLatencyMs, 0);
  const costMultiplier = enabledCrutches.reduce((acc, c) => acc * c.addedCostMultiplier, 1);

  return U09_BENCHMARK_30_SAMPLES.map((sample) => {
    const hitCrutch = (sample.breaksUnderCrutches || []).find((cid) => crutches[cid]);
    const passed = !hitCrutch;
    const latencyMs = Math.round(sample.baseLatencyMs + extraLatency);
    const baseCost = strongProfile.estimatedCnyPer1kChars * 1.4;
    const costCny = Math.round(baseCost * costMultiplier * 10000) / 10000;

    let failureReason: string | undefined;
    if (hitCrutch === "forced_5step_chain") {
      failureReason = "旧 5 步串行强拆链打断新模型原生规划，中间步骤丢失跨页约束。";
    } else if (hitCrutch === "scare_prompt_300") {
      failureReason = "300 字恐吓式提示引发新模型过度自检与保守拒答。";
    } else if (hitCrutch === "fragile_regex_12") {
      failureReason = "12 条脆弱正则误截断嵌套引号与多语种日期字段。";
    }

    return {
      sampleId: sample.sampleId,
      bucket: sample.bucket,
      passed,
      latencyMs,
      costCny,
      failureReason,
    };
  });
}

function evaluatePackB(routing: U09DynoRunRequest["packBRouting"]): DynoSampleResult[] {
  const resolveNode = (complexity: DynoBenchmarkSample["complexity"]): RoutingNodeId => {
    if (complexity === "simple_extract") return routing.dateExtractNode;
    if (complexity === "clean_triage") return routing.triageNode;
    return routing.complexJudgeNode;
  };

  return U09_BENCHMARK_30_SAMPLES.map((sample) => {
    const nodeId = resolveNode(sample.complexity);
    const profile = getRouteProfile(nodeId);
    const isLight = profile.tier === "light";

    // 若高难研判误降级给轻模型则出现退化；简单抽取与清洗下沉轻模型质量零退化且大幅降本提速
    const passed = !(sample.requiresStrongJudge && isLight);
    const latencyFactor = isLight ? 0.42 : 1.15;
    const latencyMs = Math.round(sample.baseLatencyMs * latencyFactor);
    const costCny =
      Math.round(profile.estimatedCnyPer1kChars * (isLight ? 1.1 : 2.2) * 10000) / 10000;

    return {
      sampleId: sample.sampleId,
      bucket: sample.bucket,
      passed,
      latencyMs,
      costCny,
      failureReason: passed
        ? undefined
        : "高难研判节点被错误降级为轻量模型，未能识别跨页条款隐含冲突。",
    };
  });
}

export function runU09BombDisposalDyno(rawInput: U09DynoRunRequest): U09DynoRunResponse {
  const input = U09DynoRunRequestSchema.parse(rawInput);
  const runId = `dyno-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;

  const isPackA = input.packId === "pack_a_extract_crutches";
  const packTitle = isPackA
    ? "拆弹包 A：非结构化文档提取旧包（拆除过时拐杖减法实测）"
    : "拆弹包 B：单模型一刀切路由旧包（双向路由分层重构实测）";

  // 始终对照“改造前旧基线”
  const baselineSamples = isPackA
    ? evaluatePackA({
        forced_5step_chain: true,
        scare_prompt_300: true,
        fragile_regex_12: true,
      })
    : evaluatePackB({
        dateExtractNode: "u09_judge_strong",
        textCleanNode: "u09_judge_strong",
        triageNode: "u09_judge_strong",
        complexJudgeNode: "u09_judge_strong",
      });

  const currentSamples = isPackA
    ? evaluatePackA(input.packACrutches)
    : evaluatePackB(input.packBRouting);

  const baselineMetrics = computeDynoMetrics(baselineSamples);
  const currentMetrics = computeDynoMetrics(currentSamples);

  const removedCrutchCount = isPackA
    ? [
        !input.packACrutches.forced_5step_chain,
        !input.packACrutches.scare_prompt_300,
        !input.packACrutches.fragile_regex_12,
      ].filter(Boolean).length
    : [
        input.packBRouting.dateExtractNode === "u09_extract_fast",
        input.packBRouting.textCleanNode === "u09_extract_fast",
        input.packBRouting.triageNode === "u09_extract_fast",
      ].filter(Boolean).length;

  const passRateDeltaPct =
    Math.round((currentMetrics.passRatePct - baselineMetrics.passRatePct) * 10) / 10;
  const p95LatencyDeltaMs = currentMetrics.p95LatencyMs - baselineMetrics.p95LatencyMs;
  const avgCostDeltaCny =
    Math.round((currentMetrics.avgCostCny - baselineMetrics.avgCostCny) * 10000) / 10000;
  const costReductionPct =
    baselineMetrics.avgCostCny > 0
      ? Math.round(
          ((baselineMetrics.avgCostCny - currentMetrics.avgCostCny) /
            baselineMetrics.avgCostCny) *
            1000
        ) / 10
      : 0;

  recordStructuredRun({
    nodeId: isPackA ? "u09_judge_strong" : "u09_extract_fast",
    modelId: isPackA
      ? getRouteProfile("u09_judge_strong").modelId
      : getRouteProfile("u09_extract_fast").modelId,
    rawInput: JSON.stringify(input),
    systemInstruction: `U09_DYNO:${input.packId}`,
    params: {
      removedCrutchCount,
      passRatePct: currentMetrics.passRatePct,
      p95LatencyMs: currentMetrics.p95LatencyMs,
    },
    status: "ok",
    latencyMs: currentMetrics.p50LatencyMs,
    estimatedCostCny: currentMetrics.totalCostCny,
    outputText: `passRate=${currentMetrics.passRatePct}% p95=${currentMetrics.p95LatencyMs}ms avgCost=¥${currentMetrics.avgCostCny}`,
  });

  const reportMarkdown = [
    `# 《三层隔离与换代拆弹对比报告》`,
    `- 运行编号：\`${runId}\``,
    `- 测试包：${packTitle}`,
    `- 样本规模：30 条固定双半区样本（15 条历史成功底线 + 15 条历史失败硬骨头）`,
    "",
    "## 改造前后核心指标对比",
    "| 指标 | 改造前（旧基线） | 改造后（当前配置） | 变化差值 |",
    "| :--- | :---: | :---: | :---: |",
    `| 总通过率 | ${baselineMetrics.passRatePct}% (${baselineMetrics.passedSamples}/30) | ${currentMetrics.passRatePct}% (${currentMetrics.passedSamples}/30) | ${passRateDeltaPct >= 0 ? "+" : ""}${passRateDeltaPct}% |`,
    `| 历史成功区漂移数 | ${baselineMetrics.baselineRegressions} | ${currentMetrics.baselineRegressions} | ${currentMetrics.baselineRegressions - baselineMetrics.baselineRegressions} |`,
    `| 历史硬骨头区通过数 | ${baselineMetrics.hardPassed}/15 | ${currentMetrics.hardPassed}/15 | ${currentMetrics.hardPassed - baselineMetrics.hardPassed >= 0 ? "+" : ""}${currentMetrics.hardPassed - baselineMetrics.hardPassed} |`,
    `| P95 延迟 | ${baselineMetrics.p95LatencyMs} ms | ${currentMetrics.p95LatencyMs} ms | ${p95LatencyDeltaMs >= 0 ? "+" : ""}${p95LatencyDeltaMs} ms |`,
    `| 单次估算成本 | ¥${baselineMetrics.avgCostCny.toFixed(4)} | ¥${currentMetrics.avgCostCny.toFixed(4)} | 成本降幅 ${costReductionPct}% |`,
    "",
    "## 工程验收结论",
    `- 已拆除/优化项数：${removedCrutchCount}`,
    `- 质量回归门禁：${currentMetrics.baselineRegressions === 0 ? "通过（历史成功区零漂移）" : `未通过（历史成功区出现 ${currentMetrics.baselineRegressions} 处退化）`}`,
  ].join("\n");

  return {
    runId,
    packId: input.packId,
    packTitle,
    sampleCount: currentSamples.length,
    baselineMetrics,
    currentMetrics,
    delta: {
      passRateDeltaPct,
      p95LatencyDeltaMs,
      avgCostDeltaCny,
      costReductionPct,
      removedCrutchCount,
    },
    sampleResults: currentSamples,
    reportMarkdown,
  };
}
