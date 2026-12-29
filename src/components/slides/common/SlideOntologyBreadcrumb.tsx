import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { GitBranch } from "lucide-react";
import { loadModuleOntology } from "@/data/ontology/loader";
import type { KnowledgeOntology, OntologyEntityType } from "@/data/ontology/schema";

interface SlideOntologyBreadcrumbProps {
  moduleId: string;
  activeEntityId?: string;
  className?: string;
}

const TYPE_TAG: Record<OntologyEntityType, string> = {
  question: "问题",
  claim: "主张",
  evidence: "实证",
  mechanism: "机制",
  constraint: "约束",
  parameter: "参数",
};

/**
 * 嵌入每页幻灯片顶部的实时本体因果眉栏：自动高亮当前页正在讲解的实体节点。
 */
export default function SlideOntologyBreadcrumb({
  moduleId,
  activeEntityId,
  className = "",
}: SlideOntologyBreadcrumbProps) {
  const [ontology, setOntology] = useState<KnowledgeOntology | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadModuleOntology(moduleId)
      .then((ont) => {
        if (!cancelled) setOntology(ont);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  if (!ontology || ontology.entities.length === 0) return null;

  const ordered = [...ontology.entities].sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0));

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] ${className}`}
    >
      <span className="inline-flex items-center gap-1 font-mono text-cyan-300 mr-1">
        <GitBranch className="w-3 h-3" />
        <span>{moduleId.toUpperCase()} 本体链</span>
      </span>
      {ordered.map((entity, idx) => {
        const isActive = entity.id === activeEntityId;
        return (
          <div key={entity.id} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span className="text-slate-600">→</span>}
            <span
              className={`relative inline-flex items-center gap-1 rounded-md px-2 py-0.5 border transition-colors ${
                isActive
                  ? "border-cyan-400/60 bg-cyan-500/20 text-white font-semibold"
                  : "border-white/10 bg-white/[0.02] text-slate-400"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`onto-crumb-${moduleId}`}
                  className="w-1.5 h-1.5 rounded-full bg-cyan-300"
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                />
              )}
              <span className="font-mono text-[9px] opacity-75">
                {TYPE_TAG[entity.type]}
              </span>
              <span className="truncate max-w-[130px]">{entity.label}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
