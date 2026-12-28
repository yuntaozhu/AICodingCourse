import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import type { MobiusActiveSide } from "./ThreeMobiusCanvas";

// three.js is heavy: keep it out of the initial home-page chunk.
const ThreeMobiusCanvas = lazy(() => import("./ThreeMobiusCanvas"));
import {
  CATALOG_COURSES,
  SECOND_BRAIN_CATEGORIES,
  type CategoryAccentColor,
  type SecondBrainCategory,
  type SecondBrainCategoryId,
} from "@/data/coursesCatalogData";

interface SecondBrainHoneycombProps {
  onSelectCategoryScroll: (categoryId: SecondBrainCategoryId) => void;
  onOpenCourseDetail: (slug: string) => void;
  onEnterBaseWorkspace?: () => void;
  highlightedHubs?: SecondBrainCategoryId[];
}

const HEX_CLIP_STYLE: React.CSSProperties = {
  clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
};

const HEX_PALETTE: Record<
  CategoryAccentColor,
  {
    stroke: string;
    activeStroke: string;
    fill: string;
    activeFill: string;
    badgeBg: string;
    textAccent: string;
    lineStroke: string;
  }
> = {
  sky: {
    stroke: "rgba(56, 189, 248, 0.38)",
    activeStroke: "#38bdf8",
    fill: "#0B111C",
    activeFill: "#0F1D32",
    badgeBg: "bg-sky-500/15 text-sky-300 border-sky-400/35",
    textAccent: "text-sky-300",
    lineStroke: "#38bdf8",
  },
  indigo: {
    stroke: "rgba(129, 140, 248, 0.38)",
    activeStroke: "#818cf8",
    fill: "#0C0F1D",
    activeFill: "#151935",
    badgeBg: "bg-indigo-500/15 text-indigo-300 border-indigo-400/35",
    textAccent: "text-indigo-300",
    lineStroke: "#818cf8",
  },
  amber: {
    stroke: "rgba(251, 191, 36, 0.38)",
    activeStroke: "#fbbf24",
    fill: "#141009",
    activeFill: "#241B0B",
    badgeBg: "bg-amber-500/15 text-amber-300 border-amber-400/35",
    textAccent: "text-amber-300",
    lineStroke: "#fbbf24",
  },
  emerald: {
    stroke: "rgba(52, 211, 153, 0.38)",
    activeStroke: "#34d399",
    fill: "#081411",
    activeFill: "#0C241D",
    badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
    textAccent: "text-emerald-300",
    lineStroke: "#34d399",
  },
  cyan: {
    stroke: "rgba(34, 211, 238, 0.38)",
    activeStroke: "#22d3ee",
    fill: "#081318",
    activeFill: "#0B222B",
    badgeBg: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
    textAccent: "text-cyan-300",
    lineStroke: "#22d3ee",
  },
  slate: {
    stroke: "rgba(190, 242, 100, 0.38)",
    activeStroke: "#bef264",
    fill: "#0E120B",
    activeFill: "#182112",
    badgeBg: "bg-[#bef264]/15 text-[#bef264] border-[#bef264]/35",
    textAccent: "text-[#bef264]",
    lineStroke: "#bef264",
  },
};

const SHORT_ROLE_LABELS: Record<SecondBrainCategoryId, string> = {
  core: "知识库与记忆",
  logic: "建模与学习诊断",
  senses: "深度研究与洞察",
  body: "AI 运动与健身教练",
  hands: "造物与全栈交付",
  will: "AI 决策与量化",
};

/**
 * Coordinates (in 600x480 SVG viewBox) for the 6 outer hexagons
 * surrounding the central Coding Everything hub at (300, 240).
 */
const HEX_POSITIONS: Record<
  SecondBrainCategoryId,
  { cx: number; cy: number }
> = {
  core: { cx: 202, cy: 96 },
  logic: { cx: 398, cy: 96 },
  senses: { cx: 102, cy: 240 },
  hands: { cx: 498, cy: 240 },
  body: { cx: 202, cy: 384 },
  will: { cx: 398, cy: 384 },
};

