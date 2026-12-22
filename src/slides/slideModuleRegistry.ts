/**
 * Slide module registry — code-split loaders keyed by moduleId, plus stable slideIds.
 *
 * - `SLIDE_MODULES`: nav metadata + `load()` (dynamic import of `@/components/slides/ModuleN`).
 * - `SLIDE_ANCHORS`: named slides with a durable id (`<moduleId>/<Key>`, e.g. `m1/P7`).
 *   Lab jumps / deep links resolve through anchors, never through `allSlides.indexOf(...)`.
 * - Non-anchored slides get a module-local ordinal id `<moduleId>#<n>` (stable as long as the
 *   module's slide order does not change; add an anchor if you need a durable link).
 *
 * `loadSlidesDeck()` assembles the same shape the old eager `slidesDeck.tsx` exported
 * (`modules`, `labs`, `allSlides`, `resolveRevealJump`) plus `slideIds`.
 *
 * Keep this file free of static slide imports: it must stay light enough to be statically
 * imported by App for prefetching.
 */
import type { ComponentType } from "react";
import type { LabJumpItem, ModuleNavItem } from "@/components/Presentation";
import { SLIDE_ID_REGISTRY } from "@/data/lectureTypes";

export type SlideComponent = ComponentType;

/** Pseudo-module holding trailing slides that are not part of any nav module. */
export const EXTRA_SLIDES_MODULE_ID = "extra";

export interface SlideModuleDef {
  id: string;
  label: string;
  title: string;
  load: () => Promise<SlideComponent[]>;
}

export interface SlideAnchorDef {
  /** Stable id, `<moduleId>/<Key>`. */
  slideId: string;
  moduleId: string;
  load: () => Promise<SlideComponent>;
}

interface LabAnchorDef {
  id: string;
  label: string | ((ctx: { bookCount: number }) => string);
  slideId: string;
  v: number;
}

/* ------------------------------------------------------------------ modules */

export const SLIDE_MODULES: readonly SlideModuleDef[] = [
  { id: "m1", label: "M1 全景体验", title: "Module 1: 30 分钟全景体验——一个人，就是一支软件团队", load: () => import("@/components/slides/Module1").then((m) => m.Module1Slides) },
  { id: "m2", label: "M2 上下文治理", title: "Module 2: 上下文工程与知识库治理——用 4 格蓝图管住大资料库", load: () => import("@/components/slides/Module2").then((m) => m.Module2Slides) },
  { id: "m3", label: "M3 真实交付", title: "Module 3: 从蓝图到真实交付——轻量三层结构与第一个可验真作品", load: () => import("@/components/slides/Module3").then((m) => m.Module3Slides) },
  { id: "m4", label: "M4 Rules·MCP", title: "Module 4: .cursor/rules、AGENTS.md 与 MCP 架构", load: () => import("@/components/slides/Module4").then((m) => m.Module4Slides) },
  { id: "m5", label: "M5 DoD自愈", title: "Module 5: DoD 完成定义与终端自愈流程", load: () => import("@/components/slides/Module5").then((m) => m.Module5Slides) },
  { id: "m6", label: "M6 异步Bugbot", title: "Module 6: Background Agents、CLI 与 Bugbot", load: () => import("@/components/slides/Module6").then((m) => m.Module6Slides) },
  { id: "m7", label: "M7 ROI演进", title: "Module 7: 独立开发者 ROI 与架构大脑", load: () => import("@/components/slides/Module7").then((m) => m.Module7Slides) },
  { id: "m8", label: "M8 长程Harness", title: "Module 8: 长程软件任务的 Harness 与多 Coding Agent 协同", load: () => import("@/components/slides/Module8").then((m) => m.Module8Slides) },
  { id: "m9", label: "M9 全栈图谱", title: "Module 9: Vibe Coder's Handbook 全栈工具图谱与白盒实战", load: () => import("@/components/slides/Module9").then((m) => m.Module9Slides) },
  { id: "m10", label: "M10 审美与效能", title: "Module 10: AI Coding 审美积累与 VibeCoding 效能实践", load: () => import("@/components/slides/Module10").then((m) => m.VibeCodingAestheticsSlides) },
  { id: "m11", label: "M11 Agent蓝图", title: "Module 11: Agent 产品蓝图、Workflow 决策与治理架构", load: () => import("@/components/slides/Module11").then((m) => m.Module11Slides) },
  { id: "m12", label: "M12 运行时KB", title: "Module 12: 运行时 Agent 工作流与领域知识库工程实现", load: () => import("@/components/slides/Module12").then((m) => m.Module12Slides) },
  { id: "m13-gov", label: "M13-Gov 治理", title: "Module 13-Gov: Agent 系统产品与治理 Capstone（无代码版）", load: () => import("@/components/slides/Module13Gov").then((m) => m.Module13GovSlides) },
  { id: "m13-eng", label: "M13-Eng 工程", title: "Module 13-Eng: 生产级 Agent、Harness 与运行时 KB 工程 Capstone", load: () => import("@/components/slides/Module13Eng").then((m) => m.Module13EngSlides) },
];

