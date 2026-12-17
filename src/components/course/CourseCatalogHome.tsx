import { useEffect, useState } from "react";
import { useAuth } from "@/context/authContextCore";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  Download,
  FileCode2,
  FolderGit2,
  GraduationCap,
  Layers,
  Play,
  Presentation as PresentationIcon,
} from "lucide-react";
import {
  MODULE_STAGE_LABELS,
  type ModuleProgressStage,
} from "@/data/projectTemplatesPublic";
import { MODULE_QUIZZES } from "@/data/moduleQuizzes";
import { getModuleTeachingPackage } from "@/data/moduleTeachingPackages";
import {
  getAllPublicTrackSyllabi,
  type ProductTrackId,
} from "@/lib/contracts/trackSyllabus";
import { AccessPolicy } from "@/lib/accessPolicy";
import {
  loadLearnerPathPreference,
  saveLearnerPathPreference,
} from "@/lib/learnerPathPreference";
import MultiModelCompareSandbox from "./MultiModelCompareSandbox";
import U09BombDisposalDyno from "./U09BombDisposalDyno";
import {
  COURSE_LABS,
  COURSE_TRACKS,
  LEARNER_PATHS,
  type LearnerPersonaId,
  type TrackId,
} from "@/data/courseCurriculum";
import { COURSE_SKILLS, getSkillById } from "@/data/courseSkills";
import {
  COURSE_MODULE_RECORDS,
  getDeliveryPlanMinutes,
  type CourseModuleRecord,
} from "@/data/courseUnitsModel";
import {
  formatModuleCodeFromId,
  getCourseOverallStats,
  getModuleCompletionStats,
  type CourseWorkspaceState,
  type WorkspaceQuizScoreSummary,
} from "@/data/courseWorkspaceStore";
import {
  fetchInstructorHandbookMarkdownApi,
  fetchStageProgressReportApi,
  fetchThreeStateProgressApi,
} from "@/lib/apiClient";
import type { ThreeStateModuleProgress } from "@/data/lessonBlueprints";
import { AI_COACH_COURSE_BRANCH } from "@/data/caseStudies";
import { DESIGN_PATTERN_CURRICULUM_GROUPS } from "@/data/designPatternPilots";
import { RUNTIME_WORKSHOP_KNOWLEDGE_BASE } from "@/data/runtimeKnowledgeBase";
import { TEAM_KNOWLEDGE_BASE, type KnowledgeBaseTrack } from "@/data/teamKnowledgeBase";

interface CourseCatalogHomeProps {
  workspaceState: CourseWorkspaceState;
  completedLabIds: string[];
  quizAnswersByModule: Record<string, Record<string, number>>;
  latestQuizByModule?: Record<string, WorkspaceQuizScoreSummary>;
  moduleStageById?: Record<string, ModuleProgressStage>;
  hasPaidAccess?: boolean;
  unlockedModuleIds?: string[] | null;
  isInstructorAuthorized?: boolean;
  onOpenBilling?: () => void;
  onOpenProjects?: () => void;
  onOpenCaseStudio?: (caseId?: string) => void;
  onLaunchProjectTemplate?: (templateSlug: string, moduleId: string) => void;
  onOpenModule: (moduleId: string, unitId?: string, planId?: string) => void;
  onApplyPlanPresetAll: (preset: "double" | "short" | "workshop" | "self") => void;
  onOpenKnowledgeBase: (moduleCode?: string, track?: KnowledgeBaseTrack) => void;
  onSwitchToReveal: (target: { moduleId?: string; labId?: string }) => void;
}

