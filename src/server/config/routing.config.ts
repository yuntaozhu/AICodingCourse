/**
 * 路由层（Routing Config · 独立配置项）
 * 统一管理各业务节点调用的模型名称、推理档位、超时与费用上限，严禁在业务 Handler 中硬编码模型名。
 */

export type RoutingNodeId =
  | "default_tutor"
  | "compare_fast"
  | "compare_balanced"
  | "compare_reasoning"
  | "u09_extract_fast"
  | "u09_judge_strong";

export interface ModelRouteProfile {
  nodeId: RoutingNodeId;
  displayName: string;
  modelId: string;
  tier: "light" | "balanced" | "flagship";
  temperature: number;
  timeoutMs: number;
  maxRetries: number;
  /** 单次调用估算费用硬上限（人民币元，仅用于预算熔断与对比测算） */
  maxCostCnyPerCall: number;
  /** 估算单次成本（人民币元/千字符输入输出综合基准） */
  estimatedCnyPer1kChars: number;
  dailyQuotaLimit: number;
}

const DEFAULT_PRIMARY_MODEL =
  process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
const DEFAULT_FAST_MODEL =
  process.env.GEMINI_FAST_MODEL?.trim() || "gemini-2.5-flash-lite";
const DEFAULT_REASONING_MODEL =
  process.env.GEMINI_REASONING_MODEL?.trim() || "gemini-2.5-pro";

export const MODEL_ROUTING_CONFIG: Record<RoutingNodeId, ModelRouteProfile> = {
  default_tutor: {
    nodeId: "default_tutor",
    displayName: "标准助教模型",
    modelId: DEFAULT_PRIMARY_MODEL,
    tier: "balanced",
    temperature: 0.3,
    timeoutMs: 18_000,
    maxRetries: 1,
    maxCostCnyPerCall: 0.15,
    estimatedCnyPer1kChars: 0.012,
    dailyQuotaLimit: 40,
  },
  compare_fast: {
    nodeId: "compare_fast",
    displayName: "轻量极速档（Flash-Lite）",
    modelId: DEFAULT_FAST_MODEL,
    tier: "light",
    temperature: 0.4,
    timeoutMs: 12_000,
    maxRetries: 1,
    maxCostCnyPerCall: 0.05,
    estimatedCnyPer1kChars: 0.004,
    dailyQuotaLimit: 30,
  },
  compare_balanced: {
    nodeId: "compare_balanced",
    displayName: "通用均衡档（Flash）",
    modelId: DEFAULT_PRIMARY_MODEL,
    tier: "balanced",
    temperature: 0.35,
    timeoutMs: 16_000,
    maxRetries: 1,
    maxCostCnyPerCall: 0.12,
    estimatedCnyPer1kChars: 0.012,
    dailyQuotaLimit: 30,
  },
  compare_reasoning: {
    nodeId: "compare_reasoning",
    displayName: "高阶推理档（Pro）",
    modelId: DEFAULT_REASONING_MODEL,
    tier: "flagship",
    temperature: 0.25,
    timeoutMs: 22_000,
    maxRetries: 1,
    maxCostCnyPerCall: 0.35,
    estimatedCnyPer1kChars: 0.045,
    dailyQuotaLimit: 20,
  },
  u09_extract_fast: {
    nodeId: "u09_extract_fast",
    displayName: "轻量提取档（低延迟初筛）",
    modelId: DEFAULT_FAST_MODEL,
    tier: "light",
    temperature: 0.1,
    timeoutMs: 10_000,
    maxRetries: 1,
    maxCostCnyPerCall: 0.04,
    estimatedCnyPer1kChars: 0.004,
    dailyQuotaLimit: 50,
  },
  u09_judge_strong: {
    nodeId: "u09_judge_strong",
    displayName: "旗舰研判档（高难边界裁决）",
    modelId: DEFAULT_REASONING_MODEL,
    tier: "flagship",
    temperature: 0.15,
    timeoutMs: 20_000,
    maxRetries: 1,
    maxCostCnyPerCall: 0.35,
    estimatedCnyPer1kChars: 0.045,
    dailyQuotaLimit: 30,
  },
};

export function getRouteProfile(nodeId: RoutingNodeId): ModelRouteProfile {
  return MODEL_ROUTING_CONFIG[nodeId];
}