const EXTRA_SLIDES_LOADER = (): Promise<SlideComponent[]> =>
  import("@/components/slides/Module8/KnowledgeBaseSlide").then((m) => [m.default]);

const MODULE_BY_ID = new Map(SLIDE_MODULES.map((m) => [m.id.toLowerCase(), m]));

/* ------------------------------------------------------------------ anchors */

function anchor(
  moduleId: string,
  key: string,
  load: () => Promise<SlideComponent>
): SlideAnchorDef {
  return { slideId: `${moduleId}/${key}`, moduleId, load };
}

export const SLIDE_ANCHORS: readonly SlideAnchorDef[] = [
  anchor("m1", "P7", () => import("@/components/slides/Module1/P7").then((m) => m.default)),
  anchor("m2", "P12e", () => import("@/components/slides/Module2/P12e").then((m) => m.default)),
  anchor("m4", "P31c", () => import("@/components/slides/Module4/P31c").then((m) => m.default)),
  anchor("m4", "P31d", () => import("@/components/slides/Module4/P31d").then((m) => m.default)),
  anchor("m4", "P32", () => import("@/components/slides/Module4/P32").then((m) => m.default)),
  anchor("m4", "P32b", () => import("@/components/slides/Module4/P32b").then((m) => m.default)),
  anchor("m6", "P85d", () => import("@/components/slides/Module6/P85d").then((m) => m.default)),
  anchor("m6", "P85e", () => import("@/components/slides/Module6/P85e").then((m) => m.default)),
  anchor("m6", "P85f", () => import("@/components/slides/Module6/P85f").then((m) => m.default)),
  anchor("m6", "P85g", () => import("@/components/slides/Module6/P85g").then((m) => m.default)),
  anchor("m7", "P92d", () => import("@/components/slides/Module7/P92d").then((m) => m.default)),
  anchor("m7", "P99b", () => import("@/components/slides/Module7/P99b").then((m) => m.default)),
  anchor("m8", "AgentHarnessSlide", () => import("@/components/slides/Module8/AgentHarnessSlide").then((m) => m.default)),
  anchor("m9", "V5", () => import("@/components/slides/Module9/V5").then((m) => m.default)),
  anchor("m9", "V5d", () => import("@/components/slides/Module9/V5d").then((m) => m.default)),
  anchor("m10", "AestheticsLabSlide", () => import("@/components/slides/Module10").then((m) => m.AestheticsLabSlide)),
  anchor("m11", "HitlSignoffSlide", () => import("@/components/slides/Module11/HitlSignoffSlide").then((m) => m.default)),
  anchor("m12", "RuntimeKbSlide", () => import("@/components/slides/Module12/RuntimeKbSlide").then((m) => m.default)),
  anchor("m12", "AgentLoopSlide", () => import("@/components/slides/Module12/AgentLoopSlide").then((m) => m.default)),
  anchor("m13-gov", "GovEvalSlide", () => import("@/components/slides/Module13Gov/GovEvalSlide").then((m) => m.default)),
  anchor("m13-eng", "DualEvalChecklistSlide", () => import("@/components/slides/Module13Eng/DualEvalChecklistSlide").then((m) => m.default)),
  anchor(EXTRA_SLIDES_MODULE_ID, "KnowledgeBaseSlide", () => import("@/components/slides/Module8/KnowledgeBaseSlide").then((m) => m.default)),
];

const ANCHOR_BY_ID = new Map(SLIDE_ANCHORS.map((a) => [a.slideId, a]));

