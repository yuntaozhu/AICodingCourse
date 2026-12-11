import { useState } from "react";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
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
  logic: "数理与推理",
  senses: "视听与美学",
  body: "AI 教练与诊断",
  hands: "造物与交付",
  will: "风控与拆弹",
};

/**
 * Coordinates (in 600x480 SVG viewBox) for the 6 outer hexagons
 * surrounding the central Coding Everything hub at (300, 240).
 */
const HEX_POSITIONS: Record<
  SecondBrainCategoryId,
  { cx: number; cy: number }
> = {
  core: { cx: 215, cy: 108 },
  logic: { cx: 385, cy: 108 },
  senses: { cx: 130, cy: 240 },
  hands: { cx: 470, cy: 240 },
  body: { cx: 215, cy: 372 },
  will: { cx: 385, cy: 372 },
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
        width: "26.5%",
        aspectRatio: "1 / 1.12",
        transform: "translate(-50%, -50%)",
      }}
      className="absolute z-10"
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
          stroke={isActive ? palette.activeStroke : palette.stroke}
          strokeWidth={isActive ? "3.2" : "1.8"}
        />
      </svg>

      {/* Interactive inner CSS clip-path button */}
      <button
        type="button"
        onMouseEnter={onHover}
        onFocus={onHover}
        onClick={onSelect}
        style={HEX_CLIP_STYLE}
        aria-pressed={isActive}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center px-3 text-center transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none"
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
}: SecondBrainHoneycombProps) {
  const [activeId, setActiveId] = useState<SecondBrainCategoryId>("core");

  const activeCategory =
    SECOND_BRAIN_CATEGORIES.find((c) => c.id === activeId) ||
    SECOND_BRAIN_CATEGORIES[0];
  const activePalette = HEX_PALETTE[activeCategory.accent];
  const activeCourses = CATALOG_COURSES.filter(
    (c) => c.categoryId === activeCategory.id,
  );

  return (
    <div className="mt-8 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
      {/* Left 7 cols: CSS + SVG Honeycomb Brain with Möbius Strip & Neural Links */}
      <div className="lg:col-span-7">
        <div className="relative mx-auto w-full max-w-[600px] aspect-[600/480] rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden">
          {/* Background SVG Layer: Brain Cortex Silhouette + Möbius Strip + 6 Neural Lines */}
          <svg
            viewBox="0 0 600 480"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient
                id="mobiusGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#0369A1" stopOpacity="0.38" />
                <stop offset="50%" stopColor="#047857" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#4338CA" stopOpacity="0.38" />
              </linearGradient>
            </defs>

            {/* Subtle Brain Cortex Outer Silhouette */}
            <path
              d="M 300 32 C 185 28, 72 104, 62 228 C 54 328, 128 432, 238 446 C 266 450, 286 438, 300 426 C 314 438, 334 450, 362 446 C 472 432, 546 328, 538 228 C 528 104, 415 28, 300 32 Z"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            {/* Brain Hemisphere Midline */}
            <line
              x1="300"
              y1="44"
              x2="300"
              y2="424"
              stroke="#E2E8F0"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />

            {/* Continuous Möbius Strip (Figure-8 Infinity Loop) weaving left & right hemispheres */}
            <path
              d="M 300 240 C 232 138, 108 156, 108 240 C 108 324, 232 342, 300 240 C 368 138, 492 156, 492 240 C 492 324, 368 342, 300 240 Z"
              fill="none"
              stroke="url(#mobiusGrad)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 300 240 C 232 138, 108 156, 108 240 C 108 324, 232 342, 300 240 C 368 138, 492 156, 492 240 C 492 324, 368 342, 300 240 Z"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeDasharray="6 6"
            />

            {/* 6 Neural Connector Lines from Center Hub to each Hexagon */}
            {SECOND_BRAIN_CATEGORIES.map((cat) => {
              const pos = HEX_POSITIONS[cat.id];
              const isActive = cat.id === activeId;
              const palette = HEX_PALETTE[cat.accent];
              return (
                <line
                  key={cat.id}
                  x1="300"
                  y1="240"
                  x2={pos.cx}
                  y2={pos.cy}
                  stroke={isActive ? palette.lineStroke : "#CBD5E1"}
                  strokeWidth={isActive ? "2.6" : "1.4"}
                  strokeDasharray={isActive ? undefined : "4 4"}
                />
              );
            })}
          </svg>

          {/* Center Hub Hexagon: Coding Everything */}
          <div
            style={{
              left: "50%",
              top: "50%",
              width: "26.5%",
              aspectRatio: "1 / 1.12",
              transform: "translate(-50%, -50%)",
            }}
            className="absolute z-10"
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
            <div
              style={HEX_CLIP_STYLE}
              className="relative flex h-full w-full flex-col items-center justify-center px-2 text-center text-white"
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
                莫比乌斯协同环
              </span>
            </div>
          </div>

          {/* Outer 6 Functional Zone Hexagons */}
          {SECOND_BRAIN_CATEGORIES.map((cat) => {
            const count = CATALOG_COURSES.filter(
              (c) => c.categoryId === cat.id,
            ).length;
            return (
              <HexNode
                key={cat.id}
                category={cat}
                courseCount={count}
                isActive={cat.id === activeId}
                onHover={() => setActiveId(cat.id)}
                onSelect={() => {
                  setActiveId(cat.id);
                  onSelectCategoryScroll(cat.id);
                }}
              />
            );
          })}
        </div>

        <p className="mt-2.5 text-center text-xs text-slate-500">
          悬停或点击蜂窝脑区查看详情，莫比乌斯环代表「编码规则 → 验真 → 写回外脑」的持续循环。
        </p>
      </div>

      {/* Right 5 cols: Active Functional Zone Inspector */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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

          <h2 className="mt-3 text-lg font-bold text-slate-900">
            {activeCategory.organRole}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {activeCategory.coreQuestion}
          </p>

          {activeCategory.theoryAnchor ? (
            <div className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
              <span className="inline-flex items-center gap-1 font-semibold text-sky-700">
                <Sparkles className="h-3 w-3" />
                <span>方法锚点：</span>
              </span>
              {activeCategory.theoryAnchor}
            </div>
          ) : null}

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-500">
              本功能区包含课程
            </div>
            <ul className="mt-2.5 divide-y divide-slate-100">
              {activeCourses.map((course) => (
                <li key={course.slug} className="py-2 first:pt-0 last:pb-0">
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

          <button
            type="button"
            onClick={() => onSelectCategoryScroll(activeCategory.id)}
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <span>定位到下方「{activeCategory.name}」课程卡片</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
