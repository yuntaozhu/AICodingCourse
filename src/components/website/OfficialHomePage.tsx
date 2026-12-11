import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  FolderGit2,
  Layers,
  Send,
} from "lucide-react";
import heroImg from "@/assets/images/hero_blueprint_plane_1796288961934.jpg";
import blackboxGatesImg from "@/assets/images/blackbox_gates_blueprint.jpg";
import CollabProcessShowcase from "@/components/website/CollabProcessShowcase";
import {
  CompoundingCurveSvg,
  DirectVsWrapperSvg,
  FourGatesFlowSvg,
  PersonaStepStripSvg,
  PillarTriangleSvg,
} from "@/components/website/HomeVisualDiagrams";
import { useAuth } from "@/context/authContextCore";
import { AUTHOR_PROFILE_CONFIG, getPublishedBlogPosts } from "@/data/blogPosts";
import { CASE_STUDY_RECORDS, MATURITY_BADGE_MAP } from "@/data/caseStudies";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { M13_GOV_SIMULATION_DISCLAIMER } from "@/data/courseWorkspaceStore";
import { EIGHT_CONTROL_LEVERS } from "@/lib/contracts/trackSyllabus";
import {
  fetchCatalog,
  submitInquiry,
  type CatalogResponse,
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

const PHILOSOPHY_PILLARS = [
  {
    index: "01",
    theme: "存在与媒介",
    diagram: "triangle" as const,
    title: "代码不是写软件的手艺，而是人机交互的深层语言",
    lead: "软件工程七十年降低了编程门槛，也让常规写代码最先被 AI 取代；而划清边界、定好接口、自动测试和权限隔离，恰恰成了管住大模型的最好工具。",
    highlight: "用代码深层传达意图、控住执行、看清过程，而不是跟 AI 比手速。",
    bullets: [],
  },
  {
    index: "02",
    theme: "边界与秩序",
    diagram: "gates" as const,
    title: "放弃微操黑盒内部，在四个交接面上立住秩序",
    lead: "拆步话术会随模型升级作废，用轻量代码把外部四道交接面固定下来：",
    highlight: "",
    bullets: [
      { label: "① 意图与权限", text: "结构化输入、文件权限与费用上限，代替口头叮嘱。" },
      { label: "② 反馈与验真", text: "独立脚本自动查错并回传精准报错，不靠肉眼逐字挑。" },
      { label: "③ 决策与审批", text: "付款、发送与改定稿前强制挂起，给人看清单拍板。" },
      { label: "④ 追踪与理解", text: "输入、版本与中间结果全留痕，出事直接定位回滚。" },
    ],
  },
  {
    index: "03",
    theme: "透明与主权",
    diagram: "direct" as const,
    title: "拒绝黑盒套黑盒，借 AI Coding 直面大模型",
    lead: "层层封装的第三方工具（如 WorkBuddy）会掩盖出错位置，让人盲猜并攒下“思维欠账”。用 AI Coding 写轻量代码直连模型，全过程清晰可控。",
    highlight: "守住三条底线：动手前先自己猜、用反例戳穿流畅错漏、能亲手改对规则。",
    bullets: [],
  },
  {
    index: "04",
    theme: "时间与复利",
    diagram: "curve" as const,
    title: "工具会褪色，唯有编码后的认知资产穿越周期",
    lead: "提示词套路半年换代，真正留得下的只有个人外脑、验真测试集，以及模型变强时敢删旧限制的减法能力。",
    highlight: "按青少年、零代码专家、研发三条线分流；结业看脱 AI 讲清原理与延迟复测过关。",
    bullets: [],
  },
] as const;

const PERSONA_JOURNEYS = [
  {
    id: "teens",
    accent: "sky" as const,
    badge: "画像 01 · 青少年数理探究",
    who: "中学生与家长",
    pain: "问 AI 看着全懂，一上考场或换新题就卡壳。",
    method: "先纸笔猜临界值，再用轻量脚本亲手抓出 AI 错解。",
    proof: "合上电脑 60 秒讲透原理并手算，冷却后独立做对新题。",
    ctaLabel: "查看青少年路线 (/teens)",
    targetPage: "teens" as const,
  },
  {
    id: "expert",
    accent: "emerald" as const,
    badge: "画像 02 · 零代码边界与外脑",
    who: "非技术专家、业务骨干与创作者",
    pain: "懂业务质感，却总被 AI 偷改定稿或编造出处。",
    method: "全程零代码，定稿物理只读 + 抽屉外脑 + 发送前确认。",
    proof: "脱离 AI 说清红线，揪出隐藏越权并配好审批断点。",
    ctaLabel: "查看零代码专场 (/teams)",
    targetPage: "teams" as const,
  },
  {
    id: "pro",
    accent: "indigo" as const,
    badge: "画像 03 · 生产控制面与换代拆弹",
    who: "内容工坊、数据分析与研发团队",
    pain: "节点图画成蜘蛛网，模型一换代旧提示词反拖后腿。",
    method: "轻量代码直调模型，搭三层隔离并用 30 条测功机做减法。",
    proof: "手推重试与熔断阈值，切换模型或新数据零退化通过。",
    ctaLabel: "查看研发与创作者专场 (/teams)",
    targetPage: "teams" as const,
  },
] as const;

const CORE_HOME_FAQS = [
  {
    q: "非技术背景或零基础也能用 Coding Everything 驾驭 AI 吗？",
    a: "可以。学 Coding 不是转行写软件，而是把业务红线、只读定稿区和审批断点固化成护栏。非技术背景可直接走「非技术专家与创作者线」，全程零代码上手。",
  },
  {
    q: "提交想做的项目后，系统分析和老师确认有什么区别？",
    a: "未登录仅在本地预览；登录后生成的 AI 草案也只对你自己可见。只有你在工作台送审并经老师核定路径与起始规格后，方案才会进入实操区。",
  },
  {
    q: "老师会覆盖我原来的代码或笔记吗？一期支持哪些指导？",
    a: "不会覆盖。老师知识包仅在立项时写入初始规格，后续更新只提示差异。一期开放单轮异步文字点评（每个项目最多保留 2 个待处理请求），按老师时间排期审校。",
  },
  {
    q: "付费会员到期后，我的知识库和项目草案还能带走吗？",
    a: "可以。到期后仅停止未付费模块的更新，你在「我的知识库」里存下的笔记、原文快照和 Markdown/JSON 导出均可随时查看并全部带走。",
  },
];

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
  const hasPaidAccess = Boolean(session?.hasPaidAccess || catalog?.hasPaidAccess);

  const featuredCases = useMemo(() => {
    const order = ["himcm", "coding-video", "quant-control-lab", "indigo-mind"];
    const picked = order
      .map((id) => CASE_STUDY_RECORDS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return picked.length >= 4 ? picked : CASE_STUDY_RECORDS.slice(0, 4);
  }, []);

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
                <p className="text-[15.5px] sm:text-base text-slate-700 leading-[1.7] max-w-xl">
                  学 Coding 不是为了转行写软件，而是用轻量代码搭出你的{" "}
                  <strong className="text-slate-950 font-semibold">AI 控制台</strong>
                  ——锁住输出契约、校验脚本与个人外脑。模型怎么换代，你的边界与验真标准始终稳固。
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
                    onClick={() => onNavigatePage("courses")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    查看 6 大功能区课程体系 →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage("cases")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    真实案例库 →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigatePage("blog")}
                    className="text-slate-700 hover:text-sky-700 underline underline-offset-4 cursor-pointer whitespace-nowrap font-medium"
                  >
                    公开专栏 →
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
                {metrics.unitCount} 单元 × {metrics.quizQuestionCount} 题核验
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">防思维欠账节律</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5 whitespace-nowrap">
                先猜后验 × 踩坑才纠偏
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                冷却几天后撤提示独立过关
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">核心产出</dt>
              <dd className="text-lg font-bold font-mono text-emerald-700 mt-0.5 whitespace-nowrap">
                可持续协同的知识库
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                本地仓库留痕，模型换代直接继承
              </div>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">深入陪伴</dt>
              <dd className="text-lg font-bold font-mono text-violet-700 mt-0.5 whitespace-nowrap">
                真实项目 × 老师审校
              </dd>
              <div className="text-xs text-slate-600 mt-0.5">
                先系统初筛，再人工确认路线
              </div>
            </div>
          </dl>
        </div>
      </section>

      {/* SECTION 2: Coding Everything -> AI Coding + Second Brain (One-screen compact layout) */}
      <section id="method-demo" className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
              CODING EVERYTHING · 从驾驭工具，到构建你的第二外脑
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-[1.7rem] font-bold text-slate-900 tracking-tight leading-snug">
              聊天窗口关掉就归零；通过 AI Coding 驾驭 AI，才能长出属于你的「第二外脑」
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-[1.6] max-w-3xl">
              首屏控制台管住当下输出；把判断标准与一手资料编进第二外脑，模型每次升级，资产跟着增值。
            </p>
          </div>

          <CollabProcessShowcase onEnterWorkspace={onEnterWorkspace} />
        </div>
      </section>

      {/* SECTION 3: Course Philosophy (4 Pillars + Engineering Blueprint & SVGs) */}
      <section id="philosophy-cases" className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-1.5">
              <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
                CODING EVERYTHING PHILOSOPHY · 以代码重塑人机交互主权
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-[1.7rem] font-bold text-slate-900 tracking-tight leading-snug">
                黑盒拿走了你依然真懂，黑盒放进来你依然管得住
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-[1.6]">
                用轻量代码精确传达意图、控住 AI 执行、看清每一步过程，不再当照模板填表的中间零件。
              </p>
            </div>
            <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <img
                src={blackboxGatesImg}
                alt="黑盒外部四道人机交接闸门示意图"
                className="w-full h-32 sm:h-36 object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-sky-700">
                      PILLAR {pillar.index} · {pillar.theme}
                    </span>
                  </div>
                  <h3 className="text-[15px] sm:text-base font-bold text-slate-900 leading-snug">
                    {pillar.title}
                  </h3>

                  {pillar.diagram === "triangle" && <PillarTriangleSvg />}
                  {pillar.diagram === "gates" && <FourGatesFlowSvg />}
                  {pillar.diagram === "direct" && <DirectVsWrapperSvg />}
                  {pillar.diagram === "curve" && <CompoundingCurveSvg />}

                  <p className="text-xs text-slate-600 leading-[1.6]">
                    {pillar.lead}
                  </p>

                  {pillar.bullets.length > 0 && (
                    <ul className="divide-y divide-slate-100 border-t border-slate-100 text-xs">
                      {pillar.bullets.map((b) => (
                        <li key={b.label} className="py-1.5 flex items-baseline gap-2">
                          <span className="font-semibold text-slate-900 shrink-0">
                            {b.label}：
                          </span>
                          <span className="text-slate-600">{b.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {pillar.highlight && (
                    <div className="rounded-lg bg-sky-50/60 px-3 py-2 text-xs text-slate-800 leading-[1.55] font-medium">
                      {pillar.highlight}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3B: 4 Real-World Benchmarks (Dedicated compact screen) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700 tracking-wide">
                REAL-WORLD BENCHMARKS · 四大真实领域标杆
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                同一套控制与验真哲学，如何在不同领域跑通
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage("courses")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline cursor-pointer self-start sm:self-auto"
            >
              <span>查看全部 6 大功能区 · 16 门专题课程与 {metrics.moduleCount} 模块大纲 (/courses)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-sky-700 font-semibold">{cs.code}</span>
                      <span className={`${lightMaturityColor} font-medium`}>{maturity.label}</span>
                    </div>
                    <h3 className="text-[15px] font-bold text-slate-900 leading-snug">{cs.title}</h3>
                    <p className="text-xs text-slate-600 leading-[1.6] line-clamp-2">
                      {cs.template.problem}
                    </p>
                    <div className="text-xs text-emerald-800 leading-[1.55] bg-emerald-50/80 border border-emerald-200 rounded-lg px-3 py-2">
                      <span className="font-mono text-emerald-700 font-semibold">验证方式：</span>
                      {cs.template.verificationMethod}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs">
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
      </section>

      {/* SECTION 4: From Philosophy to Your Own Path (One-screen story-driven routing) */}
      <section id="pricing" className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
                YOUR JOURNEY BEGINS · 从理念认同，到你的专属起点
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-[1.7rem] font-bold text-slate-900 tracking-tight leading-snug">
                同一套「人机交互主权」，不同的人有不同的起步方式
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-[1.6]">
                不必所有人都去背一样的编程语法，也不该让中学生去陪跑企业运维。看看下面三类人，哪一种最像此刻的你。
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-sky-400 cursor-pointer self-start shrink-0"
            >
              <Layers className="h-3.5 w-3.5 text-sky-700" />
              <span>查看全部 {metrics.moduleCount} 模块与案例索引</span>
            </button>
          </div>

          {/* 3 Persona Transformation Story Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {PERSONA_JOURNEYS.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-mono font-semibold text-sky-700">
                      {item.badge}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{item.who}</h3>
                  </div>

                  <PersonaStepStripSvg accent={item.accent} />

                  <ul className="divide-y divide-slate-100 border-t border-slate-100 text-xs leading-[1.55]">
                    <li className="py-2">
                      <span className="font-semibold text-rose-800">卡点：</span>
                      <span className="text-slate-700">{item.pain}</span>
                    </li>
                    <li className="py-2">
                      <span className="font-semibold text-sky-900">做法：</span>
                      <span className="text-slate-700">{item.method}</span>
                    </li>
                    <li className="py-2">
                      <span className="font-semibold text-emerald-900">验收：</span>
                      <span className="text-slate-700">{item.proof}</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigatePage(item.targetPage)}
                    className="text-sky-700 font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{item.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                  >
                    进工作台 →
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 3-Step Pressure-Free Next Action Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-semibold text-emerald-700">
                  STEP 01 · 免费试学
                </div>
                <div className="text-sm font-bold text-slate-900">先亲手试一课</div>
                <p className="text-xs text-slate-600 leading-[1.55]">
                  无需登录即可体验第 1 课完整单元与交互实验场，确认理念契合再深入。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterWorkspace("m1")}
                className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                立即免费体验第 1 课
              </button>
            </div>

            <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-semibold text-sky-700">
                  STEP 02 · 个人定制
                </div>
                <div className="text-sm font-bold text-slate-900">带着自己的项目进来</div>
                <p className="text-xs text-slate-600 leading-[1.55]">
                  已有想做的视频、研究或业务课题？在下一屏提交，老师帮你审校路线并提供异步点评。
                </p>
              </div>
              <a
                href="#custom-project"
                className="w-full py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold text-center transition-colors"
              >
                去下一屏提交我的项目 ↓
              </a>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-semibold text-violet-700">
                  STEP 03 · 实战营与组织合作
                </div>
                <div className="text-sm font-bold text-slate-900">
                  小班验收、自主权益或团队内训
                </div>
                <p className="text-xs text-slate-600 leading-[1.55]">
                  需要集中突破与双硬门人工验收，或安排企业内训与校园试点，可随时查看权益或登记排期。
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenBilling}
                  className="flex-1 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {hasPaidAccess ? "查看权益 / 续期" : "查看权益与班期"}
                </button>
                <a
                  href="#inquiry"
                  className="flex-1 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold text-center transition-colors"
                >
                  团队与校园咨询 ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Student Project Intake (moved after philosophy, benchmarks & tracks) */}
      <section id="custom-project" className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <ProjectIntakeWidget
            onOpenCustomWorkspace={onEnterProjects}
            onEnterWorkspace={onEnterWorkspace}
          />
        </div>
      </section>

      {/* SECTION 6: Instructor Bio + 4 FAQs + Separate B2B Lead Form + Quiet Footer */}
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
              onClick={() => onNavigatePage("courses")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>课程体系 (/courses)</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="hover:text-sky-700 cursor-pointer inline-flex items-center gap-1"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>真实案例库 (/cases)</span>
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
