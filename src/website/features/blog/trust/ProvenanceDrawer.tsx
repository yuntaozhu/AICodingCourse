import { useState } from "react";
import { ChevronDown, ChevronUp, GitCommitHorizontal } from "lucide-react";
import provenanceRaw from "@/data/blogProvenance.generated.json";

interface ProvenanceCommit {
  hash: string;
  date: string;
  message: string;
}

interface ProvenanceEntry {
  sourcePath: string;
  commits: ProvenanceCommit[];
}

const PROVENANCE_MAP = provenanceRaw as Record<string, ProvenanceEntry>;

interface ProvenanceDrawerProps {
  slug: string;
  changelog: string[];
}

/** 按需展开的 Git 演化谱系与版本溯源抽屉 */
export default function ProvenanceDrawer({ slug, changelog }: ProvenanceDrawerProps) {
  const [open, setOpen] = useState(false);
  const entry = PROVENANCE_MAP[slug];
  const commits = entry?.commits || [];
  const totalCount = commits.length > 0 ? commits.length : changelog.length;

  if (totalCount === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
          <GitCommitHorizontal className="h-3.5 w-3.5 text-sky-700" />
          演化谱系 ({totalCount})
        </span>
        <span className="text-slate-400">
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
          {commits.length > 0
            ? commits.map((c) => (
                <div key={c.hash} className="leading-snug">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                    <span className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                      {c.hash}
                    </span>
                    <span>{c.date}</span>
                  </div>
                  <div className="mt-0.5 text-slate-700">{c.message}</div>
                </div>
              ))
            : changelog.slice(0, 4).map((line, i) => (
                <div key={i} className="leading-snug text-slate-700">
                  • {line}
                </div>
              ))}
        </div>
      )}
    </div>
  );
}
