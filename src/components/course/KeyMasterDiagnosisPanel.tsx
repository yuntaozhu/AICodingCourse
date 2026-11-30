import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  analyzeDiagnosticAssessmentApi,
  createDiagnosticAssessmentApi,
  deleteDiagnosticAssessmentApi,
  fetchDiagnosticAssessmentsApi,
  reassessDiagnosticQuestionApi,
  toggleDiagnosticConsentApi,
  type DiagnosticAssessmentRecord,
  type DiagnosticErrorCategory,
} from "@/lib/apiClient";

interface KeyMasterDiagnosisPanelProps {
  onOpenModule: (moduleId: string, unitId?: string) => void;
}

interface DraftQuestionItem {
  questionNo: string;
  topicTag: string;
  promptText: string;
  studentAnswer: string;
  standardAnswer: string;
  errorCategory: DiagnosticErrorCategory;
}

const ERROR_CATEGORY_LABELS: Record<DiagnosticErrorCategory, string> = {
  concept_gap: "概念/原理缺口",
  calculation_slip: "推导与计算失误",
  reading_misstep: "审题漏条件/边界",
  unstructured_approach: "拆解步骤混乱",
  none: "已掌握",
};

const EMPTY_QUESTION: DraftQuestionItem = {
  questionNo: "Q1",
  topicTag: "",
  promptText: "",
  studentAnswer: "",
  standardAnswer: "",
  errorCategory: "concept_gap",
};

