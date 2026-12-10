import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  FolderGit2,
  Layers,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import heroImg from "@/assets/images/hero_blueprint_plane_1796288961934.jpg";
import CollabProcessShowcase from "@/components/website/CollabProcessShowcase";
import { useAuth } from "@/context/authContextCore";
import { AUTHOR_PROFILE_CONFIG, getPublishedBlogPosts } from "@/data/blogPosts";
import { CASE_STUDY_RECORDS, MATURITY_BADGE_MAP } from "@/data/caseStudies";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { M13_GOV_SIMULATION_DISCLAIMER } from "@/data/courseWorkspaceStore";
import { MODULE_QUIZZES } from "@/data/moduleQuizzes";
import {
  EIGHT_CONTROL_LEVERS,
  getAllPublicTrackSyllabi,
} from "@/lib/contracts/trackSyllabus";
import {
  fetchCatalog,
  previewM1QuizApi,
  submitInquiry,
  type CatalogResponse,
  type PreviewM1QuizResponse,
} from "@/lib/apiClient";
import ProjectIntakeWidget from "./ProjectIntakeWidget";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface OfficialHomePageProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onOpenBlogPost?: (slug: string) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterPersonalVault?: () => void;
  onEnterProjects?: () => void;
  onEnterCaseStudio?: (caseId?: string) => void;
  onEnterDiagnosis?: () => void;
  onEnterSlides: (moduleId?: string) => void;
  onOpenBilling: () => void;
  onOpenCohortPanel: () => void;
  onOpenInstructorCockpit: () => void;
  onOpenAdminConsole: () => void;
}

const CORE_HOME_FAQS = [
  {
    q: "非技术背景或零基础也能用 Coding Everything 驾驭 AI 吗？",
    a: "可以。学 Coding 不是为了转行当程序员，而是把业务红线、只读定稿区、出处硬锁和人工审批断点固化成 AI 越不过去的护栏。非技术背景可直接选择「非技术专家与创作者线」，全程零代码上手。",
  },
  {
    q: "提交想做的项目后，系统分析和老师确认有什么区别？",
    a: "未登录时只在浏览器本地预览，不写入数据库。登录后生成的 AI 草案也只对你本人可见，不算正式路线，也不会提前解锁付费模块。只有你在工作台确认送审，并由老师核定路径、补好注意要点和起始规格后，方案才会进入你的实操区。",
  },
  {
    q: "老师会覆盖我原来的工作区代码或个人笔记吗？一期支持哪些指导？",
    a: "不会覆盖。老师推送的知识包只在第一次立项时写入初始规格。后续如果老师更新版本（例如 v2），工作区只会提示差异，由你决定是否对照参考。目前一期先开放单轮异步文字点评，每个项目同时最多保留 2 个待处理请求，不承诺固定回复时长。关键阶段审校和 1 对 1 连线会按老师时间分期开放。",
  },
  {
    q: "付费会员到期后，我的知识库和项目草案还能带走吗？",
    a: "可以。订阅到期后，只是不再更新未付费的课程模块。只要账号还在，你在「我的知识库」里存下的笔记、原文快照和 Markdown/JSON 导出都可以继续打开，也能随时全部带走。",
  },
];

function formatCents(cents: number): string {
  return `¥${(cents / 100).toLocaleString("zh-CN", {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  })}`;
}

