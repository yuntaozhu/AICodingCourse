import { Suspense, lazy, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileJson,
  GitBranch,
  Sparkles,
} from "lucide-react";
import { compileOntologyToObsidianMarkdown } from "@/data/ontology/compiler";
import {
  getBlogDisplayMeta,
  getCourseDisplayMeta,
  getModuleDisplayMeta,
} from "@/data/ontology/courseOntologyLabels";
import { loadCourseOntology, loadModuleOntology } from "@/data/ontology/loader";
import {
  getOntologyProgressForScope,
  recordOntologyGuessResult,
  toggleOntologyBoundaryMastered,
} from "@/data/ontology/ontologyProgressStore";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import { useOntologyStore } from "@/website/features/blog/ontology/ontologyStore";
import ScenarioDiffTabs from "@/website/features/blog/ontology/ScenarioDiffTabs";
import ParameterSandbox from "@/website/features/blog/ontology/ParameterSandbox";
import OntologyBoundariesCard from "@/website/features/blog/ontology/OntologyBoundariesCard";
import AiContextExportBar from "@/website/features/blog/ontology/AiContextExportBar";

const CausalDagCanvas = lazy(
  () => import("@/website/features/blog/ontology/CausalDagCanvas")
);

interface CourseOntologyCockpitProps {
  scope: "module" | "course";
  targetId: string;
  title: string;
  onOpenModule?: (moduleId: string) => void;
  onOpenCourse?: (courseSlug: string) => void;
  onOpenBlog?: (blogSlug: string) => void;
}

