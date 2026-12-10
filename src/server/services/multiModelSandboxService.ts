import crypto from "node:crypto";
import { z } from "zod";
import { createGeminiClient } from "./aiService.ts";
import {
  getRouteProfile,
  type RoutingNodeId,
} from "../config/routing.config.ts";
import { runWithCircuitBreaker } from "./chassis/circuitBreaker.ts";
import { recordStructuredRun } from "./chassis/structuredLogger.ts";

export const MultiModelCompareRequestSchema = z.object({
  scenarioTitle: z.string().min(2).max(120).default("业务边界与文案合规对照"),
  businessInput: z.string().min(6).max(4000),
  forbiddenWords: z.array(z.string().min(1).max(40)).max(15).default([]),
  requiredFields: z.array(z.string().min(1).max(40)).max(10).default([]),
  routeNodes: z
    .array(z.enum(["compare_fast", "compare_balanced", "compare_reasoning"]))
    .min(2)
    .max(3)
    .default(["compare_fast", "compare_balanced", "compare_reasoning"]),
  /** 仅用于测试或演示单路超时熔断降级 */
  simulateTimeoutNode: z
    .enum(["compare_fast", "compare_balanced", "compare_reasoning"])
    .optional(),
});

export type MultiModelCompareRequest = z.infer<typeof MultiModelCompareRequestSchema>;

export interface BlindCandidateCard {
  blindSlot: "方案 A" | "方案 B" | "方案 C";
  nodeId: RoutingNodeId;
  displayName: string;
  modelId: string;
  tier: "light" | "balanced" | "flagship";
  ok: boolean;
  degraded: boolean;
  degradedReason?: string;
  outputText: string;
  forbiddenHits: string[];
  missingFields: string[];
  latencyMs: number;
  estimatedCostCny: number;
  executionMode: "live_api" | "deterministic_preview";
}

export interface MultiModelCompareResponse {
  compareId: string;
  createdAt: string;
  scenarioTitle: string;
  candidates: BlindCandidateCard[];
  reviewManifestMarkdown: string;
}

const BLIND_SLOTS: Array<"方案 A" | "方案 B" | "方案 C"> = ["方案 A", "方案 B", "方案 C"];

function buildDeterministicPreviewOutput(
  nodeId: RoutingNodeId,
  input: MultiModelCompareRequest
): string {
  const fieldLines =
    input.requiredFields.length > 0
      ? input.requiredFields.map((f) => `- **${f}**：已按只读定稿边界核对，待人工确认后落盘。`)
      : ["- **核心结论**：基于原始材料整理，未新增未核实主张。", "- **人工审批点**：对外发送前须由负责人核对差异清单。"];

  if (nodeId === "compare_fast") {
    return [
      `【建议草案 · 快速整理】`,
      `针对输入「${input.businessInput.slice(0, 60)}...」生成简明版本：`,
      ...fieldLines,
      "提示：快速档偏简洁，建议核对是否遗漏细则。",
    ].join("\n");
  }

  if (nodeId === "compare_balanced") {
    return [
      `【建议草案 · 结构化均衡版】`,
      `1. 边界检查：保持只读定稿区不变，仅在建议区输出修改意见。`,
      `2. 必填字段核验：`,
      ...fieldLines,
      `3. 风险提醒：涉及外部发布或客户沟通前自动挂起，等待人工审批确认。`,
    ].join("\n");
  }

  return [
    `【建议草案 · 深度审校与反例核查版】`,
    `1. 原文依据核对：严格限定在输入材料范围内，不补全无出处数据。`,
    `2. 必备字段完整度：`,
    ...fieldLines,
    `3. 潜在红线排查：已排查禁用词（${input.forbiddenWords.length > 0 ? input.forbiddenWords.join("、") : "默认合规红线"}），建议由业务负责人复核边界条款后再放行。`,
  ].join("\n");
}

function checkBoundaryCompliance(
  outputText: string,
  forbiddenWords: string[],
  requiredFields: string[]
) {
  const forbiddenHits = forbiddenWords.filter((w) => w && outputText.includes(w));
  const missingFields = requiredFields.filter((f) => f && !outputText.includes(f));
  return { forbiddenHits, missingFields };
}

