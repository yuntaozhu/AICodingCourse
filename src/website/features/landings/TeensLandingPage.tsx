import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { M13_GOV_SIMULATION_DISCLAIMER } from "@/data/courseWorkspaceStore";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { serializePublicTrackSyllabus } from "@/lib/contracts/trackSyllabus";
import FaqAccordion from "@/website/shared/ui/FaqAccordion";
import TeensCaseShowcaseSection from "@/website/features/landings/TeensCaseShowcaseSection";
import TeensInquirySection from "@/website/features/landings/TeensInquirySection";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";
import {
  CORE_TEEN_CAPABILITIES,
  DELIVERY_RHYTHMS,
  GRADE_STAGES,
  PARENT_TRUST_PRINCIPLES,
  TEEN_FAQ_ITEMS,
} from "@/website/data/teensLandingData";

export default function TeensLandingPage() {
  const {
    navigatePage: onNavigatePage,
    enterWorkspace: onEnterWorkspace,
    enterProjects: onEnterProjects,
    enterSlides: onEnterSlides,
  } = useWebsiteActions();
  const metrics = getPublicCourseMetrics();
  const youthTrack = serializePublicTrackSyllabus("track_01_youth_stem");

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-sky-100 selection:text-sky-900">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] cyber-grid">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-18 space-y-8">
          <div className="space-y-4 max-w-3xl">
            <div className="text-xs font-mono font-semibold text-sky-700 tracking-wide">
              Coding Everything · 产品线一 · 青少年数理探究线（初高中学生与数模科创探索者）
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] [text-wrap:balance]">
              先自己猜个底，再拿代码当镜子
              <span className="text-sky-700">检验 AI 物理与数学幻觉</span>
            </h1>
            <p className="text-[15px] sm:text-base text-slate-700 leading-[1.75] max-w-2xl">
              不教枯燥的商业软件开发，也不教一键抄答案。本线通过完整自洽的
              <strong className="text-slate-950 font-semibold">「AI 学科驾驭四件套」（导学 + 模块 1–4）</strong>
              ，让学生先纸笔预估临界值，再用校验脚本与对照实验抓出 AI 错解并积累错题图谱。借 AI 拆透原理，离开 AI 一样会做。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {youthTrack.modules.map((mod) => (
              <div
                key={mod.displayCode}
                className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between gap-2"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono font-semibold text-sky-700">
                    {mod.displayCode}
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-snug">{mod.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{mod.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace(mod.mappedModuleIds[0])}
                  className="text-left text-[11px] font-semibold text-sky-700 hover:underline pt-1 cursor-pointer"
                >
                  进入对应练习 →
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="font-mono text-[11px] font-semibold text-emerald-700">
                唯一过程产出
              </div>
              <div className="font-bold text-slate-900 mt-0.5">
                {youthTrack.assessment.processArtifactTitle}
              </div>
              <p className="text-slate-700 mt-1 leading-relaxed">
                {youthTrack.assessment.processArtifactSummary}
              </p>
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold text-emerald-700">
                当堂硬门
              </div>
              <div className="font-bold text-slate-900 mt-0.5">
                {youthTrack.assessment.inClassGateTitle}
              </div>
              <p className="text-slate-700 mt-1 leading-relaxed">
                {youthTrack.assessment.inClassGateSummary}
              </p>
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold text-emerald-700">
                延迟稳态硬门
              </div>
              <div className="font-bold text-slate-900 mt-0.5">
                {youthTrack.assessment.delayedGateTitle}
              </div>
              <p className="text-slate-700 mt-1 leading-relaxed">
                {youthTrack.assessment.delayedGateSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="px-5 py-3 rounded-xl bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>带孩子免费体验 M1 课程</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => (onEnterProjects ? onEnterProjects() : onEnterWorkspace("m1"))}
              className="px-4 py-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-sm font-semibold text-emerald-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              看 Starter Kit 项目模板
            </button>
            <a
              href="#teens-cases"
              className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0"
            >
              看 5 个中学生实战案例
            </a>
            <a
              href="#teens-inquiry"
              className="px-4 py-3 rounded-xl text-xs font-medium text-slate-600 hover:text-sky-700 whitespace-nowrap shrink-0"
            >
              预约小班 / 校园社团咨询 →
            </a>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-200 max-w-4xl">
            <div>
              <dt className="text-[11px] font-mono text-slate-500">三阶递进实战体系</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {metrics.moduleCount} 模块 · {metrics.unitCount} 单元
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">内置沙盘与随堂测验</dt>
              <dd className="text-lg font-bold font-mono text-sky-700 tabular-nums mt-0.5">
                {metrics.labCount} 沙盘 · {metrics.quizQuestionCount} 测验
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">双线 WIKI 与双终点</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                M13-Gov / M13-Eng
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">拓展书目与学术底线</dt>
              <dd className="text-lg font-bold font-mono text-emerald-700 tabular-nums mt-0.5">
                78 册书库 · 拒绝代写
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Section 1: Why Teens Need Director + Safety Referee Mindset */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="space-y-3 max-w-3xl">
          <div className="text-xs font-mono font-semibold text-sky-700">
            为什么初高中学 AI 不能只“背代码”或“瞎聊天”
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
            传统编程只能在黑框打乘法表，直接聊天却往往“开头很酷、越改越崩”
          </h2>
          <p className="text-[15px] text-slate-600 leading-[1.75]">
            很多同学用 AI 写错题本或班委助手，5 分钟就有漂亮界面。可一加功能就改坏旧代码，长对话也容易忘规矩、吐出过期资料或假数据。「造物台」用三项基本功带同学走出误区：
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CORE_TEEN_CAPABILITIES.map((cap) => (
            <article
              key={cap.index}
              className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-sm"
            >
              <div className="text-xs font-mono font-semibold text-sky-700 tabular-nums">{cap.index}</div>
              <h3 className="text-base font-bold text-slate-900">{cap.title}</h3>
              <p className="text-[13px] text-slate-600 leading-[1.65]">{cap.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: Learning Cockpit, 4 Flexible Rhythms & Dual Capstones */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-mono font-semibold text-violet-700">
              青少年专属“AI 造物与智能体模拟驾驶舱”
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
              {metrics.trackCount} 阶路线 × 4 种学习节奏 × 双轨结业终点
            </h2>
            <p className="text-[15px] text-slate-600 leading-[1.7]">
              沿「基础入门 → 工程规范与长程接力 → 运行时知识库与双轨结业」推进（共 {metrics.slideCount} 节交互页面与 {metrics.labCount} 个互动沙盘）。翻车案例先自己排查再看思路，错题可一键跳回对应沙盘重练。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DELIVERY_RHYTHMS.map((rhythm) => (
              <div
                key={rhythm.name}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
              >
                <div className="text-xs font-mono font-semibold text-sky-700 tabular-nums">
                  {rhythm.cadence}
                </div>
                <h3 className="text-sm font-bold text-slate-900">{rhythm.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{rhythm.fit}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
            <div className="lg:col-span-6 p-6 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-2">
              <div className="text-xs font-mono font-semibold text-emerald-700">
                结业路线 A · M13-Gov
              </div>
              <h3 className="text-base font-bold text-slate-900">无代码产品与治理结业（Agent 总监督）</h3>
              <p className="text-[13px] text-slate-700 leading-relaxed">
                适合还没学深代码语法或偏爱人文与产品策划的同学。重点通过规格蓝图与 Lab 20 模拟轨迹评审台完成边界审查与人工签核。
              </p>
              <p className="text-[11px] font-mono text-slate-500 pt-1">
                {M13_GOV_SIMULATION_DISCLAIMER}
              </p>
            </div>
            <div className="lg:col-span-6 p-6 rounded-2xl border border-sky-200 bg-sky-50/50 space-y-2">
              <div className="text-xs font-mono font-semibold text-sky-700">
                结业路线 B · M13-Eng
              </div>
              <h3 className="text-base font-bold text-slate-900">全栈与工程实战结业（竞赛与科研冲刺）</h3>
              <p className="text-[13px] text-slate-700 leading-relaxed">
                适合冲刺全栈开发、科创与国际数模竞赛的高年级同学。贯通长程接力、权限隔离知识库与端到端验证，可一键导出 WIKI Markdown 作品档案（配套 78 册经典 AI 书目索引）。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 5 Student & Secondary-Adapted Showcase Cases + Matrix */}
      <TeensCaseShowcaseSection />

      {/* Section 4: Junior High vs Senior High Progression + 4 Honest Parent/School Principles */}
      <section id="teens-stages" className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-12">
          {/* Junior vs Senior Progression */}
          <div className="space-y-6">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-sky-700">分学段进阶建议</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                初中生 vs 高中生：推荐怎么两步衔接进阶？
              </h2>
              <p className="text-sm text-slate-600">
                按照“初中打底养成习惯 → 高中跨学科冲刺作品与赛事”两步衔接。不盲目跳级，每一阶段都留下可核验的过程产出。
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {GRADE_STAGES.map((item) => (
                <article
                  key={item.stage}
                  className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-semibold text-sky-700">{item.stage}</div>
                    <h3 className="text-lg font-bold text-slate-900">{item.goal}</h3>
                  </div>
                  <p className="text-[13px] text-slate-700 leading-relaxed">{item.howToLearn}</p>
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    <div className="text-[11px] font-mono font-semibold text-emerald-700">
                      能攒下的核心成果
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {item.outcomes.map((outcome) => (
                        <li key={outcome} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 4 Transparent Principles for Parents & Teachers + Teen FAQ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 p-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700">
                <ShieldCheck className="w-4 h-4" />
                <span>给家长和指导老师的四项透明底线</span>
              </div>
              <ul className="space-y-4 text-xs text-slate-700">
                {PARENT_TRUST_PRINCIPLES.map((item) => (
                  <li key={item.title} className="space-y-1">
                    <div className="flex items-start gap-2 font-semibold text-slate-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed pl-6">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">家长与同学常见问题</h2>
              <FaqAccordion items={TEEN_FAQ_ITEMS} groupName="teens-faq" />
            </div>
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <TeensInquirySection />

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-slate-900 font-semibold">
              Coding Everything 项目学院 · 造物台青少年 AI 造物营
            </div>
            <div>{M13_GOV_SIMULATION_DISCLAIMER}</div>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.history.pushState(null, "", "/courses?audience=youth-stem");
                }
                onNavigatePage("courses");
              }}
              className="hover:text-sky-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              青少年适配课程 (/courses)
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="hover:text-sky-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              创作者主页
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("teams")}
              className="hover:text-sky-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              团队内训页
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="hover:text-sky-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              进入学习工作台
            </button>
            <button
              type="button"
              onClick={() => onEnterSlides("m1")}
              className="hover:text-sky-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              课件演示模式
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