const LAB_ANCHORS: readonly LabAnchorDef[] = [
  { id: "plan-prompt", label: "01 Plan→Agent 提示词沙盘", slideId: "m1/P7", v: 2 },
  { id: "cursor-rules", label: "02 .mdc 规则与 AGENTS 沙盘", slideId: "m4/P31c", v: 1 },
  { id: "mcp-toolbox", label: "03 MCP 配置与轨迹模拟", slideId: "m4/P32", v: 2 },
  { id: "bugbot-review", label: "04 Bugbot 实时评审台", slideId: "m6/P85d", v: 0 },
  { id: "book-kb", label: ({ bookCount }) => `05 AI书籍知识库与备课 (${bookCount}册)`, slideId: "extra/KnowledgeBaseSlide", v: 0 },
  { id: "agent-harness", label: "06 长程 Coding Harness & Worktree (M8)", slideId: "m8/AgentHarnessSlide", v: 0 },
  { id: "vibe-stack-map", label: "07 Vibe 全栈图谱与报错解码 (Handbook)", slideId: "m9/V5", v: 0 },
  { id: "ui-inspiration", label: "08 前端审美与组件参考库 (23站)", slideId: "m10/AestheticsLabSlide", v: 0 },
  { id: "efficiency-assessment", label: "09 AI 编码效能自测 (Sonar 7 Habits)", slideId: "m7/P99b", v: 0 },
  { id: "devops-ai-first", label: "10 DevOps vs AI-First 仪表盘 (D3.js)", slideId: "m6/P85e", v: 0 },
  { id: "arch-decision-sim", label: "11 架构决策模拟器 (Module 9 小游戏)", slideId: "m9/V5d", v: 0 },
  { id: "smart-code-review", label: "12 Smart Code Review 沙盘 (Bugbot)", slideId: "m6/P85f", v: 0 },
  { id: "code-health-sim", label: "13 Code Health 演化模拟器 (M6)", slideId: "m6/P85g", v: 0 },
  { id: "prompt-crafting", label: "14 Prompt Crafting 规则生成器 (M4)", slideId: "m4/P31d", v: 0 },
  { id: "velocity-heatmap", label: "15 Developer Velocity 热力图 (D3.js)", slideId: "m7/P92d", v: 0 },
  { id: "mcp-registry", label: "16 MCP Registry 浏览器 (M4)", slideId: "m4/P32b", v: 0 },
  { id: "context-slice", label: "17 上下文切片与 Token 预算沙盘 (M2)", slideId: "m2/P12e", v: 0 },
  { id: "runtime-kb-rag", label: "18 运行时 KB：ACL Pre-filter 沙盘 (M12)", slideId: "m12/RuntimeKbSlide", v: 0 },
  { id: "agent-workflow-sim", label: "19 运行时 Agent 工具循环与熔断 (M12)", slideId: "m12/AgentLoopSlide", v: 0 },
  { id: "gov-trajectory-eval", label: "20 无代码 Agent 预制轨迹评审台 (M13-Gov)", slideId: "m13-gov/GovEvalSlide", v: 0 },
  { id: "agent-blueprint-signoff", label: "21 Agent 蓝图 HITL 签收台 (M11)", slideId: "m11/HitlSignoffSlide", v: 0 },
  { id: "eng-capstone-checklist", label: "22 工程 Capstone 放行清单 (M13-Eng)", slideId: "m13-eng/DualEvalChecklistSlide", v: 0 },
];

/* ------------------------------------------------------------ module loading */

const moduleCache = new Map<string, Promise<SlideComponent[]>>();

/** Dynamically import (once) the slides of one module. Rejects for unknown ids. */
export function loadSlideModule(moduleId: string): Promise<SlideComponent[]> {
  const key = moduleId.toLowerCase();
  const cached = moduleCache.get(key);
  if (cached) return cached;

  let loader: (() => Promise<SlideComponent[]>) | undefined;
  if (key === EXTRA_SLIDES_MODULE_ID) loader = EXTRA_SLIDES_LOADER;
  else loader = MODULE_BY_ID.get(key)?.load;
  if (!loader) return Promise.reject(new Error(`Unknown slide module: ${moduleId}`));

  const promise = loader().catch((err) => {
    moduleCache.delete(key); // allow retry after a failed chunk fetch
    throw err;
  });
  moduleCache.set(key, promise);
  return promise;
}

/** Warm the chunk(s) for a module (fire-and-forget; errors are swallowed). */
export function prefetchSlideModule(moduleId: string): void {
  void loadSlideModule(moduleId).catch(() => {});
}

export function hasSlideModule(moduleId: string): boolean {
  return MODULE_BY_ID.has(moduleId.toLowerCase());
}

/** Drop cached component arrays (browser still keeps the JS chunks). Call when leaving Reveal. */
export function releaseSlideModuleCache(): void {
  moduleCache.clear();
}

/** Stable id for the n-th (0-based) slide of a module when it has no anchor. */
export function ordinalSlideId(moduleId: string, indexInModule: number): string {
  return `${moduleId}#${indexInModule}`;
}

/** Resolve a stable anchor id to its component (loads only that slide's chunk). */
export function loadSlideByAnchor(slideId: string): Promise<SlideComponent> {
  const def = ANCHOR_BY_ID.get(slideId);
  return def ? def.load() : Promise.reject(new Error(`Unknown slide anchor: ${slideId}`));
}

/* --------------------------------------------------------------------- deck */

export interface RevealJumpTarget {
  moduleId?: string;
  labId?: string;
  /** Stable slide id (`m1/P7` anchor or `m1#3` ordinal). Takes precedence over module/lab. */
  slideId?: string;
  slideOffset?: number;
}

