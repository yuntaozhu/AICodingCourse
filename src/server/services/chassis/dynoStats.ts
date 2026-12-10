/**
 * 底盘层（Chassis · 慢变量）：测功机批量样本统计核（通过率、P50/P95 延迟、单次成本）
 */

export interface DynoSampleResult {
  sampleId: string;
  bucket: "baseline_success" | "hard_failure";
  passed: boolean;
  latencyMs: number;
  costCny: number;
  failureReason?: string;
}

export interface DynoSummaryMetrics {
  totalSamples: number;
  passedSamples: number;
  passRatePct: number;
  baselineTotal: number;
  baselinePassed: number;
  baselineRegressions: number;
  hardTotal: number;
  hardPassed: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  avgCostCny: number;
  totalCostCny: number;
}

export function percentile(sortedValues: number[], p: number): number {
  if (sortedValues.length === 0) return 0;
  const idx = Math.min(
    sortedValues.length - 1,
    Math.max(0, Math.ceil((p / 100) * sortedValues.length) - 1)
  );
  return Math.round(sortedValues[idx]);
}

export function computeDynoMetrics(results: DynoSampleResult[]): DynoSummaryMetrics {
  const totalSamples = results.length;
  const passedSamples = results.filter((r) => r.passed).length;

  const baseline = results.filter((r) => r.bucket === "baseline_success");
  const baselinePassed = baseline.filter((r) => r.passed).length;
  const hard = results.filter((r) => r.bucket === "hard_failure");
  const hardPassed = hard.filter((r) => r.passed).length;

  const sortedLatencies = results.map((r) => r.latencyMs).sort((a, b) => a - b);
  const totalCostCny =
    Math.round(results.reduce((acc, r) => acc + r.costCny, 0) * 10000) / 10000;
  const avgCostCny =
    totalSamples > 0 ? Math.round((totalCostCny / totalSamples) * 10000) / 10000 : 0;

  return {
    totalSamples,
    passedSamples,
    passRatePct: totalSamples > 0 ? Math.round((passedSamples / totalSamples) * 1000) / 10 : 0,
    baselineTotal: baseline.length,
    baselinePassed,
    baselineRegressions: baseline.length - baselinePassed,
    hardTotal: hard.length,
    hardPassed,
    p50LatencyMs: percentile(sortedLatencies, 50),
    p95LatencyMs: percentile(sortedLatencies, 95),
    avgCostCny,
    totalCostCny,
  };
}