export default function KeyMasterDiagnosisPanel({ onOpenModule }: KeyMasterDiagnosisPanelProps) {
  const { session } = useAuth();
  const [assessments, setAssessments] = useState<DiagnosticAssessmentRecord[]>([]);
  const [summary, setSummary] = useState({
    totalAssessments: 0,
    totalQuestions: 0,
    passedOrReassessed: 0,
    pendingRemediation: 0,
  });
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);

  // New Diagnostic Assessment Form
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("数学");
  const [assessmentType, setAssessmentType] = useState<"exam" | "homework" | "practice">("exam");
  const [notes, setNotes] = useState("");
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestionItem[]>([
    { ...EMPTY_QUESTION },
  ]);
  const [creating, setCreating] = useState(false);

  // Per-assessment & per-question action states
  const [analyzingId, setAnalyzingId] = useState<number | null>(null);
  const [reassessInputs, setReassessInputs] = useState<Record<number, string>>({});
  const [reassessingQId, setReassessingQId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const loadAssessments = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await fetchDiagnosticAssessmentsApi();
      setAssessments(res.assessments);
      setSummary(res.summary);
    } catch (err) {
      setBanner({
        ok: false,
        text: err instanceof Error ? err.message : "加载学习诊断档案失败。",
      });
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void loadAssessments();
  }, [loadAssessments]);

  const applySamplePreset = (preset: "math" | "engineering") => {
    if (preset === "math") {
      setTitle("高二函数与导数周测复盘");
      setSubject("数学");
      setAssessmentType("exam");
      setNotes("重点排查单调区间定义域遗漏与边界极值判断");
      setDraftQuestions([
        {
          questionNo: "12(1)",
          topicTag: "导数单调性与定义域边界",
          promptText: "求 f(x) = x ln x - x 的单调递增区间",
          studentAnswer: "(-∞, 1)",
          standardAnswer: "(1, +∞)",
          errorCategory: "reading_misstep",
        },
        {
          questionNo: "15",
          topicTag: "恒成立参数范围推导",
          promptText: "讨论 x > 0 时 e^x - a x >= 1 恒成立的参数 a 上界（主观步骤题示例）",
          studentAnswer: "令导数为 0 解得 a <= 1，但未说明边界 x=0 验证",
          standardAnswer: "",
          errorCategory: "unstructured_approach",
        },
      ]);
      return;
    }

    setTitle("M5 边界测试与静态审计错题档案");
    setSubject("编程与AI工程");
    setAssessmentType("practice");
    setNotes("记录近期修复代码时踩坑的边界条件问题");
    setDraftQuestions([
      {
        questionNo: "Q1",
        topicTag: "检索前 ACL Pre-filter 边界",
        promptText: "以下哪种权限隔离位置可以确保越权召回率为 0？",
        studentAnswer: "先全文检索 Top-5 再用 Prompt 过滤",
        standardAnswer: "检索前执行 tenantId 与 role 强过滤",
        errorCategory: "concept_gap",
      },
    ]);
  };

  const handleAddQuestionRow = () => {
    if (draftQuestions.length >= 10) return;
    setDraftQuestions((prev) => [
      ...prev,
      {
        ...EMPTY_QUESTION,
        questionNo: `Q${prev.length + 1}`,
      },
    ]);
  };

  const handleUpdateQuestionRow = (
    idx: number,
    patch: Partial<DraftQuestionItem>
  ) => {
    setDraftQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setCreating(true);
    try {
      const res = await createDiagnosticAssessmentApi({
        title: title.trim(),
        subject,
        assessmentType,
        notes: notes.trim(),
        questions: draftQuestions,
      });
      setAssessments((prev) => [res.assessment, ...prev]);
      setTitle("");
      setNotes("");
      setDraftQuestions([{ ...EMPTY_QUESTION }]);
      setBanner({
        ok: true,
        text:
          res.assessment.scoringSource === "ai_suggestion_only"
            ? "已保存诊断档案（未填标准答案的题目已标记为「AI 诊断建议」，不充当官方分数）。"
            : "已保存诊断档案并完成标准答案确定性判核。",
      });
      await loadAssessments();
    } catch (err) {
      setBanner({
        ok: false,
        text: err instanceof Error ? err.message : "保存诊断档案失败。",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleAiAnalyze = async (assessmentId: number) => {
    setAnalyzingId(assessmentId);
    setBanner(null);
    try {
      const res = await analyzeDiagnosticAssessmentApi(assessmentId);
      setAssessments((prev) =>
        prev.map((a) => (a.id === assessmentId ? res.assessment : a))
      );
      setBanner({ ok: true, text: res.notice });
    } catch (err) {
      setBanner({
        ok: false,
        text: err instanceof Error ? err.message : "生成 AI 诊断建议失败。",
      });
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleReassess = async (questionId: number) => {
    const answer = (reassessInputs[questionId] || "").trim();
    if (!answer) return;
    setReassessingQId(questionId);
    setBanner(null);
    try {
      const res = await reassessDiagnosticQuestionApi(questionId, answer);
      setBanner({ ok: true, text: res.scoringNote });
      setReassessInputs((prev) => ({ ...prev, [questionId]: "" }));
      await loadAssessments();
    } catch (err) {
      setBanner({
        ok: false,
        text: err instanceof Error ? err.message : "提交复测作答失败。",
      });
    } finally {
      setReassessingQId(null);
    }
  };

  const handleToggleConsent = async (assessmentId: number, nextValue: boolean) => {
    setBanner(null);
    try {
      await toggleDiagnosticConsentApi(assessmentId, nextValue);
      setAssessments((prev) =>
        prev.map((a) =>
          a.id === assessmentId
            ? { ...a, consentSharedWithInstructor: nextValue }
            : a
        )
      );
      setBanner({
        ok: true,
        text: nextValue
          ? "已授权：您的带教老师现在可在教师驾驶舱查看此份诊断档案。"
          : "已撤回授权：此份诊断档案恢复为仅本人可见。",
      });
    } catch (err) {
      setBanner({
        ok: false,
        text: err instanceof Error ? err.message : "更新授权状态失败。",
      });
    }
  };

  const handleDeleteAssessment = async (assessmentId: number) => {
    setBanner(null);
    try {
      await deleteDiagnosticAssessmentApi(assessmentId);
      setConfirmDeleteId(null);
      setBanner({ ok: true, text: "已永久删除该考试诊断档案及全部关联错题记录。" });
      await loadAssessments();
    } catch (err) {
      setBanner({
        ok: false,
        text: err instanceof Error ? err.message : "删除诊断档案失败。",
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-xs">
      {/* Header & Strict Boundary Notice */}
      <div className="p-5 rounded-2xl border border-emerald-400/35 bg-[#09121a] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="font-mono text-[11px] text-emerald-300 flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>KEYMASTER · 个人学习诊断与考试档案（与课程认证测验完全隔离）</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              试卷与错题诊断工作台：确定性核对 · AI 诊断建议 · 复测闭环
            </h1>
            <p className="text-slate-300 leading-relaxed">
              对应 KeyMaster 案例（当前状态：<strong className="text-emerald-300">已实现学习档案 MVP</strong>）。填入标准答案时由服务端确定性判核对错；缺少标准答案的主观题仅输出「AI 诊断建议」，不替代学校正式成绩。您可随时撤回老师查看授权或永久删除档案。
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-4 border border-white/10 rounded-xl bg-black/30 px-4 py-3 tabular-nums">
            <div>
              <dt className="text-[11px] font-mono text-slate-400">档案数</dt>
              <dd className="text-lg font-bold text-white">{summary.totalAssessments}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-400">已过/复测通过</dt>
              <dd className="text-lg font-bold text-emerald-300">
                {summary.passedOrReassessed}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-400">待补救/复测</dt>
              <dd className="text-lg font-bold text-amber-300">
                {summary.pendingRemediation}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-xl border ${
            banner.ok
              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-400/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          {banner.text}
        </div>
      )}

      {!session ? (
        <div className="p-8 rounded-2xl border border-white/15 bg-[#0b0f19] text-center space-y-3">
          <Lock className="w-6 h-6 text-gemini-cyan mx-auto" />
          <h2 className="text-base font-bold text-white">
            请先登录您的学习账号以启用私有云端考试诊断档案
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto leading-relaxed">
            为保障个人答题隐私与删除权，考试诊断档案按登录账号严格隔离保存；默认不向其他用户或教师公开。
          </p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("app:open-login"))}
            className="px-4 py-2 rounded-lg bg-gemini-cyan text-slate-950 font-semibold cursor-pointer"
          >
            登录 / 注册账号
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: New Assessment Composer */}
          <form
            onSubmit={handleCreateAssessment}
            className="lg:col-span-5 p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-4 self-start"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">录入新试卷 / 错题诊断</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applySamplePreset("math")}
                  className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] text-gemini-cyan cursor-pointer whitespace-nowrap shrink-0"
                >
                  填入数学示例
                </button>
                <button
                  type="button"
                  onClick={() => applySamplePreset("engineering")}
                  className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] text-purple-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  填入工程示例
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block sm:col-span-2">
                <span className="text-slate-300 font-medium block">考试或练习标题 *</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：高二数学函数导数阶段测试"
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-medium block">学科 / 领域</span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                >
                  <option value="数学">数学</option>
                  <option value="物理">物理</option>
                  <option value="英语">英语</option>
                  <option value="编程与AI工程">编程与 AI 工程</option>
                  <option value="其他">其他</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-medium block">记录类型</span>
                <select
                  value={assessmentType}
                  onChange={(e) =>
                    setAssessmentType(e.target.value as "exam" | "homework" | "practice")
                  }
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                >
                  <option value="exam">阶段考试 / 测验</option>
                  <option value="homework">日常作业错题</option>
                  <option value="practice">专项复盘练习</option>
                </select>
              </label>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">题目与作答记录</span>
                <button
                  type="button"
                  onClick={handleAddQuestionRow}
                  className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>加一题</span>
                </button>
              </div>

              {draftQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-white/10 bg-black/30 space-y-2.5"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={q.questionNo}
                      onChange={(e) =>
                        handleUpdateQuestionRow(idx, { questionNo: e.target.value })
                      }
                      placeholder="题号"
                      className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white"
                    />
                    <input
                      type="text"
                      required
                      value={q.topicTag}
                      onChange={(e) =>
                        handleUpdateQuestionRow(idx, { topicTag: e.target.value })
                      }
                      placeholder="知识点标签（如：导数极值）"
                      className="col-span-2 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={q.promptText}
                    onChange={(e) =>
                      handleUpdateQuestionRow(idx, { promptText: e.target.value })
                    }
                    placeholder="题干摘要或卡点描述 *"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={q.studentAnswer}
                      onChange={(e) =>
                        handleUpdateQuestionRow(idx, { studentAnswer: e.target.value })
                      }
                      placeholder="我的作答"
                      className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white"
                    />
                    <input
                      type="text"
                      value={q.standardAnswer}
                      onChange={(e) =>
                        handleUpdateQuestionRow(idx, { standardAnswer: e.target.value })
                      }
                      placeholder="标准答案（留空则仅作 AI 诊断）"
                      className="px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white"
                    />
                  </div>
                  <select
                    value={q.errorCategory}
                    onChange={(e) =>
                      handleUpdateQuestionRow(idx, {
                        errorCategory: e.target.value as DiagnosticErrorCategory,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-slate-200"
                  >
                    <option value="concept_gap">错因：概念 / 原理缺口</option>
                    <option value="calculation_slip">错因：推导与计算失误</option>
                    <option value="reading_misstep">错因：审题漏条件 / 边界遗漏</option>
                    <option value="unstructured_approach">错因：拆解步骤混乱</option>
                  </select>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-xl bg-gemini-cyan text-slate-950 font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {creating ? "保存并判核中..." : "保存诊断档案并生成补救路径"}
            </button>
          </form>

          {/* Right: Saved Assessments, AI Suggestions, Reassessment Loop & Privacy Controls */}
          <div className="lg:col-span-7 space-y-4">
            {loading && assessments.length === 0 ? (
              <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] text-center text-slate-400">
                正在读取学习诊断档案...
              </div>
            ) : assessments.length === 0 ? (
              <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] text-center space-y-2">
                <div className="text-sm font-semibold text-white">
                  暂无学习诊断档案
                </div>
                <p className="text-slate-400">
                  可在左侧点击「填入数学示例」或「填入工程示例」，快速体验标准答案确定性判核、AI 诊断建议与二次复测闭环。
                </p>
              </div>
            ) : (
              assessments.map((ass) => (
                <article
                  key={ass.id}
                  className="p-5 rounded-2xl border border-white/12 bg-[#0b0f19] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                        <span className="text-gemini-cyan">{ass.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ass.scoringSource === "deterministic_key"
                            ? "标准答案确定性核对"
                            : ass.scoringSource === "mixed"
                            ? "部分标准答案核对 + AI 建议"
                            : "无标准答案（仅 AI 诊断建议）"}
                        </span>
                        {ass.totalScore !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-white font-semibold tabular-nums">
                              客观核对分：{ass.totalScore} / {ass.maxScore ?? 100}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white">{ass.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={analyzingId === ass.id}
                        onClick={() => void handleAiAnalyze(ass.id)}
                        className="px-3 py-1.5 rounded-lg border border-gemini-purple/50 bg-gemini-purple/15 hover:bg-gemini-purple/25 text-purple-200 font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        <span>
                          {analyzingId === ass.id ? "生成中..." : "生成 AI 诊断建议"}
                        </span>
                      </button>

                      {confirmDeleteId !== ass.id ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ass.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-rose-300 hover:border-rose-400/40 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>删除</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1 bg-rose-500/15 border border-rose-400/40 rounded-lg px-2 py-1">
                          <button
                            type="button"
                            onClick={() => void handleDeleteAssessment(ass.id)}
                            className="px-2 py-0.5 rounded bg-rose-500 text-white font-semibold cursor-pointer"
                          >
                            确认永久删除
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded bg-white/10 text-slate-200 cursor-pointer"
                          >
                            取消
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Student Privacy Consent Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-white/10 bg-black/25">
                    <div className="flex items-center gap-2 text-slate-300">
                      <ShieldCheck
                        className={`w-4 h-4 shrink-0 ${
                          ass.consentSharedWithInstructor
                            ? "text-emerald-300"
                            : "text-slate-400"
                        }`}
                      />
                      <span>
                        {ass.consentSharedWithInstructor
                          ? "已显式授权带教老师在驾驶舱查看此档案"
                          : "默认私有：未获您的勾选授权前，带教老师无法查看"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleToggleConsent(
                          ass.id,
                          !ass.consentSharedWithInstructor
                        )
                      }
                      className={`px-3 py-1 rounded-lg font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                        ass.consentSharedWithInstructor
                          ? "bg-emerald-500/20 border border-emerald-400/40 text-emerald-200"
                          : "bg-white/10 text-white hover:bg-white/15"
                      }`}
                    >
                      {ass.consentSharedWithInstructor ? "撤回老师授权" : "授权老师查看"}
                    </button>
                  </div>

                  {/* Question Breakdown + Reassessment Loop */}
                  <div className="space-y-3">
                    {ass.questions.map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl border border-white/10 bg-black/30 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="text-white font-semibold">
                            {q.questionNo} · {q.topicTag}
                          </span>
                          <span
                            className={
                              q.remediationStatus === "reassessed_passed" || q.isCorrect === true
                                ? "text-emerald-300"
                                : "text-amber-300"
                            }
                          >
                            {q.isCorrect === true
                              ? "初次核对通过"
                              : q.remediationStatus === "reassessed_passed"
                              ? "复测已通过"
                              : q.isCorrect === false
                              ? `初次未通过 · ${ERROR_CATEGORY_LABELS[q.errorCategory]}`
                              : "主观/无标准答案 · 待复核"}
                          </span>
                        </div>

                        <p className="text-slate-200 leading-relaxed">{q.promptText}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
                          <div>
                            本人作答：<span className="text-slate-200">{q.studentAnswer || "未作答"}</span>
                          </div>
                          <div>
                            标准答案：
                            <span className="text-slate-200">
                              {q.standardAnswer || "暂无（不作自动判分）"}
                            </span>
                          </div>
                        </div>

                        {q.aiSuggestionJson && (
                          <div className="p-3 rounded-lg border border-gemini-purple/30 bg-gemini-purple/10 space-y-1 text-[11px]">
                            <div className="font-mono text-purple-200 font-semibold flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                              <span>{q.aiSuggestionJson.label}</span>
                            </div>
                            <p className="text-slate-200">{q.aiSuggestionJson.rootCause}</p>
                            <p className="text-slate-300">{q.aiSuggestionJson.nextStep}</p>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-slate-400">
                              <span>{q.aiSuggestionJson.confidenceNote}</span>
                              {q.aiSuggestionJson.mappedModuleId && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenModule(q.aiSuggestionJson!.mappedModuleId!)
                                  }
                                  className="text-gemini-cyan hover:underline cursor-pointer inline-flex items-center gap-1 font-mono"
                                >
                                  <span>
                                    补修课程 {q.aiSuggestionJson.mappedModuleId.toUpperCase()}
                                  </span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {q.isCorrect !== true && q.remediationStatus !== "reassessed_passed" && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={reassessInputs[q.id] ?? ""}
                              onChange={(e) =>
                                setReassessInputs((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              placeholder="独立重做后在此提交复测作答..."
                              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white"
                            />
                            <button
                              type="button"
                              disabled={reassessingQId === q.id}
                              onClick={() => void handleReassess(q.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                            >
                              {reassessingQId === q.id ? "核验中..." : "提交复测验证"}
                            </button>
                          </div>
                        )}

                        {q.reassessedAnswer && (
                          <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              最近复测作答：{q.reassessedAnswer}
                              {q.reassessedCorrect === true
                                ? "（确定性复测通过）"
                                : q.reassessedCorrect === false
                                ? "（仍需核对）"
                                : "（已存档待复核）"}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
