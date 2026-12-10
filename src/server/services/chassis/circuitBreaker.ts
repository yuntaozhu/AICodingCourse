/**
 * 底盘层（Chassis · 慢变量）：重试、超时与费用硬熔断包装器
 * 严禁在此文件混入任何针对特定模型脾气的提示词妥协逻辑。
 */
import type { ModelRouteProfile } from "../../config/routing.config.ts";

export interface GuardedExecutionResult<T> {
  ok: boolean;
  data?: T;
  degraded: boolean;
  degradedReason?: string;
  errorCode?: "TIMEOUT" | "BUDGET_EXCEEDED" | "MAX_RETRIES_EXCEEDED" | "PROVIDER_ERROR";
  attempts: number;
  latencyMs: number;
  estimatedCostCny: number;
}

export function estimateCallCostCny(
  inputChars: number,
  outputChars: number,
  profile: ModelRouteProfile
): number {
  const totalUnits = Math.max(0.2, (inputChars + outputChars) / 1000);
  return Math.round(totalUnits * profile.estimatedCnyPer1kChars * 10000) / 10000;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`TIMEOUT_EXCEEDED:${timeoutMs}ms`));
    }, timeoutMs);

    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function runWithCircuitBreaker<T>(options: {
  profile: ModelRouteProfile;
  inputChars: number;
  task: () => Promise<{ payload: T; outputChars: number }>;
  timeoutOverrideMs?: number;
  maxRetriesOverride?: number;
}): Promise<GuardedExecutionResult<T>> {
  const timeoutMs = options.timeoutOverrideMs ?? options.profile.timeoutMs;
  const maxRetries = Math.max(0, options.maxRetriesOverride ?? options.profile.maxRetries);

  // 调用前预估最小成本，若超出单次硬上限立即触发预算熔断
  const preflightCost = estimateCallCostCny(options.inputChars, 600, options.profile);
  if (preflightCost > options.profile.maxCostCnyPerCall) {
    return {
      ok: false,
      degraded: true,
      errorCode: "BUDGET_EXCEEDED",
      degradedReason: `预估单次成本 ¥${preflightCost.toFixed(4)} 超过节点上限 ¥${options.profile.maxCostCnyPerCall.toFixed(2)}，已触发费用熔断。`,
      attempts: 0,
      latencyMs: 0,
      estimatedCostCny: 0,
    };
  }

  const startedAt = Date.now();
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt += 1) {
    try {
      const { payload, outputChars } = await withTimeout(options.task(), timeoutMs);
      const latencyMs = Date.now() - startedAt;
      const actualCost = estimateCallCostCny(
        options.inputChars,
        outputChars,
        options.profile
      );
      return {
        ok: true,
        data: payload,
        degraded: false,
        attempts: attempt,
        latencyMs,
        estimatedCostCny: actualCost,
      };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.startsWith("TIMEOUT_EXCEEDED:")) {
        if (attempt > maxRetries) {
          return {
            ok: false,
            degraded: true,
            errorCode: "TIMEOUT",
            degradedReason: `节点「${options.profile.displayName}」超过 ${timeoutMs}ms 未响应，已触发超时熔断并自动降级，不影响其他路结果。`,
            attempts: attempt,
            latencyMs: Date.now() - startedAt,
            estimatedCostCny: 0,
          };
        }
      }
    }
  }

  const errMsg = lastError instanceof Error ? lastError.message : "上游模型调用异常";
  return {
    ok: false,
    degraded: true,
    errorCode: "MAX_RETRIES_EXCEEDED",
    degradedReason: `节点「${options.profile.displayName}」在 ${maxRetries + 1} 次尝试后失败（${errMsg}），已触发熔断并返回降级提示。`,
    attempts: maxRetries + 1,
    latencyMs: Date.now() - startedAt,
    estimatedCostCny: 0,
  };
}
