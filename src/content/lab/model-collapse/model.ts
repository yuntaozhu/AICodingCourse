/**
 * 模型坍缩 / 递归合成训练 — 零第三方依赖纯函数沙盘
 * V_{t+1} = ((N-1)/N) * (alpha * 1.0 + (1-alpha) * (1-beta) * V_t)
 */

export interface ModelCollapseParams {
  alpha: number;
  beta: number;
  N: number;
}

export interface CurvePoint {
  t: number;
  V: number;
}

export interface ModelCollapseMetrics {
  steadyStateV: number;
  decayFactor: number;
  generationsToHalf: number | null;
  tailRetentionPct: number;
}

export interface ModelCollapseResult {
  points: CurvePoint[];
  metrics: ModelCollapseMetrics;
}

export const meta = {
  title: "递归合成训练下的多样性熵简化（模型坍缩沙盘）",
  assumptions: [
    "每一代训练批中，比例为 α 的样本来自固定多样性上限为 1.0 的「真人 / 原始」池，其余来自上一代模型输出。",
    "合成样本相对真源会按 β 进一步削弱尾部与方差（(1-β) 为保留系数）。",
    "批大小 N 通过 (N-1)/N 刻画有限总体抽样对更新的阻尼，N 越大越接近全总体更新。",
    "单变量 V 概括分布多样性 / 有效支撑大小，便于教学可视化（对应 Shumailov 等「长尾事件丢失」叙事）。",
  ],
  citations: [
    {
      label: "Shumailov et al., Nature 2024",
      url: "https://doi.org/10.1038/s41586-024-07566-y",
      note: "在递归合成数据上训练会导致模型坍缩与长尾丢失",
    },
    {
      label: "blog-research-kb · shumailov-model-collapse-2024",
      note: "造物台文献卡与工程门禁对照",
    },
  ],
} as const;

export const defaultParams: ModelCollapseParams = {
  alpha: 0.2,
  beta: 0.35,
  N: 8,
};

export const paramSpecs = [
  {
    key: "alpha" as const,
    label: "α · 真人/原始数据占比",
    min: 0.05,
    max: 1,
    step: 0.05,
    unit: "比例",
  },
  {
    key: "beta" as const,
    label: "β · 合成退化强度",
    min: 0,
    max: 0.95,
    step: 0.05,
    unit: "比例",
  },
  {
    key: "N" as const,
    label: "N · 每代训练批大小",
    min: 2,
    max: 64,
    step: 1,
    unit: "样本",
  },
];

function damping(N: number): number {
  return (N - 1) / N;
}

function innerMultiplier(params: ModelCollapseParams): number {
  return (1 - params.alpha) * (1 - params.beta);
}

export function steadyStateV(params: ModelCollapseParams): number {
  const k = damping(params.N);
  const g = innerMultiplier(params);
  const denom = 1 - k * g;
  if (denom <= 1e-9) return NaN;
  return (k * params.alpha * 1.0) / denom;
}

export function evaluate(
  params: ModelCollapseParams,
  generations = 40
): ModelCollapseResult {
  const k = damping(params.N);
  const g = innerMultiplier(params);
  const decayFactor = k * g;

  let V = 1.0;
  const points: CurvePoint[] = [{ t: 0, V }];

  for (let t = 1; t <= generations; t += 1) {
    const next = k * (params.alpha * 1.0 + g * V);
    V = Number.isFinite(next) ? next : V;
    points.push({ t, V });
  }

  const vStar = steadyStateV(params);
  const vHalf = vStar / 2;
  let generationsToHalf: number | null = null;
  if (Number.isFinite(vStar) && vStar > 0) {
    const idx = points.findIndex((p) => p.V <= vHalf);
    generationsToHalf = idx >= 0 ? idx : null;
  }

  const tailRetentionPct =
    Number.isFinite(vStar) && vStar > 0 ? Math.min(100, Math.max(0, vStar * 100)) : 0;

  return {
    points,
    metrics: {
      steadyStateV: vStar,
      decayFactor,
      generationsToHalf,
      tailRetentionPct,
    },
  };
}

export function renderStaticSnapshotMarkdown(): string {
  const result = evaluate(defaultParams);
  const { steadyStateV: vStar, decayFactor, generationsToHalf, tailRetentionPct } =
    result.metrics;

  const halfLabel =
    generationsToHalf === null ? "（未在 40 代内跌至稳态一半）" : String(generationsToHalf);

  return [
    "### 默认参数结论（静态快照）",
    "",
    `在 α=${defaultParams.alpha}、β=${defaultParams.beta}、N=${defaultParams.N} 的设定下，多样性指标 **V** 的解析稳态 **V\\*** ≈ **${vStar.toFixed(3)}**，相当于初始多样性的约 **${tailRetentionPct.toFixed(1)}%**。`,
    "",
    `单步有效衰减因子 k·(1-α)(1-β) ≈ **${decayFactor.toFixed(3)}**；若仅依赖模型自举合成，约 **${halfLabel}** 代即可跌至稳态一半附近。`,
    "",
    "提高 α（更多真人数据）或降低 β（减弱合成退化）都会抬高 V\\*；在 α 不足时，再大的 N 也无法阻止长尾被「熨平」。",
    "",
    "| 指标 | 默认参数值 |",
    "| --- | --- |",
    `| V*（稳态多样性） | ${vStar.toFixed(4)} |`,
    `| 相对初始多样性保留 | ${tailRetentionPct.toFixed(1)}% |`,
    `| 衰减因子 k·(1-α)(1-β) | ${decayFactor.toFixed(4)} |`,
    `| 跌至稳态一半（代） | ${halfLabel} |`,
  ].join("\n");
}

export const sourceCodeSnippet = `// 核心递推（零依赖纯函数）
const k = (N - 1) / N;
const g = (1 - alpha) * (1 - beta);
let V = 1.0;
for (let t = 1; t <= T; t++) {
  V = k * (alpha * 1.0 + g * V);
}
// 稳态：V* = k*alpha / (1 - k*g)
`;