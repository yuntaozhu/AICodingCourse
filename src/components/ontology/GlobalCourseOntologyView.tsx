import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, GitBranch, Layers, Search, Sparkles } from "lucide-react";
import {
  getBlogDisplayMeta,
  getConceptDisplayMeta,
  getCourseDisplayMeta,
  getModuleDisplayMeta,
} from "@/data/ontology/courseOntologyLabels";
import {
  listCourseOntologySlugsInBrowser,
  listModuleOntologySlugsInBrowser,
  loadCourseOntology,
  loadModuleOntology,
} from "@/data/ontology/loader";
import type { KnowledgeOntology } from "@/data/ontology/schema";

interface GlobalCourseOntologyViewProps {
  onOpenModule: (moduleId: string) => void;
  onOpenCourse: (courseSlug: string) => void;
  onOpenBlog: (blogSlug: string) => void;
}

type PillarFilter = "all" | "law" | "boundary" | "base";

const PILLAR_TABS: Array<{ id: PillarFilter; label: string }> = [
  { id: "all", label: "全部支柱" },
  { id: "law", label: "代码为律" },
  { id: "boundary", label: "规格为界" },
  { id: "base", label: "知识为基" },
];

export default function GlobalCourseOntologyView({
  onOpenModule,
  onOpenCourse,
  onOpenBlog,
}: GlobalCourseOntologyViewProps) {
  const [moduleOntologies, setModuleOntologies] = useState<KnowledgeOntology[]>([]);
  const [courseOntologies, setCourseOntologies] = useState<KnowledgeOntology[]>([]);
  const [selectedConceptId, setSelectedConceptId] = useState<string>("harness-engineering");
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    const modIds = listModuleOntologySlugsInBrowser();
    const courseSlugs = listCourseOntologySlugsInBrowser();

    void Promise.all([
      Promise.all(modIds.map((id) => loadModuleOntology(id).catch(() => null))),
      Promise.all(courseSlugs.map((slug) => loadCourseOntology(slug).catch(() => null))),
    ]).then(([mods, courses]) => {
      if (cancelled) return;
      setModuleOntologies(mods.filter((x): x is KnowledgeOntology => Boolean(x)));
      setCourseOntologies(courses.filter((x): x is KnowledgeOntology => Boolean(x)));
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const conceptCatalog = useMemo(() => {
    const map = new Map<
      string,
      { id: string; title: string; desc: string; pillar: string; modCount: number; courseCount: number }
    >();

    const collect = (ont: KnowledgeOntology, kind: "mod" | "course") => {
      const seenInOnt = new Set<string>();
      for (const entity of ont.entities) {
        if (!entity.canonicalConceptId || seenInOnt.has(entity.canonicalConceptId)) continue;
        seenInOnt.add(entity.canonicalConceptId);
        const meta = getConceptDisplayMeta(entity.canonicalConceptId, entity.label);
        const existing = map.get(entity.canonicalConceptId) ?? {
          id: entity.canonicalConceptId,
          title: meta.title,
          desc: meta.desc,
          pillar: meta.pillar,
          modCount: 0,
          courseCount: 0,
        };
        if (kind === "mod") existing.modCount += 1;
        else existing.courseCount += 1;
        map.set(entity.canonicalConceptId, existing);
      }
    };

    moduleOntologies.forEach((m) => collect(m, "mod"));
    courseOntologies.forEach((c) => collect(c, "course"));

    return Array.from(map.values()).sort(
      (a, b) => b.modCount + b.courseCount - (a.modCount + a.courseCount)
    );
  }, [moduleOntologies, courseOntologies]);

  const filteredConcepts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conceptCatalog.filter((c) => {
      if (pillarFilter !== "all" && c.pillar !== pillarFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [conceptCatalog, pillarFilter, searchQuery]);

  const activeConceptId = useMemo(() => {
    if (filteredConcepts.some((c) => c.id === selectedConceptId)) return selectedConceptId;
    return filteredConcepts[0]?.id ?? "harness-engineering";
  }, [filteredConcepts, selectedConceptId]);

  const matched = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const mods = moduleOntologies.filter((o) => {
      const hasConcept = o.entities.some((e) => e.canonicalConceptId === activeConceptId);
      if (!hasConcept) return false;
      if (!q) return true;
      const meta = getModuleDisplayMeta(o.slug);
      return (
        meta.title.toLowerCase().includes(q) ||
        o.thesis.toLowerCase().includes(q) ||
        hasConcept
      );
    });
    const courses = courseOntologies.filter((o) => {
      const hasConcept = o.entities.some((e) => e.canonicalConceptId === activeConceptId);
      if (!hasConcept) return false;
      if (!q) return true;
      const meta = getCourseDisplayMeta(o.slug);
      return (
        meta.title.toLowerCase().includes(q) ||
        o.thesis.toLowerCase().includes(q) ||
        hasConcept
      );
    });
    const blogs = Array.from(
      new Set([
        ...mods.flatMap((m) => m.relatedBlogSlugs ?? []),
        ...courses.flatMap((c) => c.relatedBlogSlugs ?? []),
      ])
    );
    return { mods, courses, blogs };
  }, [moduleOntologies, courseOntologies, activeConceptId, searchQuery]);

  const activeConcept = getConceptDisplayMeta(activeConceptId);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-sm p-5 sm:p-7 text-slate-900 shadow-sm space-y-5">
      {/* Header + Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-indigo-700">
            <GitBranch className="w-3.5 h-3.5" />
            <span>GLOBAL COURSE ONTOLOGY · 跨底座 × 专题课 × Blog 实证图谱</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            选中任意核心概念，查看它在「M1–M13 通用底座 → 12 门专题实战课 → 前沿 Blog 实证」中的贯通路径。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {PILLAR_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPillarFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  pillarFilter === tab.id
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <label htmlFor="global-ontology-search" className="sr-only">
              检索本体概念或课程
            </label>
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="global-ontology-search"
              name="globalOntologySearch"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="检索概念或课程…"
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 w-44 sm:w-52"
            />
          </div>
        </div>
      </div>

      {/* Dynamic Concept Pills */}
      <div className="flex flex-wrap gap-2">
        {filteredConcepts.map((c) => {
          const active = c.id === activeConceptId;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedConceptId(c.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-slate-900 text-white border-slate-900 font-semibold shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <span>{c.title}</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  active ? "bg-white/20 text-white" : "bg-slate-200/80 text-slate-600"
                }`}
              >
                {c.modCount + c.courseCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Concept Summary + Lightweight SVG Cross-Layer Flow */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="text-sm font-bold text-slate-900">{activeConcept.title}</div>
          <p className="text-xs text-slate-600 leading-relaxed">{activeConcept.desc}</p>
        </div>

        <svg
          viewBox="0 0 420 56"
          className="w-full md:w-[380px] h-14 shrink-0"
          role="img"
          aria-label="跨层知识贯通路径示意"
        >
          <defs>
            <marker id="onto-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
            </marker>
          </defs>
          <rect x="4" y="10" width="96" height="36" rx="10" fill="#e0f2fe" stroke="#7dd3fc" />
          <text x="52" y="25" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0369a1">
            通用底座
          </text>
          <text x="52" y="39" textAnchor="middle" fontSize="10" fill="#0c4a6e">
            {matched.mods.length} 个模块
          </text>

          <line x1="102" y1="28" x2="152" y2="28" stroke="#6366f1" strokeWidth="1.8" markerEnd="url(#onto-arrow)" />

          <rect x="158" y="10" width="102" height="36" rx="10" fill="#d1fae5" stroke="#6ee7b7" />
          <text x="209" y="25" textAnchor="middle" fontSize="10" fontWeight="600" fill="#047857">
            专题实战课
          </text>
          <text x="209" y="39" textAnchor="middle" fontSize="10" fill="#064e3b">
            {matched.courses.length} 门课程
          </text>

          <line x1="262" y1="28" x2="312" y2="28" stroke="#6366f1" strokeWidth="1.8" markerEnd="url(#onto-arrow)" />

          <rect x="318" y="10" width="96" height="36" rx="10" fill="#fef3c7" stroke="#fcd34d" />
          <text x="366" y="25" textAnchor="middle" fontSize="10" fontWeight="600" fill="#b45309">
            Blog 实证
          </text>
          <text x="366" y="39" textAnchor="middle" fontSize="10" fill="#78350f">
            {matched.blogs.length} 篇研究
          </text>
        </svg>
      </div>

      {/* 3-Column Multi-Hop Path with Chinese Titles */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-800">
            <Layers className="w-3.5 h-3.5" />
            <span>1. 通用底座模块 ({matched.mods.length})</span>
          </div>
          <div className="space-y-2">
            {matched.mods.map((m) => {
              const meta = getModuleDisplayMeta(m.slug);
              return (
                <button
                  key={m.slug}
                  type="button"
                  title={meta.subtitle || meta.title}
                  onClick={() => onOpenModule(m.slug)}
                  className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-100 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {meta.shortTitle}
                    </div>
                    {meta.subtitle && (
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {meta.subtitle}
                      </div>
                    )}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-sky-600" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <Sparkles className="w-3.5 h-3.5" />
            <span>2. 关联专题实战课 ({matched.courses.length})</span>
          </div>
          <div className="space-y-2">
            {matched.courses.map((c) => {
              const meta = getCourseDisplayMeta(c.slug);
              return (
                <button
                  key={c.slug}
                  type="button"
                  title={meta.tagline || meta.title}
                  onClick={() => onOpenCourse(c.slug)}
                  className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-100 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {meta.title}
                    </div>
                    {meta.tagline && (
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {meta.tagline}
                      </div>
                    )}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
            <BookOpen className="w-3.5 h-3.5" />
            <span>3. 前沿 Blog 实证 ({matched.blogs.length})</span>
          </div>
          <div className="space-y-2">
            {matched.blogs.map((bSlug) => {
              const meta = getBlogDisplayMeta(bSlug);
              return (
                <button
                  key={bSlug}
                  type="button"
                  title={meta.summary || meta.title}
                  onClick={() => onOpenBlog(bSlug)}
                  className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-100 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {meta.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      约 {meta.readingMinutes} 分钟阅读 · {meta.summary || bSlug}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
