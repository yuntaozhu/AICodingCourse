import { useEffect, useRef, useState } from "react";
import Reveal from "reveal.js";
import { BookOpen, Check, ChevronDown, FlaskConical, Layers, LayoutGrid, PanelLeft } from "lucide-react";
import CourseNavSidebar from "@/components/CourseNavSidebar";
import KnowledgeBaseSidebar from "@/components/KnowledgeBaseSidebar";
import RevealBlueprintSidebar from "@/components/RevealBlueprintSidebar";
import SidebarPerformanceMonitor from "@/components/SidebarPerformanceMonitor";
import { AI_BOOKS_KNOWLEDGE_BASE } from "@/data/aiBooksKnowledgeBase";
import {
  probeServerHealth,
  recordInteractionLatency,
  resetSandboxTelemetryScore,
} from "@/lib/performanceTelemetry";

import { recordModuleParticipationApi } from "@/lib/apiClient";

export interface ModuleNavItem {
  id: string;
  label: string;
  title: string;
  startIndex: number;
  slideCount?: number;
}

export interface LabJumpItem {
  id: string;
  label: string;
  h: number;
  v: number;
}

interface PresentationProps {
  children: React.ReactNode;
  modules?: ModuleNavItem[];
  labs?: LabJumpItem[];
  initialJumpTarget?: { h: number; v?: number } | null;
  onOpenCourseSystem?: (moduleId?: string) => void;
}

type RevealInstance = InstanceType<typeof Reveal>;

// Strictly tracks slide viewing participation only (NEVER implies verified mastery or instructor approval)
const VIEWED_MODULES_STORAGE_KEY = "cursor_course_viewed_slide_modules_v1";

