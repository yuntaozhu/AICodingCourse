import { useMemo, useState } from "react";
import type {
  DepthLensBlock,
  DepthLensSpec,
  DepthLevel,
} from "@/website/features/blog/explorable/depthLensParser";

export type { DepthLevel, DepthLensBlock, DepthLensSpec };

export interface DepthLensProps {
  spec: DepthLensSpec;
}

const DEPTH_ORDER: DepthLevel[] = ["axiom", "mechanism", "evidence"];

const DEPTH_LABELS: Record<DepthLevel, string> = {
  axiom: "公理层",
  mechanism: "机制层",
  evidence: "证据层",
};

export default function DepthLens({ spec }: DepthLensProps) {
  const [level, setLevel] = useState<DepthLevel>(spec.defaultDepth || "mechanism");

  const visibleBlocks = useMemo(() => {
    const maxIdx = DEPTH_ORDER.indexOf(level);
    return spec.blocks.filter((b) => DEPTH_ORDER.indexOf(b.depth) <= maxIdx);
  }, [level, spec.blocks]);

  return (
    <div
      className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      data-explorable="depth"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <span className="text-xs font-semibold text-slate-800">Depth Lens</span>
        {DEPTH_ORDER.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setLevel(d)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${
              level === d
                ? "bg-sky-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            {DEPTH_LABELS[d]}
          </button>
        ))}
      </div>
      <div className="space-y-4 px-4 py-4 text-sm leading-relaxed text-slate-700">
        {visibleBlocks.length === 0 ? (
          <p className="text-slate-500">当前深度下无内容块。</p>
        ) : (
          visibleBlocks.map((block, i) => (
            <section key={`${block.depth}-${i}`} className="rounded-lg border border-slate-100 bg-slate-50/50 p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-sky-700">
                {DEPTH_LABELS[block.depth]}
                {block.title ? ` · ${block.title}` : ""}
              </p>
              <p className="whitespace-pre-wrap">{block.body}</p>
            </section>
          ))
        )}
      </div>
    </div>
  );
}