const PILLAR_LABELS: Record<string, { label: string; badgeClass: string }> = {
  law: { label: "代码为律", badgeClass: "bg-sky-50 text-sky-700 border-sky-200" },
  boundary: { label: "规格为界", badgeClass: "bg-amber-50 text-amber-800 border-amber-200" },
  base: { label: "知识为基", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  synthesis: { label: "综合协同", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200" },
};

export default function CourseOntologyCockpit({
  scope,
  targetId,
  title,
  onOpenModule,
  onOpenCourse,
  onOpenBlog,
}: CourseOntologyCockpitProps) {
  const scopeKey = `${scope}:${targetId}`;
  const [ontology, setOntology] = useState<KnowledgeOntology | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [dagVisible, setDagVisible] = useState(false);
  const [obsidianCopied, setObsidianCopied] = useState(false);
  const [progress, setProgress] = useState(() => getOntologyProgressForScope(scopeKey));
  const containerRef = useRef<HTMLElement | null>(null);

  const resetOntologyStore = useOntologyStore((s) => s.reset);
  const activeScenarioId = useOntologyStore((s) => s.activeScenarioId);
  const guessPhase = useOntologyStore((s) => s.guessPhase);
  const guessedEntityId = useOntologyStore((s) => s.guessedEntityId);

  useEffect(() => {
    let cancelled = false;
    const loader =
      scope === "module"
        ? loadModuleOntology(targetId)
        : loadCourseOntology(targetId);

    void loader.then((loaded) => {
      if (cancelled) return;
      setOntology(loaded);
      setProgress(getOntologyProgressForScope(scopeKey));
      if (loaded) {
        const defaultParams: Record<string, number> = {};
        for (const entity of loaded.entities) {
          if (entity.parameterSpec) {
            defaultParams[entity.id] = entity.parameterSpec.defaultValue;
          }
        }
        resetOntologyStore(loaded.scenarios[0]?.id ?? null, defaultParams);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [scope, targetId, scopeKey, resetOntologyStore]);

  // 视口懒加载：滚动到知识本体驾驶舱附近再加载 React Flow 图谱产物
  useEffect(() => {
    if (dagVisible) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => setDagVisible(true));
      return () => window.cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDagVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [dagVisible, ontology]);

  // 记录「先猜后验」结果到本地外脑学习档案
  useEffect(() => {
    if (!ontology || guessPhase !== "revealed" || !activeScenarioId) return;
    const scenario = ontology.scenarios.find((s) => s.id === activeScenarioId);
    if (!scenario) return;
    const expected = scenario.expectedBrokenId ?? scenario.brokenEntityIds[0];
    const correct = Boolean(guessedEntityId && expected && guessedEntityId === expected);
    recordOntologyGuessResult(scopeKey, activeScenarioId, correct);
    const id = window.requestAnimationFrame(() => {
      setProgress(getOntologyProgressForScope(scopeKey));
    });
    return () => window.cancelAnimationFrame(id);
  }, [ontology, scopeKey, activeScenarioId, guessPhase, guessedEntityId]);

  if (!ontology) {
    return null;
  }

  const pillarMeta = ontology.pillarTag ? PILLAR_LABELS[ontology.pillarTag] : null;
  const hasParams = ontology.entities.some((e) => Boolean(e.parameterSpec));

  const handleCopyObsidian = async () => {
    const md = compileOntologyToObsidianMarkdown(ontology, title);
    try {
      await navigator.clipboard.writeText(md);
      setObsidianCopied(true);
      setTimeout(() => setObsidianCopied(false), 2000);
    } catch {
      /* ignore clipboard fallback */
    }
  };

  const handleToggleMastered = () => {
    toggleOntologyBoundaryMastered(scopeKey);
    setProgress(getOntologyProgressForScope(scopeKey));
  };

  return (
    <section
      ref={containerRef}
      className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
    >
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-indigo-700">
              <GitBranch className="w-3 h-3" />
              <span>知识本体驾驶舱 · COURSE ONTOLOGY</span>
            </span>
            {pillarMeta ? (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pillarMeta.badgeClass}`}
              >
                {pillarMeta.label}
              </span>
            ) : null}
            {progress.guessCount > 0 && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] text-slate-600">
                先猜复盘 {progress.correctCount}/{progress.guessCount}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
            {ontology.thesis}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMastered}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              progress.mastered
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{progress.mastered ? "已掌握本课边界" : "标记边界已掌握"}</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <span>{expanded ? "收起本体图谱" : "展开本体图谱"}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* 1. 先猜后验故障推演 + 视口懒加载因果图 */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-7">
              {dagVisible ? (
                <Suspense
                  fallback={
                    <div className="h-[380px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-500">
                      正在加载因果图谱引擎…
                    </div>
                  }
                >
                  <CausalDagCanvas ontology={ontology} heightClass="h-[380px]" />
                </Suspense>
              ) : (
                <div className="h-[380px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-500">
                  滚动至此处自动加载因果图谱…
                </div>
              )}
            </div>
            <div className="xl:col-span-5 space-y-4">
              {ontology.scenarios.length > 0 && <ScenarioDiffTabs ontology={ontology} />}
            </div>
          </div>

          {/* 2. 参数推演 + 适用边界 */}
          {(hasParams || ontology.boundaries) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {hasParams && <ParameterSandbox ontology={ontology} />}
              {ontology.boundaries && <OntologyBoundariesCard ontology={ontology} />}
            </div>
          )}

          {/* 3. 三层互联：中文标题 + 简介悬浮 */}
          {(ontology.relatedModuleIds?.length ||
            ontology.relatedCourseSlugs?.length ||
            ontology.relatedBlogSlugs?.length) ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700 mr-1">
                <Sparkles className="w-3.5 h-3.5 text-sky-700" />
                <span>本体互联：</span>
              </span>
              {ontology.relatedModuleIds?.map((mId) => {
                const modMeta = getModuleDisplayMeta(mId);
                return (
                  <button
                    key={`mod-${mId}`}
                    type="button"
                    title={modMeta.subtitle || modMeta.title}
                    onClick={() => onOpenModule?.(mId)}
                    className="px-2.5 py-1 rounded-md border border-sky-200 bg-white text-sky-700 hover:bg-sky-50 text-[11px] font-medium cursor-pointer"
                  >
                    {modMeta.shortTitle}
                  </button>
                );
              })}
              {ontology.relatedCourseSlugs?.map((cSlug) => {
                const courseMeta = getCourseDisplayMeta(cSlug);
                return (
                  <button
                    key={`course-${cSlug}`}
                    type="button"
                    title={courseMeta.tagline || courseMeta.title}
                    onClick={() => onOpenCourse?.(cSlug)}
                    className="px-2.5 py-1 rounded-md border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 text-[11px] font-medium cursor-pointer"
                  >
                    专题课 · {courseMeta.title}
                  </button>
                );
              })}
              {ontology.relatedBlogSlugs?.map((bSlug) => {
                const blogMeta = getBlogDisplayMeta(bSlug);
                return (
                  <button
                    key={`blog-${bSlug}`}
                    type="button"
                    title={blogMeta.summary || blogMeta.title}
                    onClick={() => onOpenBlog?.(bSlug)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-amber-200 bg-white text-amber-800 hover:bg-amber-50 text-[11px] font-medium cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3 shrink-0" />
                    <span>实证 · {blogMeta.title}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* 4. 一键导出给 Antigravity / Obsidian 个人外脑 / JSON 图谱 */}
          <div className="space-y-2.5">
            <AiContextExportBar ontology={ontology} title={title} slug={ontology.slug} />
            <div className="flex flex-wrap items-center justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={handleCopyObsidian}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                {obsidianCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{obsidianCopied ? "已复制 Obsidian 双链笔记" : "复制 Obsidian 双链笔记"}</span>
              </button>
              <a
                href="/ontology-compiled/course-graph.json"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>只读 JSON 图谱</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
