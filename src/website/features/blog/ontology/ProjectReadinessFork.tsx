import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardList, Copy, Sparkles } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import type { OntologyAskContext } from "./OntologyAskPanel";
import {
  loadReaderProjectProfile,
  saveReaderProjectProfile,
} from "./readerProfileStore";

interface ProjectReadinessForkProps {
  ontology: KnowledgeOntology;
  onOpenAsk: (ctx: OntologyAskContext) => void;
}

const TECH_STACK_OPTIONS = ["Python / FastAPI", "TypeScript / Node.js", "Java / Go", "暂未定型"];
const TEAM_SIZE_OPTIONS = ["1–3 人小团队", "4–10 人研发组", "10+ 人 / 多团队"];

/**
 * 映射到我的项目（替代空洞的白板拖框）：勾选自己团队当前缺失的门禁，一键导出可执行整改清单或让 AI 生成改造建议。
 */
export default function ProjectReadinessFork({
  ontology,
  onOpenAsk,
}: ProjectReadinessForkProps) {
  const gateEntities = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "constraint" || e.type === "mechanism"
      ),
    [ontology.entities]
  );

  const [missingIds, setMissingIds] = useState<string[]>([]);
  const [techStack, setTechStack] = useState<string>(
    () => loadReaderProjectProfile().techStack
  );
  const [teamSize, setTeamSize] = useState<string>(
    () => loadReaderProjectProfile().teamSize
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveReaderProjectProfile({ techStack, teamSize });
  }, [techStack, teamSize]);

  if (gateEntities.length === 0) return null;

  const toggleGate = (id: string) => {
    setMissingIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCopyChecklist = async () => {
    const selected = gateEntities.filter((e) => missingIds.includes(e.id));
    const targetList = selected.length > 0 ? selected : gateEntities;
    const md = [
      `# 项目整改自检清单（参考：${ontology.slug}）`,
      `- 技术栈：${techStack}（${teamSize}）`,
      "",
      "## 待补齐的工程门禁与机制",
      ...targetList.map((e) => `- [ ] **${e.label}**：${e.summary}`),
      ...(ontology.boundaries?.stopsWorkingWhen?.length
        ? [
            "",
            "## 实施前先核对失效边界",
            ...ontology.boundaries.stopsWorkingWhen.map((b) => `- ⚠️ ${b}`),
          ]
        : []),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <ClipboardList className="h-4 w-4 text-sky-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              映射到我的项目：自检并导出整改清单
            </h4>
            <p className="text-xs text-slate-500">
              勾选你当前项目里**还没做到**的门禁，直接导出可执行清单或让 AI 结合你的技术栈给改法
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            {TECH_STACK_OPTIONS.map((stack) => (
              <button
                key={stack}
                type="button"
                onClick={() => setTechStack(stack)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  techStack === stack
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {stack}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TEAM_SIZE_OPTIONS.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setTeamSize(size)}
                className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  teamSize === size
                    ? "bg-sky-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        {gateEntities.map((gate) => {
          const checked = missingIds.includes(gate.id);
          return (
            <label
              key={gate.id}
              className={`flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer transition-colors ${
                checked
                  ? "border-amber-400 bg-amber-50/70"
                  : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleGate(gate.id)}
                className="mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <div>
                <div className="font-semibold text-slate-900">{gate.label}</div>
                <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed">
                  {gate.summary}
                </p>
              </div>
            </label>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleCopyChecklist}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>已复制整改清单 (.md)</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>导出项目整改清单 (.md)</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            onOpenAsk({
              presetType: "project_plan",
              checkedGateIds: missingIds,
              techStack,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>生成我的项目排查与改造建议</span>
        </button>
      </div>
    </div>
  );
}
