import { useEffect, useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import {
  loadReaderProjectProfile,
  subscribeReaderProjectProfile,
  type ReaderProjectProfile,
} from "./readerProfileStore";

interface OntologyBoundariesCardProps {
  ontology: KnowledgeOntology;
  onAskBoundary?: () => void;
}

function isBoundaryRelevant(text: string, profile: ReaderProjectProfile): boolean {
  const lower = text.toLowerCase();
  if (profile.teamSize.includes("1–3") && /(小团队|个人|单人|评测|基建|成本)/.test(lower)) {
    return true;
  }
  if (profile.teamSize.includes("10+") && /(多团队|权限|合规|审计|隔离)/.test(lower)) {
    return true;
  }
  const stackToken = profile.techStack.split("/")[0]?.trim().toLowerCase() ?? "";
  if (stackToken && stackToken !== "暂未定型" && lower.includes(stackToken)) {
    return true;
  }
  return false;
}

/**
 * 适用边界一等公民卡片：明确展示作者结论的「成立前提」与「已知失效边界」，并结合跨篇项目画像高亮高相关风险。
 */
export default function OntologyBoundariesCard({
  ontology,
  onAskBoundary,
}: OntologyBoundariesCardProps) {
  const [profile, setProfile] = useState<ReaderProjectProfile>(() =>
    loadReaderProjectProfile()
  );

  useEffect(() => {
    return subscribeReaderProjectProfile(setProfile);
  }, []);

  const premises = ontology.boundaries?.premises ?? [];
  const stopsWorkingWhen = ontology.boundaries?.stopsWorkingWhen ?? [];

  if (premises.length === 0 && stopsWorkingWhen.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            适用边界：这套方法什么时候成立、什么时候会失效？
          </h4>
          <p className="text-xs text-slate-500">
            先核对边界再照搬，避免在不对的场景里硬套方案
          </p>
        </div>
        {onAskBoundary && (
          <button
            type="button"
            onClick={onAskBoundary}
            className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
          >
            问 AI：我司场景是否越界？
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {premises.length > 0 && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-bold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>成立前提</span>
            </div>
            <ul className="space-y-1 text-slate-700 leading-relaxed list-disc pl-4">
              {premises.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {stopsWorkingWhen.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-bold text-rose-900">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <span>已知失效边界（不建议硬用）</span>
            </div>
            <ul className="space-y-1.5 text-slate-700 leading-relaxed list-disc pl-4">
              {stopsWorkingWhen.map((item, idx) => {
                const relevant = isBoundaryRelevant(item, profile);
                return (
                  <li key={idx} className={relevant ? "font-medium text-rose-950" : ""}>
                    <span>{item}</span>
                    {relevant && (
                      <span className="ml-1.5 inline-block rounded bg-rose-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-rose-900">
                        与你当前画像相关
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