export default function CourseCatalogHome({
  workspaceState,
  completedLabIds,
  quizAnswersByModule,
  latestQuizByModule = {},
  moduleStageById = {},
  hasPaidAccess = false,
  unlockedModuleIds,
  isInstructorAuthorized = false,
  onOpenBilling,
  onOpenProjects,
  onOpenCaseStudio,
  onLaunchProjectTemplate,
  onOpenModule,
  onApplyPlanPresetAll,
  onOpenKnowledgeBase,
  onSwitchToReveal,
}: CourseCatalogHomeProps) {
  const { session } = useAuth();
  const accessPolicy = AccessPolicy.from({
    hasPaidAccess,
    unlockedModuleIds: unlockedModuleIds ?? session?.unlockedModuleIds,
    accessTier: session?.accessTier,
    isStaff: session?.accessTier === "staff",
  });
  const [selectedPathId, setSelectedPathId] = useState<LearnerPersonaId | "all">(() =>
    loadLearnerPathPreference()
  );
  const [selectedTrackId, setSelectedTrackId] = useState<TrackId | "all">("all");
  const [activeProductTrackId, setActiveProductTrackId] = useState<ProductTrackId>(
    "track_03_pro_enterprise"
  );
  const productTracks = getAllPublicTrackSyllabi();
  const activeProductTrack =
    productTracks.find((t) => t.trackId === activeProductTrackId) || productTracks[0];
  const [exportingHandbook, setExportingHandbook] = useState(false);
  const [handbookNotice, setHandbookNotice] = useState<string | null>(null);
  const [threeStateModules, setThreeStateModules] = useState<ThreeStateModuleProgress[]>([]);
  const [exportingStageReport, setExportingStageReport] = useState(false);
  const canShowInstructor = isInstructorAuthorized && workspaceState.viewMode === "instructor";

  useEffect(() => {
    saveLearnerPathPreference(selectedPathId);
  }, [selectedPathId]);

  useEffect(() => {
    if (!session) {
      setThreeStateModules([]);
      return;
    }
    let cancelled = false;
    void fetchThreeStateProgressApi()
      .then((res) => {
        if (!cancelled) setThreeStateModules(res.progress || []);
      })
      .catch(() => {
        if (!cancelled) setThreeStateModules([]);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleDownloadStageReport = async () => {
    if (!session) return;
    setExportingStageReport(true);
    try {
      const res = await fetchStageProgressReportApi();
      const blob = new Blob([res.markdown], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `coding-everything-stage-report-${new Date().toISOString().slice(0, 10)}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setHandbookNotice("已下载「三态学习实证阶段报告 (.md)」，区分参与度、实证掌握度与教师评定。");
    } catch (err) {
      setHandbookNotice(err instanceof Error ? err.message : "导出阶段实证报告失败。");
    } finally {
      setExportingStageReport(false);
    }
  };

  const overall = getCourseOverallStats(workspaceState);
  const overallPercent =
    overall.totalUnits > 0 ? Math.round((overall.completedUnits / overall.totalUnits) * 100) : 0;
  const participatedModuleCount = threeStateModules.filter(
    (m) => m.participation.hasParticipation
  ).length;
  const masteryModuleCount = threeStateModules.filter(
    (m) => m.masteryEvidence.hasVerifiedMastery
  ).length;
  const approvedModuleCount = threeStateModules.filter(
    (m) => m.instructorVerdict.latestDecision === "approved"
  ).length;

  const activePath =
    selectedPathId === "all"
      ? null
      : LEARNER_PATHS.find((p) => p.id === selectedPathId) ?? null;

  const pathSet = activePath ? new Set(activePath.recommendedModuleIds) : null;
  const pathOrderMap = new Map<string, number>();
  if (activePath) {
    activePath.recommendedModuleIds.forEach((modId, index) => {
      pathOrderMap.set(modId, index + 1);
    });
  }

  const pathOrderedModules: CourseModuleRecord[] = pathSet
    ? [
        ...COURSE_MODULE_RECORDS.filter((m) => pathSet.has(m.id)).sort(
          (a, b) => (pathOrderMap.get(a.id) ?? 99) - (pathOrderMap.get(b.id) ?? 99)
        ),
        ...COURSE_MODULE_RECORDS.filter((m) => !pathSet.has(m.id)),
      ]
    : COURSE_MODULE_RECORDS;

  const orderedModules: CourseModuleRecord[] =
    selectedTrackId === "all"
      ? pathOrderedModules
      : pathOrderedModules.filter((m) => m.trackId === selectedTrackId);

  const verifiedSkillCount = COURSE_SKILLS.filter((sk) =>
    Boolean(workspaceState.verifiedSkills?.[sk.id])
  ).length;

  const lastVisitedModule = workspaceState.lastVisited
    ? COURSE_MODULE_RECORDS.find((m) => m.id === workspaceState.lastVisited?.moduleId)
    : undefined;

  const resumeLabel = lastVisitedModule
    ? `继续学习：${lastVisitedModule.code} ${lastVisitedModule.title.replace(/^Module\s+[\w-]+:\s*/i, "")}`
    : "从 M1 完整样板开始学习";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-slate-900">
      {/* Hero + Resume Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-sky-700">
            <span>CODING EVERYTHING 项目学院 · 人机双向校准活体工作台 · v4.1</span>
            <span className="text-slate-500">
              当前视角：{workspaceState.viewMode === "instructor" ? "教师备课视图" : "学员学习视图"}
            </span>
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              业务问题 → 系统边界 → 人机双向校准 → 确定性验证 → 可复用数字资产
            </h1>
            <p className="text-[15px] text-slate-600 leading-[1.7] max-w-3xl">
              将抽象工程知识编译为「可塑的活体认知沙盒」：按 Track 1（控制面基本功）→ Track 2（长程软件 Harness）→ Track 3（Agent 蓝图、运行时 KB 与双轨 Capstone）组织 14 个课程模块，并与 Project Studio、对比式认知测验、只读助教 Tutor 与教师雾图审校联动。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                if (workspaceState.lastVisited) {
                  onOpenModule(
                    workspaceState.lastVisited.moduleId,
                    workspaceState.lastVisited.unitId,
                    workspaceState.lastVisited.planId
                  );
                } else {
                  onOpenModule("m1");
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold text-xs sm:text-sm hover:bg-sky-800 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Play className="w-4 h-4" />
              <span>{resumeLabel}</span>
            </button>

            {onOpenProjects && (
              <button
                type="button"
                onClick={onOpenProjects}
                className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 transition-colors text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <FolderGit2 className="w-4 h-4" />
                <span>进入 Project Studio (工作区 / Eval / Tutor)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenKnowledgeBase()}
              className="px-4 py-2.5 rounded-xl bg-violet-50 border border-violet-200 text-violet-800 hover:bg-violet-100 transition-colors text-xs sm:text-sm font-medium cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
            >
              <BookMarked className="w-4 h-4 text-violet-700" />
              <span className="tabular-nums">
                进入知识库中心 (工程 {TEAM_KNOWLEDGE_BASE.length + workspaceState.customKbEntries.length} · 运行时 {RUNTIME_WORKSHOP_KNOWLEDGE_BASE.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchToReveal({ moduleId: lastVisitedModule?.id || "m1" })}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors text-xs sm:text-sm font-medium cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
            >
              <PresentationIcon className="w-4 h-4 text-sky-700" />
              <span>课前预习 / 课后速查（PPT 辅材）</span>
            </button>
          </div>
        </div>

        {/* Local Progress Summary */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-sky-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-sky-700 font-semibold">学习进度与实证概览</span>
              <span className="text-lg font-bold font-mono text-slate-900 tabular-nums">
                {overallPercent}%
              </span>
            </div>
            <div
              className="h-2 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/70"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={overallPercent}
              aria-label="课程整体单元完成率"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-600 to-violet-600 transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>

            <dl className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">
                  {session ? "1. 参与模块（非掌握）" : "教学单元浏览"}
                </dt>
                <dd className="text-base font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                  {session
                    ? `${participatedModuleCount}/${threeStateModules.length || 14}`
                    : `${overall.completedUnits}/${overall.totalUnits}`}
                </dd>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">
                  {session ? "2. 实证掌握模块" : "交互沙盘验收"}
                </dt>
                <dd className="text-base font-bold font-mono text-emerald-700 tabular-nums mt-0.5">
                  {session
                    ? `${masteryModuleCount}/${threeStateModules.length || 14}`
                    : `${completedLabIds.length}/${COURSE_LABS.length}`}
                </dd>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">
                  {session ? "3. 教师通过模块" : "已保存产物/复盘"}
                </dt>
                <dd className="text-base font-bold font-mono text-sky-700 tabular-nums mt-0.5">
                  {session
                    ? `${approvedModuleCount}/${threeStateModules.length || 14}`
                    : `${overall.savedPracticeCount} 份`}
                </dd>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">沙盘验收 / 自建知识</dt>
                <dd className="text-base font-bold font-mono text-violet-700 tabular-nums mt-0.5">
                  {completedLabIds.length}/{COURSE_LABS.length} · {overall.customKbCount}条
                </dd>
              </div>
            </dl>
          </div>
          <div className="space-y-2">
            {session && (
              <button
                type="button"
                disabled={exportingStageReport}
                onClick={handleDownloadStageReport}
                className="w-full px-3 py-2 rounded-xl border border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{exportingStageReport ? "正在生成报告..." : "导出三态阶段实证报告 (.md)"}</span>
              </button>
            )}
            <div className="text-[11px] font-mono text-slate-500 leading-relaxed">
              {hasPaidAccess
                ? "已开通云端账号同步：参与记录、确定性实证与教师审校结论按三态独立保存。"
                : "未登录/免费体验状态下支持 M1 完整试学；登录并开通会员或小班权益后自动解锁 M2–M13-Eng 及云端同步。"}
            </div>
          </div>
        </div>
      </section>

      {/* Three-Track Product Path Switcher + Track-Specific Interactive Tools */}
      <section className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-mono font-semibold text-sky-700">
              THREE-TRACK WORKSPACE · 按受众裁剪的三条独立产品路径
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {activeProductTrack.publicDisplayName} · {activeProductTrack.tagline}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {productTracks.map((t) => (
              <button
                key={t.trackId}
                type="button"
                onClick={() => setActiveProductTrackId(t.trackId)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  activeProductTrackId === t.trackId
                    ? "bg-sky-700 text-white border-sky-700 shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {t.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {activeProductTrack.modules.map((mod) => (
            <div
              key={mod.displayCode}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-semibold text-sky-700">
                  {mod.displayCode}
                </div>
                <div className="text-xs font-bold text-slate-900 leading-snug">{mod.title}</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{mod.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenModule(mod.mappedModuleIds[0])}
                className="text-left text-[11px] font-semibold text-sky-700 hover:underline pt-1 cursor-pointer"
              >
                打开对应实操单元 →
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs">
          <div>
            <div className="font-mono text-[10px] font-semibold text-emerald-700">唯一过程产出</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {activeProductTrack.assessment.processArtifactTitle}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] font-semibold text-emerald-700">当堂硬门</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {activeProductTrack.assessment.inClassGateTitle}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] font-semibold text-emerald-700">延迟稳态硬门</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {activeProductTrack.assessment.delayedGateTitle}
            </div>
          </div>
        </div>

        {activeProductTrackId === "track_02_expert_creator" && <MultiModelCompareSandbox />}
        {activeProductTrackId === "track_03_pro_enterprise" && <U09BombDisposalDyno />}
      </section>

      {/* Skill Readiness Summary Bar */}
      <section className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-semibold text-slate-900">
            前置技能就绪度与能力核验门禁 ({verifiedSkillCount}/{COURSE_SKILLS.length} 已核验)
          </div>
          <span className="font-mono text-[11px] text-amber-700">
            完成 M3 不会自动授予后端鉴权或项目迭代技能，须提交可核验 Starter 证据、通过 2 题诊断或路径基线豁免
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
          {COURSE_SKILLS.map((sk) => {
            const verified = workspaceState.verifiedSkills?.[sk.id];
            const waivedByPath = activePath?.assumedBaselineSkillIds.includes(sk.id);
            const skillTargetModuleMap: Record<string, string> = {
              "skill-cli-basics": "m5",
              "skill-git-pr-ci": "m6",
              "skill-fullstack-boundary": "m9",
              "skill-backend-api-auth": "m3",
              "skill-ai-project-exp": "m3",
            };
            const targetMod = sk.remediationModuleId || skillTargetModuleMap[sk.id] || "m5";
            return (
              <button
                key={sk.id}
                type="button"
                onClick={() => onOpenModule(targetMod)}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
                  verified
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                    : waivedByPath
                    ? "bg-sky-50 border-sky-300 text-slate-900"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                  <span className="truncate font-semibold">{sk.shortLabel}</span>
                  <span
                    className={
                      verified
                        ? "text-emerald-700 shrink-0 font-semibold"
                        : waivedByPath
                        ? "text-sky-700 shrink-0 font-semibold"
                        : "text-amber-700 shrink-0 font-semibold"
                    }
                  >
                    {verified ? "已核验" : waivedByPath ? "路径豁免" : "待核验"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 line-clamp-1">
                  点击前往 {formatModuleCodeFromId(targetMod)} 核验 →
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Learner Paths Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Compass className="w-4 h-4 text-sky-700" />
            <span>按学习者背景与角色筛选推荐路径（已通过 DAG + 双层能力闭合验证）</span>
          </div>
          {activePath && (
            <button
              type="button"
              onClick={() => setSelectedPathId("all")}
              className="text-xs font-mono text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              显示全部 {COURSE_MODULE_RECORDS.length} 模块顺序
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setSelectedPathId("all")}
            className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
              selectedPathId === "all"
                ? "bg-sky-50 border-sky-400 text-slate-900 shadow-sm"
                : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">完整全栈路径 (M1–M13-Eng)</span>
              <span className="text-[10px] font-mono text-slate-600 tabular-nums">14 模块</span>
            </div>
            <div className="text-[11px] text-slate-600 leading-relaxed">
              浏览全部 {COURSE_MODULE_RECORDS.length} 个模块、{COURSE_LABS.length} 个沙盘与双轨 Capstone。
            </div>
          </button>

          {LEARNER_PATHS.map((lp) => {
            const isActive = selectedPathId === lp.id;
            return (
              <button
                key={lp.id}
                type="button"
                onClick={() => setSelectedPathId(lp.id)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                  isActive
                    ? "bg-sky-50 border-sky-400 text-slate-900 shadow-sm"
                    : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{lp.label}</span>
                  <span className="text-[10px] font-mono text-sky-700 tabular-nums font-semibold">
                    {lp.recommendedModuleIds.length} 模块
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                  {lp.goal}
                </div>
              </button>
            );
          })}
        </div>

        {activePath && (
          <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1.5">
              <div className="font-semibold text-slate-900">
                {activePath.label}推荐路线 · 建议时长 {activePath.estimatedTotalHours} · 目标终点：
                {activePath.capstoneTargetId === "m13-gov"
                  ? "M13-Gov（无代码产品与治理 Capstone）"
                  : "M13-Eng（生产级工程 Capstone）"}
              </div>
              <div className="text-slate-700">里程碑：{activePath.keyMilestone}</div>
              <div className="text-slate-600 font-mono text-[11px]">
                默认入场基线模块：
                {activePath.assumedBaselineIds.length > 0
                  ? activePath.assumedBaselineIds.map((id) => id.toUpperCase()).join(", ")
                  : "无（从零修习）"}{" "}
                · 默认技能基线：
                {activePath.assumedBaselineSkillIds.length > 0
                  ? activePath.assumedBaselineSkillIds
                      .map((sid) => getSkillById(sid)?.shortLabel || sid)
                      .join(" / ")
                  : "无（全量核验）"}
              </div>
              <div className="text-amber-800">安全红线：{activePath.focusBoundary}</div>
            </div>
            <button
              type="button"
              onClick={() => onSwitchToReveal({ labId: activePath.starterLabId })}
              className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              直达起点沙盘 →
            </button>
          </div>
        )}

        {/* Featured Course Branch Integration: Personal AI Coach */}
        <div className="p-4 sm:p-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1 max-w-3xl">
              <div className="font-mono text-[11px] text-emerald-700 font-semibold">
                COURSE BRANCH · 个人 AI 教练共创分支（Case 07 · 壁球生物力学实证范本）
              </div>
              <h3 className="text-base font-bold text-slate-900">
                通过 AI Coding 创建自己的 AI 教练：把《课程模块 M1–M13-Eng》串成个人训练引擎
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                无论你的场景是壁球/网球动作分析、健身配速还是语言/乐器陪练，核心难点都相同：必须先读领域论文定义有效指标，再用 Data Sanity Check 拦截 &lt;BLOB&gt;、ID 翻转与失真速度，最后让大模型仅基于核验表输出有出处的教练建议。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenCaseStudio && (
                <button
                  type="button"
                  onClick={() => onOpenCaseStudio("ai-squash-coach")}
                  className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white font-semibold text-xs hover:bg-emerald-800 cursor-pointer whitespace-nowrap shrink-0"
                >
                  查看 Case 07 排障实录与论文 →
                </button>
              )}
              {onLaunchProjectTemplate && (
                <button
                  type="button"
                  onClick={() =>
                    onLaunchProjectTemplate("ai-coach-biomechanics-lab", "m12")
                  }
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-medium text-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  启动 AI 教练 Starter Kit
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {AI_COACH_COURSE_BRANCH.slice(0, 4).map((step) => (
              <button
                key={step.moduleId}
                type="button"
                onClick={() => onOpenModule(step.moduleId)}
                className="p-3 rounded-xl border border-slate-200 bg-white hover:border-sky-400 text-left transition-colors cursor-pointer space-y-1 shadow-xs"
              >
                <div className="font-mono text-[11px] text-sky-700 font-semibold">
                  {step.moduleCode} · 点击进入
                </div>
                <div className="text-slate-900 font-semibold leading-snug">{step.branchFocus}</div>
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  {step.artifactOrGate}
                </div>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            {AI_COACH_COURSE_BRANCH.slice(4).map((step) => (
              <button
                key={step.moduleId}
                type="button"
                onClick={() => onOpenModule(step.moduleId)}
                className="p-3 rounded-xl border border-slate-200 bg-white hover:border-sky-400 text-left transition-colors cursor-pointer space-y-1 shadow-xs"
              >
                <div className="font-mono text-[11px] text-emerald-700 font-semibold">
                  {step.moduleCode} · 点击进入
                </div>
                <div className="text-slate-900 font-semibold leading-snug">{step.branchFocus}</div>
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  {step.artifactOrGate}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Track 3 Dual-Capstone Comparison Strip */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-amber-800 font-semibold">
              Track 3 分流 A · M13-Gov（无代码产品与治理 Capstone）
            </div>
            <p className="text-slate-700 leading-relaxed">
              面向产品经理与非技术学习者，基于 M11 双 PRD 与预制执行轨迹完成模拟治理评审，不强求先修 M12 工程实现。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModule("m13-gov")}
            className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            进入 M13-Gov
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-emerald-800 font-semibold">
              Track 3 分流 B · M13-Eng（生产级 Agent 与 KB 工程 Capstone）
            </div>
            <p className="text-slate-700 leading-relaxed">
              面向独立开发者、工程团队与高校学生，打通 M8 长程 Coding Harness + M12 ACL/Tombstone 运行时服务 + Dual Eval。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModule("m13-eng")}
            className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            进入 M13-Eng
          </button>
        </div>
      </section>

      {/* Core Curriculum Line: Design Patterns & Architecture Boundaries (All 6 Groups) */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white border border-sky-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="text-xs font-mono text-sky-700 font-semibold">
              新教学主线 · 项目驱动 + 模式判断 + 证据验收（PPT 退居课前预习与课后速查）
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              《AI 时代的软件设计模式与架构边界实战》全 6 组核心主线（M3–M13 全覆盖）
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
            18 张 7 步模式卡 · 6 套故障演练台 · 反过度抽象 Rubric · 10 份 90 分钟带教脚本
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {DESIGN_PATTERN_CURRICULUM_GROUPS.map((pilot) => (
            <div
              key={pilot.id}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="font-mono text-[11px] text-sky-700 font-semibold">
                  {pilot.moduleLabel} · {pilot.patterns.map((p) => p.name).join(" / ")}
                </div>
                <div className="font-semibold text-slate-900">{pilot.title}</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{pilot.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {pilot.moduleIds.map((mid) => (
                  <button
                    key={mid}
                    type="button"
                    onClick={() => onOpenModule(mid)}
                    className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-sky-700 hover:text-white border border-slate-200 text-slate-800 font-mono text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>进入 {formatModuleCodeFromId(mid)} 工作台</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Module Catalog Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Layers className="w-4 h-4 text-violet-700" />
            <span>
              课程模块目录（全 {COURSE_MODULE_RECORDS.length} 模块均配备教学闭环单元）
            </span>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Track 仅为学习视图分组，不改变模块级真实先修 DAG 依赖
          </span>
        </div>

        {/* Track Filter Tabs (Display View Only) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTrackId("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              selectedTrackId === "all"
                ? "bg-sky-700 text-white font-semibold"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            全部 14 模块
          </button>
          {COURSE_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedTrackId(track.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                selectedTrackId === track.id
                  ? "bg-violet-700 text-white font-semibold"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {track.title} ({track.moduleIds.length})
            </button>
          ))}
        </div>

        {/* Batch Delivery Rhythm Preset Bar */}
        <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono text-slate-600">
            全局授课/学习方案一键预设：
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "double", label: "双课时完整版" },
                { id: "short", label: "短讲精要" },
                { id: "workshop", label: "工作坊实战" },
                { id: "self", label: "自主学习" },
              ] as const
            ).map((preset) => {
              const allMatch = COURSE_MODULE_RECORDS.every((m) => {
                const chosen =
                  workspaceState.selectedPlanByModule[m.id] || m.deliveryPlans[0]?.id;
                return chosen?.endsWith(`-plan-${preset.id}`);
              });
              const totalMinutes = COURSE_MODULE_RECORDS.reduce((sum, m) => {
                const plan = m.deliveryPlans.find((p) => p.id.endsWith(`-plan-${preset.id}`));
                return sum + (plan ? getDeliveryPlanMinutes(m, plan) : 0);
              }, 0);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPlanPresetAll(preset.id)}
                  className={`px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    allMatch
                      ? "bg-sky-50 border-sky-400 text-sky-800 font-semibold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {preset.label} · 约 {totalMinutes}m
                </button>
              );
            })}
            {canShowInstructor && (
              <button
                type="button"
                disabled={exportingHandbook}
                onClick={async () => {
                  setExportingHandbook(true);
                  setHandbookNotice(null);
                  try {
                    const res = await fetchInstructorHandbookMarkdownApi(
                      workspaceState.selectedPlanByModule
                    );
                    try {
                      const blob = new Blob([res.markdown], { type: "text/markdown;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = res.filename || `AICodingCourse-全课教师备课手册-${new Date().toISOString().slice(0, 10)}.md`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    } catch {
                      await navigator.clipboard?.writeText(res.markdown);
                    }
                  } catch (err) {
                    setHandbookNotice(
                      err instanceof Error ? err.message : "导出全课备课手册失败，请确认讲师权限。"
                    );
                  } finally {
                    setExportingHandbook(false);
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-300 text-xs text-violet-800 font-medium cursor-pointer inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                title={`按当前各模块已选授课方案导出全课 ${COURSE_MODULE_RECORDS.length} 模块备课手册 (.md)`}
              >
                <Download className="w-3.5 h-3.5 text-violet-700" />
                <span>{exportingHandbook ? "导出中..." : "导出全课备课手册 (.md)"}</span>
              </button>
            )}
          </div>
        </div>
        {handbookNotice && (
          <div className="text-xs text-amber-700 font-mono">{handbookNotice}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orderedModules.map((mod) => {
            const isRecommended = !pathSet || pathSet.has(mod.id);
            const activePlanId =
              workspaceState.selectedPlanByModule[mod.id] || mod.deliveryPlans[0]?.id;
            const activePlan =
              mod.deliveryPlans.find((p) => p.id === activePlanId) || mod.deliveryPlans[0];
            const stats = getModuleCompletionStats(mod, workspaceState, activePlan?.id);
            const cleanTitle = mod.title.replace(/^Module\s+[\w-]+:\s*/i, "");
            const modLabsDone = mod.labIds.filter((lid) => completedLabIds.includes(lid)).length;
            const teachingPkg = getModuleTeachingPackage(mod.id);
            const modQuiz = MODULE_QUIZZES[mod.id];
            const modQuizAnswers =
              quizAnswersByModule[mod.id] ??
              (mod.order <= 10 ? quizAnswersByModule[String(mod.order)] : undefined) ??
              {};
            const latestGrade = latestQuizByModule[mod.id];
            const answeredQuizCount = modQuiz
              ? modQuiz.questions.filter((q) => typeof modQuizAnswers[q.id] === "number").length
              : 0;

            return (
              <article
                key={mod.id}
                className={`p-5 rounded-2xl border transition-colors flex flex-col justify-between gap-4 shadow-sm ${
                  mod.exemplarLevel === "complete-exemplar"
                    ? "bg-white border-sky-300 ring-1 ring-sky-100"
                    : isRecommended
                    ? "bg-white border-slate-200 hover:border-slate-300"
                    : "bg-slate-50 border-slate-200 opacity-80"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                    <span className="text-sky-700 font-semibold">
                      {pathOrderMap.has(mod.id) ? `第${pathOrderMap.get(mod.id)}站 · ` : ""}
                      {mod.code} ·{" "}
                      {mod.exemplarLevel === "complete-exemplar"
                        ? "专项精修样板"
                        : "全闭环教学包映射"}
                    </span>
                    <span className="text-slate-500">
                      {mod.units.length} 单元 ·{" "}
                      {activePlan ? `${getDeliveryPlanMinutes(mod, activePlan)} 分钟` : ""} ·{" "}
                      <span
                        className={
                          mod.status === "needs-review" ? "text-amber-700 font-semibold" : "text-emerald-700 font-semibold"
                        }
                      >
                        {mod.status === "needs-review" ? "随版本待复核" : "已核验"}
                      </span>
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                      {cleanTitle}
                    </h2>
                    <div className="text-xs text-slate-500 mt-1">
                      先修：{mod.prerequisites.join("；")}
                      {mod.prerequisiteSkillIds.length > 0 && (
                        <span className="text-amber-700 font-medium">
                          {" "}
                          · 能力门禁：
                          {mod.prerequisiteSkillIds
                            .map((sid) => getSkillById(sid)?.shortLabel || sid)
                            .join(" / ")}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Observable Learning Objectives */}
                  <ul className="space-y-1 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                    {mod.learningObjectives.slice(0, 2).map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Delivery Plan Preview */}
                  <div className="text-[11px] text-slate-500 font-mono">
                    可选授课方案：{mod.deliveryPlans.map((p) => p.shortLabel).join(" / ")}
                  </div>

                  {/* Instructor Prep Quick Strip */}
                  {canShowInstructor && teachingPkg && (
                    <div className="p-2.5 rounded-xl bg-violet-50 border border-violet-200 text-[11px] space-y-1">
                      <div className="font-mono text-violet-800 inline-flex items-center gap-1 font-semibold">
                        <GraduationCap className="w-3.5 h-3.5 text-violet-700" />
                        <span>教师备课速览 · 核心问题：{teachingPkg.coreQuestion}</span>
                      </div>
                      <div className="text-slate-700 leading-relaxed">
                        授课节奏：{teachingPkg.deliveryModes.map((dm) => dm.label).join(" · ")}（进入模块后可导出完整教师讲义）
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress + Actions */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-600 tabular-nums">
                    <span>
                      当前方案进度 ({activePlan?.shortLabel})：{stats.completedCount}/
                      {stats.totalCount} 单元
                      {moduleStageById[mod.id] && moduleStageById[mod.id] !== "not_started"
                        ? ` · ${MODULE_STAGE_LABELS[moduleStageById[mod.id]]}`
                        : ""}
                    </span>
                    <span className="text-slate-500">
                      {!accessPolicy.canAccessModule(mod.id) ? (
                        <span className="text-amber-700 font-medium">会员/班级权益解锁</span>
                      ) : mod.labIds.length > 0 ? (
                        `沙盘 ${modLabsDone}/${mod.labIds.length}`
                      ) : (
                        "无外挂沙盘（蓝图练习单）"
                      )}
                      {modQuiz && accessPolicy.canAccessModule(mod.id)
                        ? latestGrade
                          ? ` · 测验 ${latestGrade.correctCount}/${latestGrade.totalCount}`
                          : answeredQuizCount > 0
                          ? ` · 测验已答 ${answeredQuizCount}/${modQuiz.questions.length}`
                          : ""
                        : ""}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {accessPolicy.canAccessModule(mod.id) ? (
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id, undefined, activePlan?.id)}
                        className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <span>{mod.id === "m1" && !hasPaidAccess ? "免费试学本模块" : "进入学习单元"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => (onOpenBilling ? onOpenBilling() : onOpenModule(mod.id))}
                        className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-violet-50 border border-violet-300 text-violet-800 font-semibold text-xs hover:bg-violet-100 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <span>开通权益 / 兑换解锁</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onOpenKnowledgeBase(
                          mod.code,
                          mod.trackId === "agent-runtime" ? "runtime-domain" : "engineering"
                        )
                      }
                      className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <FileCode2 className="w-3.5 h-3.5 text-violet-700" />
                      <span>{mod.trackId === "agent-runtime" ? "运行时工作坊" : "工程知识库"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchToReveal({ moduleId: mod.id })}
                      className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      Reveal 幻灯片
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
