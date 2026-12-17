import {
  getSourceKbHighlights,
  sourceKbLinksPath,
  sourceKbPublicUrl,
} from "@/data/moduleSourceKbHighlights";
import { slideType } from "@/components/slides/slideTypography";

/** Compact source-KB strip for slides that are not NarrativeAnchorSlide. */
export default function SourceKbCallout({
  moduleCode,
  className = "",
  maxItems = 2,
}: {
  moduleCode: string;
  className?: string;
  maxItems?: number;
}) {
  const path = sourceKbLinksPath(moduleCode);
  const items = getSourceKbHighlights(moduleCode).slice(0, maxItems);
  if (items.length === 0) return null;

  return (
    <div
      className={`mt-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-400/25 text-left ${className}`}
    >
      <div className={`${slideType.meta} font-mono text-emerald-300 mb-1`}>
        源知识库 · {path}
      </div>
      {items.map((h) => {
        const publicUrl =
          h.localPath?.endsWith(".pdf") ? sourceKbPublicUrl(h.localPath) : null;
        return (
          <div
            key={h.id}
            className={`${slideType.meta} text-slate-300 truncate mb-0.5 last:mb-0`}
          >
            {h.kind} · {h.title}
            {publicUrl ? (
              <>
                {" → "}
                <a
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300/90 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {h.localPath}
                </a>
              </>
            ) : h.localPath ? (
              ` → ${h.localPath}`
            ) : (
              "（外链）"
            )}
          </div>
        );
      })}
    </div>
  );
}
