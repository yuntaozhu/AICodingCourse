import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  FolderGit2,
  Layers,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  CASE_STUDY_RECORDS,
  DESIGN_PATTERN_LINES,
  MATURITY_BADGE_MAP,
  PATTERN_REFLECTION_QUESTIONS,
} from "@/data/caseStudies";
import {
  fetchPortfolioConsentsApi,
  fetchProjectWorkspacesApi,
  upsertPortfolioConsentApi,
  type PortfolioConsentRecord,
  type ProjectWorkspaceRecord,
} from "@/lib/apiClient";
import { isSafeExternalHttpUrl } from "@/lib/safeMarkdownUrl";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";
import AiCoachSanityLab from "@/components/sandboxes/AiCoachSanityLab";

interface CaseStudioPanelProps {
  initialCaseId?: string;
  onOpenModule: (moduleId: string, unitId?: string) => void;
  onLaunchProjectTemplate: (templateSlug: string, moduleId: string) => void;
  onOpenDiagnosis: () => void;
  onOpenBilling?: () => void;
}

export default function CaseStudioPanel({
  initialCaseId,
  onOpenModule,
  onLaunchProjectTemplate,
  onOpenDiagnosis,
  onOpenBilling,
}: CaseStudioPanelProps) {
  const { session } = useAuth();
  const { accessPolicy, openModuleOrBilling: gateOpenModule } = useModuleAccessGate(onOpenBilling);
  const openModuleOrBilling = (moduleId: string) =>
    gateOpenModule(moduleId, (id) => onOpenModule(id));
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialCaseId && CASE_STUDY_RECORDS.some((c) => c.id === initialCaseId)
      ? initialCaseId
      : "keymaster"
  );
  const [activeEvidenceIdx, setActiveEvidenceIdx] = useState(0);

  // Portfolio Consent state
  const [workspaces, setWorkspaces] = useState<ProjectWorkspaceRecord[]>([]);
  const [consents, setConsents] = useState<PortfolioConsentRecord[]>([]);
  const [wsId, setWsId] = useState<number>(0);
  const [publicTitle, setPublicTitle] = useState("");
  const [publicSummary, setPublicSummary] = useState("");
  const [visibilityScope, setVisibilityScope] = useState<
    "private" | "cohort_only" | "public_sanitized"
  >("private");
  const [hideSourceCode, setHideSourceCode] = useState(true);
  const [creditName, setCreditName] = useState("匿名学员（脱敏）");
  const [savingConsent, setSavingConsent] = useState(false);
  const [consentMsg, setConsentMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (initialCaseId && CASE_STUDY_RECORDS.some((c) => c.id === initialCaseId)) {
      setSelectedCaseId(initialCaseId);
      setActiveEvidenceIdx(0);
    }
  }, [initialCaseId]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    void Promise.all([fetchProjectWorkspacesApi(), fetchPortfolioConsentsApi()])
      .then(([wsRes, consentRes]) => {
        if (!active) return;
        setWorkspaces(wsRes.workspaces);
        setConsents(consentRes.consents);
        if (wsRes.workspaces.length > 0 && wsId === 0) {
          const first = wsRes.workspaces[0];
          setWsId(first.id);
          setPublicTitle(first.title);
        }
      })
      .catch(() => {
        // Non-blocking when user has not created project workspaces yet
      });
    return () => {
      active = false;
    };
  }, [session, wsId]);

  const activeCase =
    CASE_STUDY_RECORDS.find((c) => c.id === selectedCaseId) || CASE_STUDY_RECORDS[0];
  const maturity = MATURITY_BADGE_MAP[activeCase.maturityStatus];

  const relatedPatterns = DESIGN_PATTERN_LINES.filter((p) =>
    p.relatedCaseIds.includes(activeCase.id)
  );

  const handleSaveConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsId) {
      setConsentMsg({
        ok: false,
        text: "请先在 Project Studio 创建一个项目工作区后再配置作品集授权。",
      });
      return;
    }
    setSavingConsent(true);
    setConsentMsg(null);
    try {
      const res = await upsertPortfolioConsentApi({
        workspaceId: wsId,
        caseKey: activeCase.id,
        publicTitle: publicTitle.trim() || activeCase.title,
        publicSummary: publicSummary.trim(),
        visibilityScope,
        hideSourceCode,
        creditName: creditName.trim() || "匿名学员（脱敏）",
      });
      setConsents((prev) => {
        const filtered = prev.filter((c) => c.workspaceId !== res.consent.workspaceId);
        return [res.consent, ...filtered];
      });
      setConsentMsg({
        ok: true,
        text:
          visibilityScope === "public_sanitized"
            ? "已提交脱敏公开授权申请（需讲师/管理员审核确认后才会在官网案例库展示）。"
            : "已保存作品集可见范围与源码隐藏边界设置。",
      });
    } catch (err) {
      setConsentMsg({
        ok: false,
        text: err instanceof Error ? err.message : "保存授权设置失败。",
      });
    } finally {
      setSavingConsent(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-xs">
      {/* Studio Header & Case Switcher */}
      <div className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="font-mono text-[11px] text-gemini-cyan">
              CASE STUDIO · 案例任务书、架构模式与工程证据工作台
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              以真实案例牵引学习路径、Project Studio 交付与教师审校
            </h1>
            <p className="text-slate-300 leading-relaxed">
              选择任意案例查看项目任务书、AI 工程设计模式权衡，并一键启动匹配的 Starter Kit 工作区或 KeyMaster 学习诊断档案。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDiagnosis}
            className="px-3.5 py-2 rounded-lg bg-emerald-400/15 border border-emerald-400/40 text-emerald-200 font-semibold hover:bg-emerald-400/25 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>打开 KeyMaster 学习诊断档案</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
          {CASE_STUDY_RECORDS.map((cs) => (
            <button
              key={cs.id}
              type="button"
              onClick={() => {
                setSelectedCaseId(cs.id);
                setActiveEvidenceIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                selectedCaseId === cs.id
                  ? "bg-gemini-cyan text-slate-950 font-semibold"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {cs.code} · {cs.title.split(" · ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Case Brief + Pattern Trade-off Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl border border-white/12 bg-[#0a0e18] space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
              <span className="text-gemini-cyan font-semibold">{activeCase.code}</span>
              <span aria-hidden="true">·</span>
              <span>{activeCase.domainLabel}</span>
              <span aria-hidden="true">·</span>
              <span className={maturity.textClass}>{activeCase.maturityLabel}</span>
            </div>
            <h2 className="text-xl font-bold text-white">{activeCase.title}</h2>
            <p className="text-slate-300 leading-relaxed">{activeCase.subtitle}</p>
          </div>

          <div className="p-4 rounded-xl border border-amber-400/25 bg-amber-500/5 space-y-1.5 text-[11px] leading-relaxed">
            <div className="font-mono text-amber-300 font-semibold">
              {maturity.shortTag} · 真实性 / 模拟边界说明
            </div>
            <p className="text-slate-200">{activeCase.simulationVsRealNote}</p>
            <p className="text-slate-400">授权与数据范围：{activeCase.consentBoundary}</p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
            <div>
              <dt className="font-mono text-slate-400">问题背景</dt>
              <dd className="text-slate-200 mt-1 leading-relaxed">{activeCase.template.problem}</dd>
            </div>
            <div>
              <dt className="font-mono text-slate-400">学员负责与贡献</dt>
              <dd className="text-slate-200 mt-1 leading-relaxed">
                {activeCase.template.learnerRoleAndContribution}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-emerald-300">核心交付物</dt>
              <dd className="text-slate-200 mt-1 leading-relaxed">
                {activeCase.template.deliverables}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-gemini-cyan">验证方式</dt>
              <dd className="text-slate-200 mt-1 leading-relaxed">
                {activeCase.template.verificationMethod}
              </dd>
            </div>
          </dl>

          {/* Practical Workflow Steps */}
          <div className="space-y-2 pt-3 border-t border-white/10">
            <div className="font-mono text-[11px] text-slate-400">本案例任务推进清单</div>
            <ol className="space-y-1.5">
              {activeCase.workflowSteps.map((step, idx) => (
                <li key={step} className="flex items-start gap-2 text-slate-200">
                  <span className="font-mono text-gemini-cyan tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-white/10">
            {activeCase.starterTemplateSlug && (
              <button
                type="button"
                onClick={() =>
                  onLaunchProjectTemplate(
                    activeCase.starterTemplateSlug!,
                    activeCase.moduleIds[0] || "m11"
                  )
                }
                className="px-4 py-2 rounded-lg bg-gemini-cyan text-slate-950 font-semibold hover:opacity-90 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>在 Project Studio 启动此模板</span>
              </button>
            )}

            {activeCase.id === "keymaster" && (
              <button
                type="button"
                onClick={onOpenDiagnosis}
                className="px-4 py-2 rounded-lg bg-emerald-400 text-slate-950 font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
              >
                打开学习诊断 / 考试档案
              </button>
            )}

            <button
              type="button"
              onClick={() => openModuleOrBilling(activeCase.moduleIds[0] || "m1")}
              className="px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              {accessPolicy.canAccessModule(activeCase.moduleIds[0] || "m1") ? (
                <Layers className="w-3.5 h-3.5 text-gemini-purple" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>
                {accessPolicy.canAccessModule(activeCase.moduleIds[0] || "m1")
                  ? `从 ${activeCase.moduleIds[0]?.toUpperCase()} 开始学习`
                  : `开通权益后学习 ${activeCase.moduleIds[0]?.toUpperCase() || "模块"}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {activeCase.publicUrl && isSafeExternalHttpUrl(activeCase.publicUrl) && (
              <a
                href={activeCase.publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 text-slate-300 hover:text-gemini-cyan inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>{activeCase.publicUrlLabel || "查看公开原型"}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Domain Paper Baseline Card (e.g. Buote 2016 Squash T-Dominance PDF) */}
          {activeCase.paperReference && (
            <div className="p-4 rounded-xl border border-gemini-cyan/30 bg-[#07111e] space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[11px] text-gemini-cyan inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>领域科学论文基线（先于编码定义 KPI）</span>
                </div>
                {isSafeExternalHttpUrl(activeCase.paperReference.url) ? (
                  <a
                    href={activeCase.paperReference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-white hover:text-gemini-cyan inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <span>打开论文 PDF 原文</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null}
              </div>
              <div className="font-semibold text-white">{activeCase.paperReference.title}</div>
              <div className="text-[11px] font-mono text-slate-400">
                {activeCase.paperReference.authors}
              </div>
              <p className="text-slate-200 leading-relaxed">{activeCase.paperReference.keyFinding}</p>
            </div>
          )}

          {/* Authentic Debugging Evidence Gallery */}
          {activeCase.evidenceSnapshots && activeCase.evidenceSnapshots.length > 0 && (() => {
            const snapshots = activeCase.evidenceSnapshots!;
            const activeShot = snapshots[activeEvidenceIdx] || snapshots[0];
            return (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-[11px] text-emerald-300 font-semibold">
                    AI CODING 排障演化实录（{snapshots.length} 个关键实证节点）
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    第 {activeShot.step} 步 / 共 0{snapshots.length} 步
                  </span>
                </div>

                {/* Step Selector Strip */}
                <div className="flex flex-wrap gap-1.5">
                  {snapshots.map((snap, idx) => (
                    <button
                      key={snap.step}
                      type="button"
                      onClick={() => setActiveEvidenceIdx(idx)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        idx === activeEvidenceIdx
                          ? "bg-emerald-400 text-slate-950 font-semibold"
                          : "bg-white/[0.04] border border-white/10 text-slate-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      {snap.step} · {snap.stageLabel}
                    </button>
                  ))}
                </div>

                {/* Active Evidence Detail */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-3.5 rounded-xl border border-white/12 bg-black/40">
                  <div className="sm:col-span-6 rounded-lg overflow-hidden border border-white/10 bg-[#050811] flex items-center justify-center min-h-[180px]">
                    <img
                      src={activeShot.imageUrl}
                      alt={`${activeShot.step} ${activeShot.title}`}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-64 object-contain"
                    />
                  </div>
                  <div className="sm:col-span-6 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="font-mono text-[11px] text-gemini-cyan">
                        {activeShot.stageLabel}
                      </div>
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {activeShot.title}
                      </h4>
                      <p className="text-slate-200 leading-relaxed">{activeShot.observation}</p>
                    </div>
                    <div className="p-2.5 rounded-lg border border-emerald-400/25 bg-emerald-500/5 text-[11px] text-emerald-200 leading-relaxed">
                      <span className="font-mono font-semibold text-emerald-300 block mb-0.5">
                        工程排障要点：
                      </span>
                      {activeShot.fixOrTakeaway}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Course Branch Integration Roadmap */}
          {activeCase.courseBranchSteps && activeCase.courseBranchSteps.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[11px] text-gemini-purple font-semibold inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>通过 AI CODING 创建个人 AI 教练 · 课程模块结合路线</span>
                </div>
                <span className="text-[11px] text-slate-400">点击模块直达学习工作台</span>
              </div>

              <div className="space-y-2">
                {activeCase.courseBranchSteps.map((step) => (
                  <div
                    key={step.moduleId}
                    className="p-3 rounded-xl border border-white/10 bg-[#070b14] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-gemini-cyan">
                          {step.moduleCode}
                        </span>
                        <span className="text-white font-semibold">{step.branchFocus}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        门禁 / 交付物：{step.artifactOrGate}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openModuleOrBilling(step.moduleId)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-gemini-cyan hover:text-slate-950 border border-white/15 text-[11px] font-mono text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center inline-flex items-center gap-1"
                    >
                      {!accessPolicy.canAccessModule(step.moduleId) && (
                        <Lock className="w-3 h-3 text-amber-300" />
                      )}
                      {accessPolicy.canAccessModule(step.moduleId)
                        ? `进入 ${step.moduleCode} →`
                        : `解锁 ${step.moduleCode}`}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Design Pattern Trade-offs & Reflection */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-5 rounded-2xl border border-white/12 bg-[#0b101d] space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-gemini-purple">
                PATTERN DECISIONS &amp; ANTI-OVERENGINEERING
              </div>
              <h3 className="text-base font-bold text-white">
                本案例涉及的设计模式与四问权衡
              </h3>
            </div>

            {relatedPatterns.length === 0 ? (
              <p className="text-slate-400">当前案例优先使用确定性线性脚本，无需额外抽象层。</p>
            ) : (
              <div className="space-y-3">
                {relatedPatterns.map((pat) => (
                  <div
                    key={pat.id}
                    className="p-3.5 rounded-xl border border-white/10 bg-black/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">{pat.name}</span>
                      <span className="font-mono text-[11px] text-purple-200">
                        {pat.englishName}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      <span className="text-slate-400">变化点：</span>
                      {pat.caseChangePoint}
                    </p>
                    <p className="text-slate-400 leading-relaxed">
                      <span className="text-rose-300">无模式风险：</span>
                      {pat.withoutPatternRisk}
                    </p>
                    <p className="text-slate-400 leading-relaxed">
                      <span className="text-emerald-300">更简单替代：</span>
                      {pat.simplerAlternative}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <div className="font-mono text-[11px] text-slate-400">
                提交 SPEC / 评审前必须回答的 4 个问题
              </div>
              <ul className="space-y-1 text-slate-300">
                {PATTERN_REFLECTION_QUESTIONS.map((q) => (
                  <li key={q}>• {q}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Portfolio & Case Consent Manager */}
          <div className="p-5 rounded-2xl border border-white/12 bg-[#0b101d] space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>作品集与案例公开授权设置（CONSENT）</span>
              </div>
              <h3 className="text-base font-bold text-white">控制项目成果公开范围与源码隐藏</h3>
              <p className="text-slate-400 leading-relaxed">
                默认保持私有；仅在您显式提交脱敏摘要并经导师核验通过后，才会在官网案例库展示（可隐藏源码与仓库地址）。
              </p>
            </div>

            {!session ? (
              <div className="p-3.5 rounded-xl border border-white/10 bg-black/30 flex items-center justify-between gap-3">
                <span className="text-slate-300 inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-gemini-cyan" />
                  登录后可为自己的 Project Studio 工作区配置作品集公开授权。
                </span>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("app:open-login"))}
                  className="px-3 py-1.5 rounded-lg bg-gemini-cyan text-slate-950 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  去登录
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveConsent} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium block">选择关联项目工作区</span>
                    <select
                      value={wsId}
                      onChange={(e) => {
                        const nextId = Number(e.target.value);
                        setWsId(nextId);
                        const match = workspaces.find((w) => w.id === nextId);
                        if (match && !publicTitle) setPublicTitle(match.title);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    >
                      {workspaces.length === 0 ? (
                        <option value={0}>暂无工作区（请先在 Project Studio 创建）</option>
                      ) : (
                        workspaces.map((ws) => (
                          <option key={ws.id} value={ws.id}>
                            #{ws.id} · {ws.title}
                          </option>
                        ))
                      )}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium block">可见范围</span>
                    <select
                      value={visibilityScope}
                      onChange={(e) =>
                        setVisibilityScope(
                          e.target.value as "private" | "cohort_only" | "public_sanitized"
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    >
                      <option value="private">仅本人可见（Private）</option>
                      <option value="cohort_only">仅同班交流展示（Cohort）</option>
                      <option value="public_sanitized">申请脱敏公开作品集（需审核）</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium block">展示标题（脱敏）</span>
                    <input
                      type="text"
                      value={publicTitle}
                      onChange={(e) => setPublicTitle(e.target.value)}
                      placeholder="如：某团队会议纪要权限隔离原型"
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-slate-300 font-medium block">署名方式</span>
                    <input
                      type="text"
                      value={creditName}
                      onChange={(e) => setCreditName(e.target.value)}
                      placeholder="匿名学员（脱敏）"
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                </div>

                <label className="space-y-1 block">
                  <span className="text-slate-300 font-medium block">
                    脱敏成果摘要（含验证方式与当前限制）
                  </span>
                  <textarea
                    rows={3}
                    value={publicSummary}
                    onChange={(e) => setPublicSummary(e.target.value)}
                    placeholder="请勿填写真实密钥、客户名称或未授权商业数据；说明做了什么、如何验证以及适用边界。"
                    className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                  />
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hideSourceCode}
                    onChange={(e) => setHideSourceCode(e.target.checked)}
                    className="accent-gemini-cyan"
                  />
                  <span>公开展示时强制隐藏私有源代码与 Git 仓库链接</span>
                </label>

                {consentMsg && (
                  <div
                    className={`p-2.5 rounded-lg border ${
                      consentMsg.ok
                        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                        : "border-rose-400/40 bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    {consentMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingConsent || workspaces.length === 0}
                  className="px-4 py-2 rounded-lg bg-white text-slate-950 font-semibold hover:bg-slate-200 disabled:opacity-50 cursor-pointer"
                >
                  {savingConsent ? "保存中..." : "保存作品集授权配置"}
                </button>

                {consents.length > 0 && (
                  <div className="pt-2 border-t border-white/10 space-y-1.5">
                    <div className="font-mono text-[11px] text-slate-400">已保存的授权记录</div>
                    {consents.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-2 text-[11px] text-slate-300"
                      >
                        <span className="truncate">{c.publicTitle}</span>
                        <span className="font-mono text-emerald-300 shrink-0 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {c.visibilityScope}
                          {c.visibilityScope === "public_sanitized" && !c.approvedByStaffUserId
                            ? "（待审核）"
                            : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>

      {activeCase.id === "ai-squash-coach" && <AiCoachSanityLab />}
    </div>
  );
}