export async function runMultiModelCompareSandbox(
  rawInput: MultiModelCompareRequest
): Promise<MultiModelCompareResponse> {
  const input = MultiModelCompareRequestSchema.parse(rawInput);
  const compareId = `cmp-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const aiClient = createGeminiClient();

  const systemInstruction = [
    "你是零代码业务协作助手。你只能输出建议区（Proposal）草案，不得修改人类定稿。",
    input.requiredFields.length > 0
      ? `输出必须包含以下字段标题：${input.requiredFields.join("、")}。`
      : "",
    input.forbiddenWords.length > 0
      ? `输出严禁出现以下禁用词：${input.forbiddenWords.join("、")}。`
      : "",
    "若缺少原始依据，必须显式注明「待补充原始出处」，不得编造。",
  ]
    .filter(Boolean)
    .join("\n");

  const results = await Promise.all(
    input.routeNodes.map(async (nodeId, idx) => {
      const profile = getRouteProfile(nodeId);
      const isSimulatedTimeout = input.simulateTimeoutNode === nodeId;

      const guarded = await runWithCircuitBreaker<{
        text: string;
        mode: "live_api" | "deterministic_preview";
      }>({
        profile,
        inputChars: input.businessInput.length + systemInstruction.length,
        timeoutOverrideMs: isSimulatedTimeout ? 25 : profile.timeoutMs,
        maxRetriesOverride: isSimulatedTimeout ? 0 : profile.maxRetries,
        task: async () => {
          if (isSimulatedTimeout) {
            await new Promise((resolve) => setTimeout(resolve, 80));
            return { payload: { text: "", mode: "deterministic_preview" as const }, outputChars: 0 };
          }

          if (aiClient) {
            const resp = await aiClient.models.generateContent({
              model: profile.modelId,
              contents: input.businessInput,
              config: {
                systemInstruction,
                temperature: profile.temperature,
              },
            });
            const text = resp.text ?? "";
            return {
              payload: { text, mode: "live_api" as const },
              outputChars: text.length,
            };
          }

          const previewText = buildDeterministicPreviewOutput(nodeId, input);
          return {
            payload: { text: previewText, mode: "deterministic_preview" as const },
            outputChars: previewText.length,
          };
        },
      });

      const outputText = guarded.ok && guarded.data ? guarded.data.text : "";
      const executionMode =
        guarded.ok && guarded.data ? guarded.data.mode : "deterministic_preview";
      const compliance = guarded.ok
        ? checkBoundaryCompliance(outputText, input.forbiddenWords, input.requiredFields)
        : { forbiddenHits: [], missingFields: [] };

      recordStructuredRun({
        nodeId,
        modelId: profile.modelId,
        rawInput: input.businessInput,
        systemInstruction,
        params: {
          temperature: profile.temperature,
          requiredFields: input.requiredFields,
          forbiddenWords: input.forbiddenWords,
        },
        status: guarded.ok ? "ok" : "degraded",
        errorCode: guarded.errorCode,
        latencyMs: guarded.latencyMs,
        estimatedCostCny: guarded.estimatedCostCny,
        outputText: guarded.ok ? outputText : guarded.degradedReason || "",
      });

      return {
        blindSlot: BLIND_SLOTS[idx] ?? "方案 A",
        nodeId,
        displayName: profile.displayName,
        modelId: profile.modelId,
        tier: profile.tier,
        ok: guarded.ok,
        degraded: guarded.degraded,
        degradedReason: guarded.degradedReason,
        outputText,
        forbiddenHits: compliance.forbiddenHits,
        missingFields: compliance.missingFields,
        latencyMs: guarded.latencyMs,
        estimatedCostCny: guarded.estimatedCostCny,
        executionMode,
      } satisfies BlindCandidateCard;
    })
  );

  // 打乱盲测顺序，但保证标签固定为方案 A / B / C
  const shuffled = [...results].sort((a, b) =>
    crypto
      .createHash("sha256")
      .update(`${compareId}:${a.nodeId}`)
      .digest("hex")
      .localeCompare(
        crypto.createHash("sha256").update(`${compareId}:${b.nodeId}`).digest("hex")
      )
  );
  const candidates: BlindCandidateCard[] = shuffled.map((item, i) => ({
    ...item,
    blindSlot: BLIND_SLOTS[i] ?? "方案 A",
  }));

  const reviewManifestMarkdown = [
    `# 《业务红线契约与人工断点审查单》`,
    `- 对比编号：\`${compareId}\``,
    `- 业务场景：${input.scenarioTitle}`,
    `- 只读定稿边界：人类原始定稿区仅只读，AI 仅在建议区输出候选草案。`,
    `- 禁用词红线：${input.forbiddenWords.length > 0 ? input.forbiddenWords.join("、") : "（未额外指定）"}`,
    `- 必填字段契约：${input.requiredFields.length > 0 ? input.requiredFields.join("、") : "（未额外指定）"}`,
    "",
    "## 多方案盲测记录",
    ...candidates.map((c) =>
      [
        `### ${c.blindSlot}（揭晓后：${c.displayName} / \`${c.modelId}\`）`,
        `- 状态：${c.ok ? "正常返回" : `熔断降级（${c.degradedReason}）`}`,
        `- 耗时：${c.latencyMs}ms · 估算成本：¥${c.estimatedCostCny.toFixed(4)}`,
        `- 禁词命中：${c.forbiddenHits.length} 处 · 缺失字段：${c.missingFields.length} 项`,
      ].join("\n")
    ),
    "",
    "## 人工审批断点确认",
    "- [ ] 已核对最终采纳方案未擅自改动定稿区核心事实",
    "- [ ] 已核对全部引用出处真实可查，无虚构来源",
    "- [ ] 确认放行发送 / 落盘",
  ].join("\n");

  return {
    compareId,
    createdAt: new Date().toISOString(),
    scenarioTitle: input.scenarioTitle,
    candidates,
    reviewManifestMarkdown,
  };
}
