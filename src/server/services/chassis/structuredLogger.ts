/**
 * 底盘层（Chassis · 慢变量）：全链路结构化运行日志与输入哈希留痕
 */
import crypto from "node:crypto";
import type { RoutingNodeId } from "../../config/routing.config.ts";

export interface StructuredRunRecord {
  runId: string;
  timestamp: string;
  nodeId: RoutingNodeId;
  modelId: string;
  inputHash: string;
  instructionHash: string;
  params: Record<string, unknown>;
  status: "ok" | "degraded";
  errorCode?: string;
  latencyMs: number;
  estimatedCostCny: number;
  outputPreview: string;
}

const RECENT_RUN_RING_BUFFER: StructuredRunRecord[] = [];
const MAX_BUFFER_SIZE = 200;

export function hashSnapshot(content: string): string {
  return crypto.createHash("sha256").update(content, "utf8").digest("hex").slice(0, 16);
}

export function recordStructuredRun(input: {
  nodeId: RoutingNodeId;
  modelId: string;
  rawInput: string;
  systemInstruction: string;
  params: Record<string, unknown>;
  status: "ok" | "degraded";
  errorCode?: string;
  latencyMs: number;
  estimatedCostCny: number;
  outputText: string;
}): StructuredRunRecord {
  const entry: StructuredRunRecord = {
    runId: `run-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    timestamp: new Date().toISOString(),
    nodeId: input.nodeId,
    modelId: input.modelId,
    inputHash: hashSnapshot(input.rawInput),
    instructionHash: hashSnapshot(input.systemInstruction),
    params: input.params,
    status: input.status,
    errorCode: input.errorCode,
    latencyMs: input.latencyMs,
    estimatedCostCny: input.estimatedCostCny,
    outputPreview: input.outputText.slice(0, 240),
  };

  RECENT_RUN_RING_BUFFER.unshift(entry);
  if (RECENT_RUN_RING_BUFFER.length > MAX_BUFFER_SIZE) {
    RECENT_RUN_RING_BUFFER.length = MAX_BUFFER_SIZE;
  }
  return entry;
}

export function listRecentStructuredRuns(limit = 30): StructuredRunRecord[] {
  return RECENT_RUN_RING_BUFFER.slice(0, Math.max(1, Math.min(limit, MAX_BUFFER_SIZE)));
}