export default function OfficialHomePage({
  onNavigatePage,
  onOpenBlogPost,
  onEnterWorkspace,
  onEnterPersonalVault,
  onEnterProjects,
  onEnterCaseStudio,
  onEnterSlides,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: OfficialHomePageProps) {
  const { session } = useAuth();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [demoTab, setDemoTab] = useState<"sandbox" | "quiz">("sandbox");
  const [activeControlIdx, setActiveControlIdx] = useState(1);

  const [previewAnswers, setPreviewAnswers] = useState<Record<string, number>>({});
  const [previewGrades, setPreviewGrades] = useState<
    Record<string, PreviewM1QuizResponse["questionResults"][number]>
  >({});
  const [previewQuizError, setPreviewQuizError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // B2B / Cohort Lead Inquiry form state (strictly separated from personal project intake)
  const [inqName, setInqName] = useState("");
  const [inqContact, setInqContact] = useState("");
  const [inqOrg, setInqOrg] = useState("");
  const [inqType, setInqType] = useState<"cohort" | "enterprise" | "school">("enterprise");
  const [inqMessage, setInqMessage] = useState("");
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqStatus, setInqStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetchCatalog()
      .then((res) => {
        if (active) setCatalog(res);
      })
      .catch(() => {
        // Offline static fallback
      });
    return () => {
      active = false;
    };
  }, [session?.hasPaidAccess]);

  const metrics = getPublicCourseMetrics();
  const m1SampleQuestions = MODULE_QUIZZES.m1.questions.slice(0, 2);
  const selfPacedProduct = catalog?.products.find((p) => p.productType === "self_paced");
  const cohortProduct = catalog?.products.find((p) => p.productType === "cohort_mentored");
  const activeCohort = catalog?.activeCohorts[0];
  const hasPaidAccess = Boolean(session?.hasPaidAccess || catalog?.hasPaidAccess);

  const featuredCases = useMemo(() => {
    const order = ["himcm", "coding-video", "quant-control-lab", "indigo-mind"];
    const picked = order
      .map((id) => CASE_STUDY_RECORDS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return picked.length >= 4 ? picked : CASE_STUDY_RECORDS.slice(0, 4);
  }, []);

  const productTracks = useMemo(() => getAllPublicTrackSyllabi(), []);

  const latestPosts = useMemo(() => getPublishedBlogPosts().slice(0, 2), []);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqStatus(null);
    setInqSubmitting(true);
    try {
      await submitInquiry({
        name: inqName,
        contact: inqContact,
        organization: inqOrg,
        inquiryType: inqType,
        message: inqMessage,
      });
      setInqStatus({
        ok: true,
        text: "登记成功，教务或内训顾问将在 1 个工作日内联系您。",
      });
      setInqName("");
      setInqContact("");
      setInqOrg("");
      setInqMessage("");
    } catch (err) {
      setInqStatus({
        ok: false,
        text: err instanceof Error ? err.message : "提交失败，请检查填写信息后重试。",
      });
    } finally {
      setInqSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-sky-100 selection:text-sky-900">
      <WebsiteNavbar
        currentPage="home"
        hasPaidAccess={hasPaidAccess}
        onNavigatePage={onNavigatePage}
        onEnterWorkspace={onEnterWorkspace}
        onEnterPersonalVault={onEnterPersonalVault}
        onEnterProjects={onEnterProjects}
        onOpenBilling={onOpenBilling}
        onOpenCohortPanel={onOpenCohortPanel}
        onOpenInstructorCockpit={onOpenInstructorCockpit}
        onOpenAdminConsole={onOpenAdminConsole}
      />

      {/* SECTION 1: Hero — Dual-Bayesian Cognitive Resonance + Coding Everything */}
      <section id="hero" className="relative overflow-hidden border-b border-slate-200 bg-[#F8FAFC] cyber-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6">
              <div className="space-y-5">
                <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
                  CODING EVERYTHING · 用 AI CODING 从底层驾驭 AI
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-900 tracking-tight leading-[1.18] [text-wrap:balance]">
                  <span className="block">Coding Everything：用 AI Coding</span>
                  <span className="block text-sky-700 mt-1">
                    从底层驾驭 AI，守住判断主权
                  </span>
                </h1>
                <p className="text-[15.5px] sm:text-base text-slate-700 leading-[1.75] max-w-xl">
                  学 Coding 不是为了转行当程序员，而是用轻量的规则与代码搭出属于自己的{" "}
                  <strong className="text-slate-950 font-semibold">AI 控制台</strong>
                  ——把输出契约、校验脚本、个人外脑和人工审批断点握在手里。不管大模型怎么换代，你的业务边界与验真标准始终可靠，不再被表层提示词技巧绑架，也不会因一键代劳攒下思维欠账。
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="px-5 py-3 rounded-xl bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <span>免费试学第 1 课（活体沙盒）</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#custom-project"
                    className="px-5 py-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold text-sm hover:bg-emerald-100 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Compass className="w-4 h-4" />
                    <span>定制你的深入实践路径</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigatePage("blog")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    阅读公开专栏与实录 →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage("cases")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    浏览全部 {metrics.moduleCount} 门课与真实案例 →
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-lg flex flex-col">
                <div className="relative flex-1 min-h-[220px] sm:min-h-[260px] w-full overflow-hidden bg-slate-100">
                  <img
                    src={heroImg}
                    alt="Coding Everything：用 AI Coding 从底层驾驭 AI 八项控制台示意图"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white via-white/50 to-transparent"
                  />
                </div>
                <div className="p-5 space-y-3 border-t border-slate-200 bg-white">
                  <div className="text-[11px] font-mono font-semibold text-sky-700">
                    SINGLE-CALL 3 + CONTINUOUS 5 · 八项轻量控制台（只锁边界，不锁思考路径）
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {EIGHT_CONTROL_LEVERS.map((lever) => (
                      <div
                        key={lever.code}
                        className={`rounded-lg border p-2 ${
                          lever.group === "single"
                            ? "border-sky-200 bg-sky-50/60"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <div className="font-mono text-[10px] text-slate-500">
                          {lever.index} · {lever.target}
                        </div>
                        <div className="font-semibold text-slate-900 mt-0.5 leading-snug">
                          {lever.title}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-stat bar below hero split to avoid mid-line wrapping */}
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 mt-10 border-t border-slate-200">
            <div>
              <dt className="text-[11px] font-mono text-slate-500">活体认知课程</dt>
              <dd className="text-lg font-bold font-mono text-sky-700 tabular-nums mt-0.5 whitespace-nowrap">
                {metrics.moduleCount} 门实战系统课
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                {metrics.unitCount} 个实操单元，配套 {metrics.quizQuestionCount} 题核验
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">防思维欠账节律</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5 whitespace-nowrap">
                先猜后验 × 踩坑才纠偏
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                3–7 天后撤去提示独立过关，告别虚假掌握
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">核心产出</dt>
              <dd className="text-lg font-bold font-mono text-emerald-700 mt-0.5 whitespace-nowrap">
                可持续协同的知识库
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                人机共享事实底座，含 Mermaid 与快照链接
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">深入陪伴</dt>
              <dd className="text-lg font-bold font-mono text-violet-700 mt-0.5 whitespace-nowrap">
                真实项目 × 认知迷雾洞察
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                不只做一次 Demo，而是陪伴向深处完成
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* SECTION 2: Human-AI Collaboration Process & How the Curriculum Assists */}
      <section id="method-demo" className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-sky-700">
                DUAL-BAYESIAN COGNITIVE RESONANCE × 人机协同过程
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                在实践项目的深入中，看清「可塑活体沙盒」如何搭起可控人机系统
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-[1.7]">
                点击下方不同阶段和案例方向，直接对比“一键代劳为什么会越改越乱”。每一步都有先验试错和反例对比，帮你把判断权留在自己手里。
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs shrink-0 self-start">
              <button
                type="button"
                onClick={() => setDemoTab("sandbox")}
                className={`px-3.5 py-2 rounded-lg font-medium cursor-pointer transition-colors ${
                  demoTab === "sandbox"
                    ? "bg-sky-700 text-white font-semibold shadow-sm"
                    : "text-slate-700 hover:text-slate-950"
                }`}
              >
                人机协同过程演示
              </button>
              <button
                type="button"
                onClick={() => setDemoTab("quiz")}
                className={`px-3.5 py-2 rounded-lg font-medium cursor-pointer transition-colors ${
                  demoTab === "quiz"
                    ? "bg-sky-700 text-white font-semibold shadow-sm"
                    : "text-slate-700 hover:text-slate-950"
                }`}
              >
                2 题协同认知自测
              </button>
            </div>
          </div>

          {demoTab === "sandbox" ? (
            <CollabProcessShowcase
              activeStageIdx={activeControlIdx}
              onSelectStage={setActiveControlIdx}
              onEnterWorkspace={onEnterWorkspace}
            />
          ) : (
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="text-sm font-bold text-slate-900">
                  M1 控制面即时自测（无需登录，点击选项核对真实原因）
                </div>
                {previewQuizError && (
                  <span className="text-xs text-rose-700 font-medium">{previewQuizError}</span>
                )}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {m1SampleQuestions.map((q, qIdx) => {
                  const picked = previewAnswers[q.id];
                  const grade = previewGrades[q.id];
                  const answered = Boolean(grade);
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm"
                    >
                      <div className="text-[11px] font-mono font-semibold text-sky-700">
                        Q{qIdx + 1} · {q.topic}
                      </div>
                      <h3 className="text-[15px] font-bold text-slate-900 leading-snug">{q.question}</h3>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = picked === oIdx;
                          const isRightOpt = answered && grade && oIdx === grade.correctIndex;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setPreviewAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                setPreviewQuizError(null);
                                void previewM1QuizApi({ [q.id]: oIdx })
                                  .then((res) => {
                                    const hit = res.questionResults.find(
                                      (r) => r.questionId === q.id
                                    );
                                    if (hit) {
                                      setPreviewGrades((prev) => ({ ...prev, [q.id]: hit }));
                                    }
                                  })
                                  .catch(() => {
                                    setPreviewQuizError("服务端体验判分暂不可用，请稍后再试。");
                                  });
                              }}
                              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-[13px] transition-colors cursor-pointer ${
                                isRightOpt
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 font-medium"
                                  : isSelected
                                  ? answered
                                    ? "border-rose-300 bg-rose-50 text-rose-900"
                                    : "border-sky-600 bg-sky-50 text-sky-950"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && grade && (
                        <div className="pt-2.5 border-t border-slate-200 text-[13px] text-slate-700 leading-[1.65]">
                          <span
                            className={
                              grade.isCorrect
                                ? "text-emerald-700 font-semibold mr-2"
                                : "text-amber-700 font-semibold mr-2"
                            }
                          >
                            {grade.isCorrect ? "判断准确：" : "再核对思路："}
                          </span>
                          {grade.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: Student Project Intake + 3 Representative Real Cases */}
      <section id="custom-project" className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-10">
          <ProjectIntakeWidget
            onOpenCustomWorkspace={onEnterProjects}
            onEnterWorkspace={onEnterWorkspace}
          />

          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-semibold text-emerald-700">
                  REAL VERIFIED CASES · 代表性真实项目样本
                </div>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  看看真实实践项目如何在人机协同中持续做深
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigatePage("cases")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline cursor-pointer self-start sm:self-auto"
              >
                <span>查看全部 {metrics.moduleCount} 个课程模块、Starter Kit 目录与案例库 (/cases)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featuredCases.map((cs) => {
                const maturity = MATURITY_BADGE_MAP[cs.maturityStatus];
                const lightMaturityColor =
                  cs.maturityStatus === "implemented"
                    ? "text-emerald-700"
                    : cs.maturityStatus === "demo_simulated"
                    ? "text-amber-700"
                    : "text-slate-600";
                return (
                  <article
                    key={cs.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-sky-700 font-semibold">{cs.code}</span>
                        <span className={`${lightMaturityColor} font-medium`}>{maturity.label}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">{cs.title}</h3>
                      <p className="text-[13px] text-slate-600 leading-[1.65] line-clamp-3">
                        {cs.template.problem}
                      </p>
                      <div className="text-xs text-emerald-800 leading-[1.6] bg-emerald-50/70 border border-emerald-200 rounded-lg p-2.5">
                        <span className="font-mono text-emerald-700 font-semibold">验证方式：</span>
                        {cs.template.verificationMethod}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="font-mono text-[11px] text-slate-500">
                        {cs.coursePathLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onEnterCaseStudio ? onEnterCaseStudio(cs.id) : onNavigatePage("cases")
                        }
                        className="text-sky-700 font-semibold hover:underline cursor-pointer"
                      >
                        查看项目细节 →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Curriculum Tracks Summary + 4 Honest Service Tiers */}
      <section id="pricing" className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-sky-700">
                CURRICULUM &amp; MENTORSHIP TIERS · 三轨体系与坦诚服务方案
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {metrics.trackCount} 条主线 · {metrics.moduleCount} 个模块，按需从 M1 试学到项目带教
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-sky-400 hover:bg-white cursor-pointer self-start"
            >
              <Layers className="h-3.5 w-3.5 text-sky-700" />
              <span>展开查看 {metrics.moduleCount} 模块完整大纲与目录契约</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {productTracks.map((track, idx) => (
              <div
                key={track.trackId}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-semibold text-sky-700">
                    产品线 0{idx + 1} · {track.modules.length} 个核心模块
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{track.publicDisplayName}</h3>
                  <p className="text-xs font-medium text-sky-800">{track.tagline}</p>
                  <p className="text-[13px] text-slate-600 leading-[1.65]">{track.audienceSummary}</p>
                </div>
                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 truncate">
                    产出：{track.assessment.processArtifactTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (track.trackId === "track_01_youth_stem") {
                        onNavigatePage("teens");
                      } else {
                        onNavigatePage("teams");
                      }
                    }}
                    className="text-sky-700 font-semibold hover:underline shrink-0 cursor-pointer"
                  >
                    查看路线 →
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {/* Tier 1: Free M1 */}
            <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-semibold text-emerald-700">
                  TIER 01 · 零门槛体验
                </div>
                <h3 className="text-lg font-bold text-slate-900">M1 完整样板与活体沙盒</h3>
                <div className="text-2xl font-bold font-mono text-slate-900">免费开放</div>
                <ul className="space-y-1.5 text-[13px] text-slate-700 pt-1 leading-[1.55]">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-1" />
                    <span>完整 M1 十个单元与人机双向校准沙盒</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-1" />
                    <span>项目输入预览与本地个人知识库</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace("m1")}
                className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-semibold text-xs hover:bg-emerald-800 cursor-pointer shadow-sm"
              >
                立即免费体验 M1
              </button>
            </div>

            {/* Tier 2: Self-paced */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-semibold text-sky-700">
                  TIER 02 · 自主畅学
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selfPacedProduct?.title || "自主学习畅学卡"}
                </h3>
                <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                  {selfPacedProduct?.prices?.[0]
                    ? `${formatCents(selfPacedProduct.prices[0].amountCents)} 起`
                    : "¥299 起"}
                </div>
                <ul className="space-y-1.5 text-[13px] text-slate-700 pt-1 leading-[1.55]">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-700 shrink-0 mt-1" />
                    <span>解锁全部 {metrics.moduleCount} 模块与 {metrics.labCount} 沙盘</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-sky-700 shrink-0 mt-1" />
                    <span>30/90/365 天可选，到期仍可导出知识库</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onOpenBilling}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 cursor-pointer shadow-sm"
              >
                {hasPaidAccess ? "查看权益 / 续期" : "查看会员价格与兑换码"}
              </button>
            </div>

            {/* Tier 3: Project-driven + Phase 1 Async Mentorship */}
            <div className="p-5 rounded-2xl border border-sky-200 bg-sky-50/60 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-semibold text-sky-700">
                  TIER 03 · 项目驱动 × 老师异步带教
                </div>
                <h3 className="text-lg font-bold text-slate-900">项目定制与一期异步指导</h3>
                <div className="text-lg font-bold font-mono text-emerald-700">
                  含于定制流程（单轮结单）
                </div>
                <ul className="space-y-1.5 text-[13px] text-slate-700 pt-1 leading-[1.55]">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-1" />
                    <span>老师审校确认你的项目路径后推送工作区</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-1" />
                    <span>免费体验含 2 次异步文字点评额度，正式方案解锁更多配额（不承诺固定回复时长）</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => (onEnterProjects ? onEnterProjects() : onEnterWorkspace("m1"))}
                className="w-full py-2.5 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 cursor-pointer shadow-sm"
              >
                进入我的定制工作区
              </button>
            </div>

            {/* Tier 4: Mentored Cohort */}
            <div className="p-5 rounded-2xl border border-violet-200 bg-violet-50/50 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono font-semibold text-violet-700">
                  TIER 04 · 小班实战营（含二/三期扩展）
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {cohortProduct?.title || "小班实战营与人工验收"}
                </h3>
                <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
                  {cohortProduct?.prices?.[0]
                    ? formatCents(cohortProduct.prices[0].amountCents)
                    : "¥2,499"}
                </div>
                <ul className="space-y-1.5 text-[13px] text-slate-700 pt-1 leading-[1.55]">
                  <li className="flex items-start gap-2">
                    <Users className="w-3.5 h-3.5 text-violet-700 shrink-0 mt-1" />
                    <span>
                      {activeCohort
                        ? `${activeCohort.title} (${activeCohort.code})`
                        : "4~6 周周期 · 里程碑审校与结课三锁认证"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-violet-700 shrink-0 mt-1" />
                    <span>认知迷雾洞察 × 延迟稳态内化认证</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={onOpenBilling}
                className="w-full py-2.5 rounded-xl bg-violet-700 text-white font-semibold text-xs hover:bg-violet-800 cursor-pointer shadow-sm"
              >
                激活入班码 / 查看班期
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Instructor Bio + 4 FAQs + Separate B2B Lead Form + Quiet Footer */}
      <section id="inquiry" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        {/* Author Credibility & Latest Writing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <div className="text-xs font-mono font-semibold text-sky-700">
              INSTRUCTOR &amp; AUTHOR · 主讲人与工程经验
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{AUTHOR_PROFILE_CONFIG.displayName}</h2>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                {AUTHOR_PROFILE_CONFIG.roleTitle}
              </p>
            </div>
            <p className="text-[14.5px] text-slate-700 leading-[1.7]">
              {AUTHOR_PROFILE_CONFIG.bioPlaceholderNote}
            </p>
            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              {AUTHOR_PROFILE_CONFIG.teachingPillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1"
                >
                  <div className="text-xs font-semibold text-slate-900">{pillar.title}</div>
                  <p className="text-xs text-slate-600 leading-[1.6]">{pillar.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono font-semibold text-emerald-700">
                RECENT WRITING · 专栏近作
              </div>
              <button
                type="button"
                onClick={() => onNavigatePage("blog")}
                className="text-xs text-sky-700 font-semibold hover:underline cursor-pointer"
              >
                全部专栏 →
              </button>
            </div>
            <div className="space-y-3">
              {latestPosts.map((post) => (
                <button
                  key={post.slug}
                  type="button"
                  onClick={() =>
                    onOpenBlogPost ? onOpenBlogPost(post.slug) : onNavigatePage("blog")
                  }
                  className="w-full text-left rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-sky-400 hover:bg-white transition-colors cursor-pointer space-y-1"
                >
                  <div className="text-[11px] font-mono text-slate-500">
                    {post.series || "专栏文章"} · {post.updatedAt}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 leading-snug">{post.title}</div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-[1.6]">{post.summary}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Core FAQs + Separate B2B/Cohort Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-sky-700">FAQ</div>
              <h2 className="text-xl font-bold text-slate-900">关键问题与透明边界</h2>
            </div>
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
              {CORE_HOME_FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? "rotate-180 text-sky-700" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-[13.5px] text-slate-600 leading-[1.7] pr-4">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleInquirySubmit}
            className="lg:col-span-6 p-6 rounded-2xl border border-slate-200 bg-white space-y-4 text-xs shadow-sm"
          >
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-violet-700">
                COHORT WAITLIST / TEAMS &amp; SCHOOLS
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                团队研发内训、学校试点与小班候补咨询
              </h2>
              <p className="text-[13px] text-slate-600 leading-[1.65]">
                若您是个人学习者希望提交自己的开发项目，请使用上方{" "}
                <a href="#custom-project" className="text-sky-700 font-semibold underline">
                  #custom-project 项目定制入口
                </a>
                。下方表单专用于小班候补、企业研发内训与学校合作登记。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">联系人姓名 *</label>
                <input
                  type="text"
                  required
                  value={inqName}
                  onChange={(e) => setInqName(e.target.value)}
                  placeholder="例如：陈老师 / 王负责人"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">邮箱或微信号 *</label>
                <input
                  type="text"
                  required
                  value={inqContact}
                  onChange={(e) => setInqContact(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">咨询类型</label>
                <select
                  value={inqType}
                  onChange={(e) =>
                    setInqType(e.target.value as "cohort" | "enterprise" | "school")
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  <option value="enterprise">团队研发内训（可先看 /teams）</option>
                  <option value="school">青少年 / 校园试点（可先看 /teens）</option>
                  <option value="cohort">小班实战营候补报名</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">机构 / 公司（选填）</label>
                <input
                  type="text"
                  value={inqOrg}
                  onChange={(e) => setInqOrg(e.target.value)}
                  placeholder="团队名称或学校"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">团队规模或期望周期说明 *</label>
              <textarea
                rows={3}
                required
                value={inqMessage}
                onChange={(e) => setInqMessage(e.target.value)}
                placeholder="请简述人数规模、核心技术栈或期望排期..."
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs">
                {inqStatus && (
                  <span
                    className={
                      inqStatus.ok ? "text-emerald-700 font-medium" : "text-rose-700 font-medium"
                    }
                  >
                    {inqStatus.text}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={inqSubmitting}
                className="px-5 py-2.5 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{inqSubmitting ? "提交中..." : "登记内训 / 候补意向"}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-slate-900 font-semibold">
              Coding Everything：用 AI Coding 从底层驾驭 AI
            </div>
            <div>{M13_GOV_SIMULATION_DISCLAIMER}</div>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono">
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>案例与课程 (/cases)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("teens")}
              className="hover:text-sky-700 cursor-pointer"
            >
              青少年营 (/teens)
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("teams")}
              className="hover:text-sky-700 cursor-pointer"
            >
              团队内训 (/teams)
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>学习工作台</span>
            </button>
            <button
              type="button"
              onClick={() => onEnterSlides("m1")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Reveal 课件</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