function HexNode({
  category,
  courseCount,
  isActive,
  onHover,
  onSelect,
}: {
  category: SecondBrainCategory;
  courseCount: number;
  isActive: boolean;
  onHover: () => void;
  onSelect: () => void;
}) {
  const palette = HEX_PALETTE[category.accent];
  const pos = HEX_POSITIONS[category.id];

  return (
    <div
      style={{
        left: `${(pos.cx / 600) * 100}%`,
        top: `${(pos.cy / 480) * 100}%`,
        width: "21%",
        aspectRatio: "1 / 1.12",
        transform: "translate(-50%, -50%)",
      }}
      className="absolute z-20"
    >
      {/* Crisp outer SVG hexagon border so clip-path never crops borders */}
      <svg
        viewBox="0 0 100 112"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-sm"
      >
        <polygon
          points="50,2 98,28 98,84 50,110 2,84 2,28"
          fill={isActive ? palette.activeFill : palette.fill}
          fillOpacity={isActive ? 0.88 : 0.76}
          stroke={isActive ? palette.activeStroke : palette.stroke}
          strokeWidth={isActive ? "3.2" : "1.8"}
        />
      </svg>

      {/* Interactive inner frosted-glass CSS clip-path button */}
      <button
        type="button"
        onMouseEnter={onHover}
        onFocus={onHover}
        onClick={onSelect}
        style={HEX_CLIP_STYLE}
        aria-pressed={isActive}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-3 text-center backdrop-blur-[3px] transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none"
      >
        <span
          className={`font-mono text-[10px] sm:text-[11px] font-bold tabular-nums ${palette.textAccent}`}
        >
          {category.code} · {category.name}
        </span>
        <span className="mt-1 text-[11px] sm:text-xs font-bold leading-tight text-white">
          {SHORT_ROLE_LABELS[category.id]}
        </span>
        <span className="mt-1 font-mono text-[10px] tabular-nums text-white/50">
          {courseCount} 门课
        </span>
      </button>
    </div>
  );
}