export interface SlidesDeck {
  modules: ModuleNavItem[];
  labs: LabJumpItem[];
  allSlides: SlideComponent[];
  /** Same length/order as `allSlides`; stable React keys and deep-link ids. */
  slideIds: string[];
  /** Horizontal Reveal index for a stable slideId, or -1. */
  getSlideIndex: (slideId: string) => number;
  resolveRevealJump: (target: RevealJumpTarget) => { h: number; v?: number } | null;
}

let deckPromise: Promise<SlidesDeck> | null = null;

async function buildSlidesDeck(): Promise<SlidesDeck> {
  const [slideArrays, extra, { AI_BOOKS_KNOWLEDGE_BASE }] = await Promise.all([
    Promise.all(SLIDE_MODULES.map((m) => loadSlideModule(m.id))),
    loadSlideModule(EXTRA_SLIDES_MODULE_ID),
    import("@/data/aiBooksKnowledgeBase"),
  ]);

  // Resolve anchors to component identities (cheap: chunks are already loaded above).
  const anchorEntries = await Promise.all(
    SLIDE_ANCHORS.map(async (a) => [a.slideId, await a.load()] as const)
  );
  const componentByAnchorId = new Map(anchorEntries);
  const anchorIdByComponent = new Map<SlideComponent, string>();
  for (const [slideId, comp] of anchorEntries) {
    if (!anchorIdByComponent.has(comp)) anchorIdByComponent.set(comp, slideId);
  }

  const modules: ModuleNavItem[] = [];
  const allSlides: SlideComponent[] = [];
  const slideIds: string[] = [];
  const usedIds = new Set<string>();

  const pushSlides = (moduleId: string, slides: SlideComponent[]) => {
    slides.forEach((comp, i) => {
      let id = ordinalSlideId(moduleId, i);
      const anchorId = anchorIdByComponent.get(comp);
      // Only adopt the anchor id when the anchor belongs to this module and is unused
      // (guards against the same component appearing twice).
      if (anchorId && anchorId.startsWith(`${moduleId}/`) && !usedIds.has(anchorId)) id = anchorId;
      usedIds.add(id);
      allSlides.push(comp);
      slideIds.push(id);
    });
  };

  SLIDE_MODULES.forEach((def, idx) => {
    const slides = slideArrays[idx];
    modules.push({
      id: def.id,
      label: def.label,
      title: def.title,
      startIndex: allSlides.length,
      slideCount: slides.length,
    });
    pushSlides(def.id, slides);
  });
  pushSlides(EXTRA_SLIDES_MODULE_ID, extra);

  const indexById = new Map<string, number>();
  slideIds.forEach((id, i) => indexById.set(id, i));
  // Anchors resolve by component identity so they stay valid even if a slide is
  // referenced from a different module's array than the one it is anchored to.
  const getSlideIndex = (slideId: string): number => {
    const direct = indexById.get(slideId);
    if (direct !== undefined) return direct;
    const comp = componentByAnchorId.get(slideId);
    return comp ? allSlides.indexOf(comp) : -1; // identity lookup of a known anchor, not a positional guess
  };

  const bookCount = AI_BOOKS_KNOWLEDGE_BASE.length;
  const labs: LabJumpItem[] = LAB_ANCHORS.map((lab) => ({
    id: lab.id,
    label: typeof lab.label === "function" ? lab.label({ bookCount }) : lab.label,
    h: getSlideIndex(lab.slideId),
    v: lab.v,
  }));

  const resolveRevealJump: SlidesDeck["resolveRevealJump"] = (target) => {
    if (target.slideId) {
      const h = getSlideIndex(target.slideId);
      if (h >= 0) return { h, v: 0 };
      // Lecture semantic ids (e.g. m12-post-filter-leak) → module start + slideOffset
      const lecture = SLIDE_ID_REGISTRY[target.slideId];
      if (lecture) {
        const mod = modules.find((m) => m.id === lecture.moduleId);
        if (mod) return { h: mod.startIndex + lecture.slideOffset, v: 0 };
      }
    }
    if (target.labId) {
      const lab = labs.find((l) => l.id === target.labId);
      if (lab && lab.h >= 0) return { h: lab.h, v: lab.v };
    }
    if (target.moduleId) {
      const mod = modules.find((m) => m.id === target.moduleId);
      if (mod) return { h: mod.startIndex + (target.slideOffset ?? 0), v: 0 };
    }
    return null;
  };

  return { modules, labs, allSlides, slideIds, getSlideIndex, resolveRevealJump };
}

/** Load (once) every slide module and assemble the full deck. */
export function loadSlidesDeck(): Promise<SlidesDeck> {
  if (!deckPromise) {
    deckPromise = buildSlidesDeck().catch((err) => {
      deckPromise = null;
      throw err;
    });
  }
  return deckPromise;
}

/** Forget the assembled deck + module cache (call when leaving Reveal to free component refs). */
export function releaseSlidesDeck(): void {
  deckPromise = null;
  releaseSlideModuleCache();
}