function loadViewedModules(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(VIEWED_MODULES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function saveViewedModules(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VIEWED_MODULES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export default function Presentation({
  children,
  modules = [],
  labs = [],
  initialJumpTarget = null,
  onOpenCourseSystem,
}: PresentationProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const revealInstanceRef = useRef<RevealInstance | null>(null);
  const labsRef = useRef<LabJumpItem[]>(labs);
  const modulesRef = useRef<ModuleNavItem[]>(modules);
  const initialJumpRef = useRef<{ h: number; v?: number } | null>(initialJumpTarget);

  useEffect(() => {
    labsRef.current = labs;
  }, [labs]);

  useEffect(() => {
    modulesRef.current = modules;
  }, [modules]);

  useEffect(() => {
    initialJumpRef.current = initialJumpTarget;
    if (initialJumpTarget && revealInstanceRef.current) {
      revealInstanceRef.current.slide(initialJumpTarget.h, initialJumpTarget.v ?? 0);
    }
  }, [initialJumpTarget]);

  const [currentH, setCurrentH] = useState(0);
  const [totalH, setTotalH] = useState(0);
  const [navVisible, setNavVisible] = useState(true);
  const [labMenuOpen, setLabMenuOpen] = useState(false);
  const [kbSidebarOpen, setKbSidebarOpen] = useState(false);
  const [blueprintSidebarOpen, setBlueprintSidebarOpen] = useState(false);
  const [courseSidebarOpen, setCourseSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() =>
    loadViewedModules()
  );

  useEffect(() => {
    const container = deckRef.current;
    if (!container) return;

    let cancelled = false;
    let readyDone = false;

    container
      .querySelectorAll(
        ":scope > .controls, :scope > .progress, :scope > .backgrounds, :scope > .pause-overlay, :scope > .aria-status, :scope > .slide-number"
      )
      .forEach((el) => el.remove());

    const deck = new Reveal(container, {
      hash: true,
      center: true,
      transition: "slide",
      controls: true,
      progress: true,
      mouseWheel: true,
      slideNumber: "c/t",
      width: 1280,
      height: 720,
      margin: 0.04,
      minScale: 0.2,
      maxScale: 2.0,
    });

    const handleSlideChange = () => {
      if (cancelled) return;
      const indices = deck.getIndices();
      const nextH = indices.h ?? 0;
      const nextTotalH = deck.getHorizontalSlides().length;
      setCurrentH(nextH);
      setTotalH(nextTotalH);

      const currentModules = modulesRef.current;
      if (currentModules.length > 0) {
        const lastMod = currentModules[currentModules.length - 1];
        const lastModEndIndex =
          lastMod && typeof lastMod.slideCount === "number"
            ? lastMod.startIndex + lastMod.slideCount - 1
            : nextTotalH - 1;
        const isTrailingExtraSlide = nextH > lastModEndIndex;

        if (!isTrailingExtraSlide) {
          const modIdx = currentModules.reduce((acc, mod, idx) => {
            return nextH >= mod.startIndex ? idx : acc;
          }, 0);
          const activeMod = currentModules[modIdx];

          if (activeMod) {
            void recordModuleParticipationApi({
              moduleId: activeMod.id,
              eventType: "reveal_slide_viewed",
              refKey: `slide-${nextH}-${indices.v ?? 0}`,
            }).catch(() => {});
          }

          setCompletedModuleIds((prev) => {
            const next = new Set(prev);
            if (activeMod) {
              next.add(activeMod.id);
            }
            const nextArr = Array.from(next);
            if (nextArr.length === prev.length && nextArr.every((id, i) => id === prev[i])) {
              return prev;
            }
            saveViewedModules(nextArr);
            return nextArr;
          });
        }
      }
    };

    const handleJumpEvent = (event: Event) => {
      const custom = event as CustomEvent<{ h: number; v?: number }>;
      if (typeof custom.detail?.h === "number") {
        deck.slide(custom.detail.h, custom.detail.v ?? 0);
      }
    };

    const handleJumpLabEvent = (event: Event) => {
      const custom = event as CustomEvent<{ labId: string }>;
      const target = labsRef.current.find((item) => item.id === custom.detail?.labId);
      if (target && target.h >= 0) {
        deck.slide(target.h, target.v);
      }
    };

    const handleJumpModuleEvent = (event: Event) => {
      const custom = event as CustomEvent<{ moduleId: string; v?: number }>;
      const targetId = custom.detail?.moduleId?.toLowerCase();
      const target = modulesRef.current.find((item) => item.id.toLowerCase() === targetId);
      if (target) {
        deck.slide(target.startIndex, custom.detail?.v ?? 0);
      }
    };

    const handleOpenResourcesEvent = () => {
      setKbSidebarOpen(true);
      setLabMenuOpen(false);
    };

    const syncChannel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("ce-presenter-sync")
        : null;

    if (syncChannel) {
      syncChannel.onmessage = (ev: MessageEvent) => {
        const msg = ev.data as
          | { type?: string; moduleId?: string; slideOffset?: number; slideId?: string }
          | undefined;
        if (!msg || msg.type !== "JUMP_SLIDE_ID" || !readyDone) return;
        const targetId = msg.moduleId?.toLowerCase();
        const modTarget = targetId
          ? modulesRef.current.find((item) => item.id.toLowerCase() === targetId)
          : undefined;
        if (modTarget) {
          deck.slide(modTarget.startIndex, msg.slideOffset ?? 0);
        } else if (typeof msg.slideOffset === "number") {
          deck.slide(msg.slideOffset, 0);
        }
      };
    }

    const handleBroadcastSlideChange = () => {
      if (!syncChannel || !readyDone) return;
      try {
        const indices = (deck as unknown as { getIndices?: () => { h: number; v: number } }).getIndices?.();
        syncChannel.postMessage({ type: "SLIDE_CHANGED", indices });
      } catch {
        // Ignore broadcast errors
      }
    };

    window.addEventListener("reveal:jump", handleJumpEvent);
    window.addEventListener("reveal:jump-lab", handleJumpLabEvent);
    window.addEventListener("reveal:jump-module", handleJumpModuleEvent);
    window.addEventListener("course:open-resources", handleOpenResourcesEvent);
    window.addEventListener("course:open-team-kb", handleOpenResourcesEvent);

    const resizeObserver = new ResizeObserver(() => {
      if (!cancelled && readyDone) {
        try {
          deck.layout();
        } catch {
          // Ignore layout errors during teardown
        }
      }
    });
    resizeObserver.observe(container);

    deck
      .initialize()
      .then(() => {
        readyDone = true;
        if (cancelled) {
          try {
            deck.destroy();
          } catch {
            // Ignore cleanup errors on aborted StrictMode mount
          }
          return;
        }
        revealInstanceRef.current = deck;
        deck.sync();
        deck.layout();
        if (initialJumpRef.current && initialJumpRef.current.h >= 0) {
          deck.slide(initialJumpRef.current.h, initialJumpRef.current.v ?? 0);
        }
        handleSlideChange();
        deck.on("slidechanged", handleSlideChange);
        deck.on("slidechanged", handleBroadcastSlideChange);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Reveal.js initialization failed", err);
        }
      });

    return () => {
      cancelled = true;
      revealInstanceRef.current = null;
      resizeObserver.disconnect();
      window.removeEventListener("reveal:jump", handleJumpEvent);
      window.removeEventListener("reveal:jump-lab", handleJumpLabEvent);
      window.removeEventListener("reveal:jump-module", handleJumpModuleEvent);
      window.removeEventListener("course:open-resources", handleOpenResourcesEvent);
      window.removeEventListener("course:open-team-kb", handleOpenResourcesEvent);
      syncChannel?.close();
      if (readyDone) {
        try {
          deck.off("slidechanged", handleSlideChange);
          deck.off("slidechanged", handleBroadcastSlideChange);
          deck.destroy();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        revealInstanceRef.current?.layout();
      } catch {
        // Ignore layout errors
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [courseSidebarOpen, blueprintSidebarOpen, kbSidebarOpen]);

  // Real interaction-to-frame response timing + initial server readiness probe
  useEffect(() => {
    void probeServerHealth();

    const measureInteraction = (event: Event) => {
      const target = event.target as HTMLElement | null;
      const isInteractiveTarget = Boolean(
        target?.closest("button, a, input, select, textarea, [role='button']")
      );
      if (!isInteractiveTarget) return;

      const start = performance.now();
      const insideSandboxSlide = Boolean(target?.closest(".slides"));
      window.requestAnimationFrame(() => {
        const elapsed = performance.now() - start;
        recordInteractionLatency(elapsed, insideSandboxSlide);
      });
    };

    window.addEventListener("pointerdown", measureInteraction, { passive: true });
    window.addEventListener("keydown", measureInteraction, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", measureInteraction);
      window.removeEventListener("keydown", measureInteraction);
    };
  }, []);

  const lastMod = modules[modules.length - 1];
  const lastModEnd =
    lastMod && typeof lastMod.slideCount === "number"
      ? lastMod.startIndex + lastMod.slideCount - 1
      : Number.POSITIVE_INFINITY;
  const activeModuleIndex =
    currentH > lastModEnd
      ? -1
      : modules.reduce((acc, mod, idx) => {
          return currentH >= mod.startIndex ? idx : acc;
        }, 0);

  const handleJumpTo = (h: number, v = 0) => {
    const deck = revealInstanceRef.current;
    if (deck) {
      deck.slide(h, v);
    }
    setLabMenuOpen(false);
  };

  const handleSelectSidebarModule = (startIndex: number) => {
    handleJumpTo(startIndex);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setCourseSidebarOpen(false);
    }
  };

  const handleResetProgress = () => {
    setCompletedModuleIds([]);
    saveViewedModules([]);
    resetSandboxTelemetryScore();
    handleJumpTo(0, 0);
  };

  const handleToggleOverview = () => {
    const deck = revealInstanceRef.current;
    if (deck) {
      deck.toggleOverview();
    }
    setLabMenuOpen(false);
  };

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-[#020205]">
      {modules.length > 0 && (
        <CourseNavSidebar
          isOpen={courseSidebarOpen}
          onClose={() => setCourseSidebarOpen(false)}
          modules={modules}
          activeModuleIndex={activeModuleIndex}
          completedModuleIds={completedModuleIds}
          currentH={currentH}
          totalH={totalH}
          onSelectModule={handleSelectSidebarModule}
          onResetProgress={handleResetProgress}
        />
      )}

      {modules.length > 0 && !courseSidebarOpen && (
        <SidebarPerformanceMonitor
          completedModulesCount={
            modules.filter((m) => completedModuleIds.includes(m.id)).length
          }
          totalModulesCount={modules.length}
          sidebarOpen={false}
        />
      )}

      <div className="relative flex-1 min-w-0 h-screen overflow-hidden">
        {modules.length > 0 && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center max-w-[96%]">
            <div className="flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 px-2.5 py-1.5 shadow-lg max-w-full overflow-x-auto">
              {onOpenCourseSystem && (
                <button
                  type="button"
                  onClick={() => onOpenCourseSystem(modules[activeModuleIndex]?.id)}
                  className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-semibold text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                  title="返回课程课件系统（课程目录 / 单元学习 / 知识库 / 教师视图）"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>课程系统</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setCourseSidebarOpen((prev) => !prev)}
                aria-expanded={courseSidebarOpen}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                  courseSidebarOpen
                    ? "bg-sky-100 text-sky-800 font-semibold"
                    : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                }`}
                title="展开或收起左侧课程进度导航栏"
              >
                <PanelLeft className="w-3.5 h-3.5" />
                <span>目录</span>
              </button>

              {navVisible ? (
                <>
                  <div className="h-4 w-px bg-slate-200 mx-0.5 shrink-0" />
                  <div className="flex items-center gap-1">
                    {modules.map((mod, idx) => {
                      const isActive = idx === activeModuleIndex;
                      const isCompleted = completedModuleIds.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => handleJumpTo(mod.startIndex)}
                          title={mod.title}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                            isActive
                              ? "bg-sky-700 text-white font-semibold"
                              : isCompleted
                              ? "text-emerald-700 hover:text-slate-900 hover:bg-slate-100"
                              : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                          }`}
                        >
                          {isCompleted && !isActive && (
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                          )}
                          <span>{mod.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="h-4 w-px bg-slate-200 mx-1 shrink-0" />
                  {labs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setLabMenuOpen((prev) => !prev)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                        labMenuOpen
                          ? "bg-violet-700 text-white"
                          : "text-sky-700 hover:bg-sky-50"
                      }`}
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>沙盘 ({labs.length})</span>
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setBlueprintSidebarOpen((prev) => !prev);
                      setKbSidebarOpen(false);
                      setLabMenuOpen(false);
                    }}
                    aria-expanded={blueprintSidebarOpen}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                      blueprintSidebarOpen
                        ? "bg-emerald-700 text-white font-semibold"
                        : "text-emerald-700 hover:bg-emerald-50"
                    }`}
                    title="展开或收起当前模块的统一课程蓝图、课堂同步与先验预测侧栏"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>蓝图</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setKbSidebarOpen((prev) => !prev);
                      setBlueprintSidebarOpen(false);
                      setLabMenuOpen(false);
                    }}
                    aria-expanded={kbSidebarOpen}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                      kbSidebarOpen
                        ? "bg-sky-700 text-white font-semibold"
                        : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                    title={`展开或收起 ${AI_BOOKS_KNOWLEDGE_BASE.length} 册 AI 书籍知识库侧栏`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="tabular-nums">书库 ({AI_BOOKS_KNOWLEDGE_BASE.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleOverview}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title="快捷键 O 打开/关闭全览"
                  >
                    全览
                  </button>
                  <span className="px-2 text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {totalH > 0 ? `${currentH + 1}/${totalH}` : "加载中"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNavVisible(false);
                      setLabMenuOpen(false);
                    }}
                    className="px-2 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    收起
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setNavVisible(true)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                  >
                    顶部导航 · {totalH > 0 ? `${currentH + 1}/${totalH}` : ""}
                  </button>
                  <button
                    type="button"
                    onClick={() => setKbSidebarOpen((prev) => !prev)}
                    aria-expanded={kbSidebarOpen}
                    className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                      kbSidebarOpen
                        ? "bg-sky-700 text-white font-semibold"
                        : "text-sky-700 hover:bg-sky-50"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="tabular-nums">书库</span>
                  </button>
                </div>
              )}
            </div>

            {navVisible && labMenuOpen && labs.length > 0 && (
              <div className="mt-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 p-1.5 shadow-xl flex flex-wrap gap-1.5 max-w-full">
                {labs.map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => handleJumpTo(lab.h, lab.v)}
                    className="px-3 py-1.5 rounded-lg text-xs font-mono text-slate-700 hover:text-white hover:bg-sky-700 transition-colors cursor-pointer"
                  >
                    {lab.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="reveal cyber-grid h-full w-full" ref={deckRef}>
          <div className="slides">{children}</div>
        </div>
      </div>

      <RevealBlueprintSidebar
        isOpen={blueprintSidebarOpen}
        activeModuleId={activeModuleIndex >= 0 ? modules[activeModuleIndex]?.id : undefined}
        activeModuleLabel={activeModuleIndex >= 0 ? modules[activeModuleIndex]?.label : undefined}
        onClose={() => setBlueprintSidebarOpen(false)}
        onOpenCourseSystem={onOpenCourseSystem}
      />

      <KnowledgeBaseSidebar
        isOpen={kbSidebarOpen}
        onClose={() => setKbSidebarOpen(false)}
      />
    </div>
  );
}
