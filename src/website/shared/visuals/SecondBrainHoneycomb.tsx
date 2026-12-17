import { lazy, Suspense, useState } from "react";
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
    stroke: "#BAE6FD",
    activeStroke: "#0369A1",
    fill: "#FFFFFF",
    activeFill: "#F0F9FF",
    badgeBg: "bg-sky-50 text-sky-700 border-sky-200",
    textAccent: "text-sky-700",
    lineStroke: "#0369A1",
  },
  indigo: {
    stroke: "#C7D2FE",
    activeStroke: "#4338CA",
    fill: "#FFFFFF",
    activeFill: "#EEF2FF",
    badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200",
    textAccent: "text-indigo-700",
    lineStroke: "#4338CA",
  },
  amber: {
    stroke: "#FDE68A",
    activeStroke: "#B45309",
    fill: "#FFFFFF",
    activeFill: "#FFFBEB",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
    textAccent: "text-amber-700",
    lineStroke: "#B45309",
  },
  emerald: {
    stroke: "#A7F3D0",
    activeStroke: "#047857",
    fill: "#FFFFFF",
    activeFill: "#ECFDF5",
    badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    textAccent: "text-emerald-700",
    lineStroke: "#047857",
  },
  cyan: {
    stroke: "#A5F3FC",
    activeStroke: "#0E7490",
    fill: "#FFFFFF",
    activeFill: "#ECFEFF",
    badgeBg: "bg-cyan-50 text-cyan-800 border-cyan-200",
    textAccent: "text-cyan-700",
    lineStroke: "#0E7490",
  },
  slate: {
    stroke: "#CBD5E1",
    activeStroke: "#334155",
    fill: "#FFFFFF",
    activeFill: "#F8FAFC",
    badgeBg: "bg-slate-100 text-slate-700 border-slate-300",
    textAccent: "text-slate-700",
    lineStroke: "#334155",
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
        <span className="mt-1 text-[11px] sm:text-xs font-bold leading-tight text-slate-900">
          {SHORT_ROLE_LABELS[category.id]}
        </span>
        <span className="mt-1 font-mono text-[10px] tabular-nums text-slate-500">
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

  const activeCategory =
    SECOND_BRAIN_CATEGORIES.find((c) => c.id === activeId) ||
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
      <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[13fr_7fr]">
        {/* Left 65% (6.5): Larger Honeycomb Brain + Figure-8 3D Three.js Particle Möbius */}
        <div className="flex flex-col">
          <div className="relative w-full flex-1 min-h-[460px] lg:min-h-[540px] aspect-[600/460] rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden">
            {/* Layer 1 (z-0): Subtle Brain Cortex Outer Silhouette */}
            <svg
              viewBox="0 0 600 480"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            >
              <path
                d="M 300 22 C 175 18, 42 98, 32 230 C 24 338, 110 444, 232 458 C 264 462, 286 448, 300 434 C 314 448, 336 462, 368 458 C 490 444, 576 338, 568 230 C 558 98, 425 18, 300 22 Z"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />
              <line
                x1="300"
                y1="34"
                x2="300"
                y2="432"
                stroke="#E2E8F0"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
            </svg>

            {/* Layer 2 (z-10): Real-time Figure-8 3D Three.js Particle Möbius Strip */}
            <div className="pointer-events-none absolute inset-0 z-10">
              <Suspense fallback={null}>
                <ThreeMobiusCanvas
                  accentHex={activePalette.lineStroke}
                  activeSide={activeSide}
                />
              </Suspense>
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
                  onHover={() => setActiveId(cat.id)}
                  onSelect={() => {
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
          <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${activePalette.badgeBg}`}
                >
                  {activeCategory.code} · {activeCategory.name}（
                  {activeCategory.englishName}）
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {activeCourses.length} 门专题课
                </span>
              </div>

              {(activeCategory.upstream || activeCategory.downstream || activeCategory.loopRole) ? (
                <div className="mt-3 space-y-1.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
                  {activeCategory.upstream ? (
                    <div>
                      <strong className="text-slate-800">上游输入：</strong>
                      {activeCategory.upstream}
                    </div>
                  ) : null}
                  {activeCategory.downstream ? (
                    <div>
                      <strong className="text-slate-800">下游输出：</strong>
                      {activeCategory.downstream}
                    </div>
                  ) : null}
                  {activeCategory.loopRole ? (
                    <div className="text-sky-800">
                      <strong>微循环职责：</strong>
                      {activeCategory.loopRole}
                    </div>
                  ) : null}
                </div>
              ) : null}

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {activeCategory.organRole}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {activeCategory.coreQuestion}
              </p>

              {activeCategory.theoryAnchor ? (
                <div className="mt-4 rounded-lg bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
                  <span className="inline-flex items-center gap-1 font-semibold text-sky-700">
                    <Sparkles className="h-3 w-3" />
                    <span>方法锚点：</span>
                  </span>
                  {activeCategory.theoryAnchor}
                </div>
              ) : null}

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-500">
                  本功能区包含课程
                </div>
                <ul className="mt-3 divide-y divide-slate-100">
                  {activeCourses.map((course) => (
                    <li key={course.slug} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onOpenCourseDetail(course.slug)}
                        className="group flex w-full items-center justify-between gap-2 text-left text-xs"
                      >
                        <div className="min-w-0">
                          <span className="mr-2 font-mono font-semibold tabular-nums text-slate-400">
                            {String(course.order).padStart(2, "0")}
                          </span>
                          <span className="font-semibold text-slate-800 group-hover:text-sky-700">
                            {course.title}
                          </span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-sky-700" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectCategoryScroll(activeCategory.id)}
              className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              <span>定位到下方「{activeCategory.name}」课程卡片</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      <p className="mt-2.5 text-xs text-slate-500">
        悬停或点击蜂窝脑区查看详情，∞ 字形莫比乌斯粒子带代表「编码规则 → 验真 → 写回外脑」的持续循环。
      </p>
    </>
  );
}