export default function SecondBrainHoneycomb({
  onSelectCategoryScroll,
  onOpenCourseDetail,
  onEnterBaseWorkspace,
  highlightedHubs,
}: SecondBrainHoneycombProps) {
  const [activeId, setActiveId] = useState<SecondBrainCategoryId>("core");
  const [lockedId, setLockedId] = useState<SecondBrainCategoryId | null>(null);
  const [desktopWebglEnabled, setDesktopWebglEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return !reduced && window.innerWidth >= 768;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      setDesktopWebglEnabled(!reduced && window.innerWidth >= 768);
    };
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const displayedId = lockedId ?? activeId;
  const activeCategory =
    SECOND_BRAIN_CATEGORIES.find((c) => c.id === displayedId) ||
    SECOND_BRAIN_CATEGORIES[0];
  const activePalette = HEX_PALETTE[activeCategory.accent];
  const activeCourses = CATALOG_COURSES.filter(
    (c) => c.categoryId === activeCategory.id,
  );
  const activeSide: MobiusActiveSide =
    activeId === "core" || activeId === "senses" || activeId === "body"
      ? "left"
      : "right";

  return (
    <>
      <div className="mt-6 sm:mt-8 grid grid-cols-1 items-stretch gap-5 sm:gap-6 lg:grid-cols-[13fr_7fr]">
        {/* Mobile (< md): Clean 2-column Organ Selector Grid + Hub CTA without squished hexagons */}
        <div className="md:hidden space-y-3">
          <button
            type="button"
            onClick={() => onEnterBaseWorkspace?.()}
            className="w-full rounded-2xl border border-sky-400/35 bg-[#0F172A] px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
          >
            <div>
              <div className="font-mono text-[10px] tracking-wider text-sky-300">
                方法内核 · CODING EVERYTHING
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                AI Coding 工程全栈底座工作台
              </div>
            </div>
            <span className="text-xs font-mono text-[#bef264] shrink-0">进入 →</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {SECOND_BRAIN_CATEGORIES.map((cat) => {
              const count = CATALOG_COURSES.filter((c) => c.categoryId === cat.id).length;
              const isHighlighted =
                cat.id === activeId || Boolean(highlightedHubs?.includes(cat.id));
              const palette = HEX_PALETTE[cat.accent];
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveId(cat.id);
                    onSelectCategoryScroll(cat.id);
                  }}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    isHighlighted
                      ? `${palette.badgeBg} shadow-sm`
                      : "border-white/12 bg-[#0B0D14] text-white/80"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono opacity-80">
                    <span>{cat.code}</span>
                    <span>{count} 门课</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">{cat.name}</div>
                  <div className="mt-0.5 text-[11px] text-white/60 line-clamp-1">
                    {SHORT_ROLE_LABELS[cat.id]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop/Tablet (md+): Honeycomb Brain + Figure-8 3D Three.js Particle Möbius */}
        <div className="hidden md:flex flex-col">
          <div className="relative w-full flex-1 min-h-[460px] lg:min-h-[540px] aspect-[600/460] rounded-2xl border border-white/12 bg-[#080B12] overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
            {/* Layer 1 (z-0): Subtle Brain Cortex Outer Silhouette */}
            <svg
              viewBox="0 0 600 480"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            >
              <path
                d="M 300 22 C 175 18, 42 98, 32 230 C 24 338, 110 444, 232 458 C 264 462, 286 448, 300 434 C 314 448, 336 462, 368 458 C 490 444, 576 338, 568 230 C 558 98, 425 18, 300 22 Z"
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <line
                x1="300"
                y1="34"
                x2="300"
                y2="432"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
            </svg>

            {/* Layer 2 (z-10): Real-time Figure-8 3D Three.js Particle Möbius Strip (desktop only; SVG fallback on mobile/reduced-motion) */}
            <div className="pointer-events-none absolute inset-0 z-10">
              {desktopWebglEnabled ? (
                <Suspense fallback={null}>
                  <ThreeMobiusCanvas
                    accentHex={activePalette.lineStroke}
                    activeSide={activeSide}
                  />
                </Suspense>
              ) : (
                <svg viewBox="0 0 600 466" className="h-full w-full opacity-55" aria-hidden="true">
                  <path
                    d="M 300 233 C 210 110, 95 145, 95 233 C 95 321, 210 356, 300 233 C 390 110, 505 145, 505 233 C 505 321, 390 356, 300 233 Z"
                    fill="none"
                    stroke={activePalette.lineStroke}
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                  />
                </svg>
              )}
            </div>

            {/* Center Hub Hexagon: Coding Everything */}
            <div
              style={{
                left: "50%",
                top: "50%",
                width: "19.5%",
                aspectRatio: "1 / 1.12",
                transform: "translate(-50%, -50%)",
              }}
              className="absolute z-20"
            >
              <svg
                viewBox="0 0 100 112"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-md"
              >
                <polygon
                  points="50,2 98,28 98,84 50,110 2,84 2,28"
                  fill="#0F172A"
                  stroke="#0369A1"
                  strokeWidth="2.4"
                />
              </svg>
              <button
                type="button"
                onClick={() => onEnterBaseWorkspace?.()}
                title="进入《AI Coding 工程全栈课》底座工作台"
                style={HEX_CLIP_STYLE}
                className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-2 text-center text-white transition-transform duration-150 hover:scale-[1.04] focus-visible:outline-none"
              >
                <span className="font-mono text-[9px] sm:text-[10px] font-semibold tracking-wider text-sky-300">
                  方法内核
                </span>
                <span className="mt-0.5 text-[11px] sm:text-xs font-bold leading-tight">
                  Coding
                  <br />
                  Everything
                </span>
                <span className="mt-1 text-[9px] text-slate-300">
                  点击进底座 →
                </span>
              </button>
            </div>

            {/* Outer 6 Functional Zone Hexagons */}
            {SECOND_BRAIN_CATEGORIES.map((cat) => {
              const count = CATALOG_COURSES.filter(
                (c) => c.categoryId === cat.id,
              ).length;
              const isHighlighted =
                cat.id === activeId ||
                Boolean(highlightedHubs?.includes(cat.id));
              return (
                <HexNode
                  key={cat.id}
                  category={cat}
                  courseCount={count}
                  isActive={isHighlighted}
                  onHover={() => {
                    if (!lockedId) setActiveId(cat.id);
                  }}
                  onSelect={() => {
                    setLockedId(cat.id);
                    setActiveId(cat.id);
                    onSelectCategoryScroll(cat.id);
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Right 35% (3.5): Active Functional Zone Inspector matching diagram height */}
        <div className="flex flex-col">
          <div className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#0B0D14] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${activePalette.badgeBg}`}
                >
                  {activeCategory.code} · {activeCategory.name}（
                  {activeCategory.englishName}）
                </span>
                <div className="flex items-center gap-2">
                  {lockedId ? (
                    <button
                      type="button"
                      onClick={() => setLockedId(null)}
                      className="text-[11px] text-sky-300 hover:underline cursor-pointer"
                    >
                      恢复悬停切换
                    </button>
                  ) : null}
                  <span className="font-mono text-xs tabular-nums text-white/50">
                    {activeCourses.length} 门专题课
                  </span>
                </div>
              </div>

              <h2 className="mt-4 text-xl font-bold text-white">
                {activeCategory.organRole}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {activeCategory.coreQuestion}
              </p>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="text-xs font-semibold text-white/50">
                  本功能区包含课程
                </div>
                <ul className="mt-3 divide-y divide-white/10">
                  {activeCourses.map((course) => (
                    <li key={course.slug} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onOpenCourseDetail(course.slug)}
                        className="group flex w-full items-center justify-between gap-2 text-left text-xs cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="mr-2 font-mono font-semibold tabular-nums text-white/40">
                            {String(course.order).padStart(2, "0")}
                          </span>
                          <span className="font-semibold text-white/90 group-hover:text-[#bef264]">
                            {course.title}
                          </span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/40 group-hover:text-[#bef264]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {(activeCategory.upstream || activeCategory.downstream || activeCategory.loopRole || activeCategory.theoryAnchor) ? (
                <details className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[11px] leading-relaxed text-white/70">
                  <summary className="cursor-pointer font-semibold text-white/80 hover:text-white">
                    展开查看中枢输入输出与协同机理
                  </summary>
                  <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
                    {activeCategory.upstream ? (
                      <div>
                        <strong className="text-white">上游输入：</strong>
                        {activeCategory.upstream}
                      </div>
                    ) : null}
                    {activeCategory.downstream ? (
                      <div>
                        <strong className="text-white">下游输出：</strong>
                        {activeCategory.downstream}
                      </div>
                    ) : null}
                    {activeCategory.loopRole ? (
                      <div className="text-[#bef264]">
                        <strong>协同职责：</strong>
                        {activeCategory.loopRole}
                      </div>
                    ) : null}
                    {activeCategory.theoryAnchor ? (
                      <div className="text-sky-200">
                        <strong>方法依据：</strong>
                        {activeCategory.theoryAnchor}
                      </div>
                    ) : null}
                  </div>
                </details>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => onSelectCategoryScroll(activeCategory.id)}
              className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12] hover:border-[#bef264]/50 cursor-pointer"
            >
              <span>定位到下方「{activeCategory.name}」课程卡片</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-white/50">
        悬停或点击蜂窝脑区查看详情，∞ 字形莫比乌斯粒子带代表「编码规则 → 验真 → 写回外脑」的持续循环。
      </p>
    </>
  );
}
