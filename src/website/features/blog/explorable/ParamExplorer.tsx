import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { getLabModel, type LabModelModule } from "@/content/lab/registry";
import InlineVar from "@/website/features/blog/explorable/InlineVar";

export interface ParamExplorerProps {
  modelId: string;
}

function buildChartGeometry(
  points: { t: number; V: number }[],
  width: number,
  height: number
): { linePath: string; areaPath: string; yTicks: number[] } {
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const maxT = Math.max(1, points[points.length - 1]?.t ?? 1);
  const maxV = Math.max(1, ...points.map((p) => p.V));

  const x = (t: number) => pad.l + (t / maxT) * innerW;
  const y = (v: number) => pad.t + innerH - (v / maxV) * innerH;

  const coords = points.map((p) => `${x(p.t)},${y(p.V)}`);
  const linePath = coords.length ? `M ${coords.join(" L ")}` : "";
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${x(points[points.length - 1].t)},${y(0)} L ${x(0)},${y(0)} Z`
      : "";

  return { linePath, areaPath, yTicks: [0, maxV / 2, maxV] };
}

function ParamSliders({
  model,
  params,
  onParam,
}: {
  model: LabModelModule;
  params: Record<string, number>;
  onParam: (key: string, value: number) => void;
}) {
  return (
    <div className="space-y-3">
      {model.paramSpecs.map((spec) => (
        <div
          key={spec.key}
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
        >
          <label className="text-xs font-medium text-slate-700">{spec.label}</label>
          <InlineVar
            label={spec.key}
            value={params[spec.key] ?? model.defaultParams[spec.key]}
            min={spec.min}
            max={spec.max}
            step={spec.step}
            unit={spec.unit}
            onChange={(v) => onParam(spec.key, v)}
          />
        </div>
      ))}
    </div>
  );
}

export default function ParamExplorer({ modelId }: ParamExplorerProps) {
  const model = getLabModel(modelId);
  const [hoodOpen, setHoodOpen] = useState(false);
  const [params, setParams] = useState<Record<string, number>>(() => {
    if (!model) return {};
    return { ...model.defaultParams };
  });

  const evaluation = useMemo(() => {
    if (!model) return null;
    return model.evaluate(params as Record<string, number>);
  }, [model, params]);

  if (!model) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        未注册的 explorable 模型：<code className="font-mono">{modelId}</code>
      </div>
    );
  }

  const chartW = 480;
  const chartH = 200;
  const { linePath, areaPath, yTicks } = evaluation
    ? buildChartGeometry(evaluation.points, chartW, chartH)
    : { linePath: "", areaPath: "", yTicks: [0, 0.5, 1] };

  const onParam = (key: string, value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const metrics = evaluation?.metrics;

  return (
    <MotionlessExplorablePanel
      title={model.meta.title}
      className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white shadow-sm"
      dataExplorable="param"
    >
      <div className="border-b border-slate-200 px-4 py-3">
        <p className="text-sm font-semibold text-slate-900">{model.meta.title}</p>
        <p className="mt-1 text-xs text-slate-600">
          拖动参数观察多样性指标 V<sub>t</sub> 的代际衰减（纯函数沙盘，非聊天机器人）。
        </p>
      </div>

      <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ParamSliders model={model} params={params} onParam={onParam} />

        <div className="rounded-lg border border-slate-200 bg-white p-2">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-auto w-full"
            role="img"
            aria-label="多样性随训练代数变化曲线"
          >
            <defs>
              <linearGradient id="param-explorer-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="rgb(14 165 233 / 0.35)" />
                <stop offset="100%" stopColor="rgb(14 165 233 / 0.02)" />
              </linearGradient>
            </defs>
            {yTicks.map((tick) => (
              <g key={tick}>
                <line
                  x1={36}
                  x2={chartW - 12}
                  y1={chartH - 28 - (tick / Math.max(yTicks[2], 1)) * (chartH - 40)}
                  y2={chartH - 28 - (tick / Math.max(yTicks[2], 1)) * (chartH - 40)}
                  stroke="rgb(226 232 240)"
                  strokeWidth={1}
                />
                <text
                  x={4}
                  y={chartH - 28 - (tick / Math.max(yTicks[2], 1)) * (chartH - 40) + 4}
                  className="fill-slate-400 text-[10px]"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            ))}
            {areaPath ? <path d={areaPath} fill="url(#param-explorer-fill)" /> : null}
            {linePath ? (
              <path d={linePath} fill="none" stroke="rgb(2 132 199)" strokeWidth={2.5} />
            ) : null}
            <text x={36} y={chartH - 6} className="fill-slate-500 text-[10px]">
              训练代数 t
            </text>
          </svg>
          {metrics ? (
            <dl className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-700">
              <div>
                <dt className="text-slate-500">稳态 V*</dt>
                <dd className="font-mono font-semibold">
                  {Number.isFinite(metrics.steadyStateV)
                    ? metrics.steadyStateV.toFixed(3)
                    : "发散"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">尾部保留</dt>
                <dd className="font-mono font-semibold">{metrics.tailRetentionPct.toFixed(1)}%</dd>
              </div>
              <div>
                <dt className="text-slate-500">衰减因子</dt>
                <dd className="font-mono font-semibold">{metrics.decayFactor.toFixed(3)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">跌至 ½V*（代）</dt>
                <dd className="font-mono font-semibold">
                  {metrics.generationsToHalf === null ? "—" : metrics.generationsToHalf}
                </dd>
              </div>
            </dl>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setHoodOpen((o) => !o)}
        className="flex w-full items-center justify-between border-t border-slate-200 bg-slate-100/80 px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
      >
        <span>Open the Hood · 假设与源码</span>
        {hoodOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {hoodOpen ? (
        <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
          <div>
            <p className="mb-1 font-semibold text-slate-900">建模假设</p>
            <ul className="ml-4 list-disc space-y-1">
              {model.meta.assumptions.map((a) => (
                <li key={a.slice(0, 40)}>{a}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-1 font-semibold text-slate-900">文献</p>
            <ul className="ml-4 list-disc space-y-1">
              {model.meta.citations.map((c) => (
                <li key={c.label}>
                  {c.url ? (
                    <a href={c.url} className="text-sky-700 underline" rel="noreferrer" target="_blank">
                      {c.label}
                    </a>
                  ) : (
                    c.label
                  )}
                  {c.note ? <span className="text-slate-500"> — {c.note}</span> : null}
                </li>
              ))}
            </ul>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800">
            {model.sourceCodeSnippet}
          </pre>
        </div>
      ) : null}
    </MotionlessExplorablePanel>
  );
}

/** 避免额外 motion 依赖，仅作语义化外壳 */
function MotionlessExplorablePanel({
  children,
  className,
  dataExplorable,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  dataExplorable?: string;
}) {
  return (
    <div className={className} data-explorable={dataExplorable}>
      {children}
    </div>
  );
}