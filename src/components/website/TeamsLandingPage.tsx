import { useState } from "react";
import { ArrowRight, CheckCircle2, FolderGit2, Layers, Send, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { M13_GOV_SIMULATION_DISCLAIMER } from "@/data/courseWorkspaceStore";
import { getPublicCourseMetrics } from "@/data/courseMetrics";
import { GEO_EVIDENCE_LAB_DISCLAIMER } from "@/data/projectTemplatesPublic";
import { serializePublicTrackSyllabus } from "@/lib/contracts/trackSyllabus";
import { submitInquiry } from "@/lib/apiClient";
import WebsiteNavbar, { type WebsitePageRoute } from "./WebsiteNavbar";

interface TeamsLandingPageProps {
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onEnterProjects?: () => void;
  onEnterSlides: (moduleId?: string) => void;
  onOpenBilling: () => void;
  onOpenCohortPanel: () => void;
  onOpenInstructorCockpit: () => void;
  onOpenAdminConsole: () => void;
}

const TEAM_CAPABILITIES = [
  {
    code: "M2 · 上下文降噪基线",
    title: "统一 .cursorignore 与任务切片预算",
    detail:
      "清除构建产物、日志和无关目录噪音，建立单任务最小文件影响面约定，减少团队上下文膨胀与 Token 浪费。",
  },
  {
    code: "M4 · .cursor/rules & MCP 护栏",
    title: "按目录生效的规则契约与最小特权 MCP",
    detail:
      "把鉴权规范、错误处理和数据库迁移边界写入版本库 .mdc 规则；MCP 强制 ${env:...} 变量引用与写操作审批。",
  },
  {
    code: "M5 & M6 · DoD 自愈与异步 Bugbot",
    title: "禁止测试作弊的 PR 审查流程",
    detail:
      "识别模型跳过断言、静默降级或绕过服务端校验的反模式，在 CI 中配置独立上下文评审与人工终审红线。",
  },
  {
    code: "M8 & M12 · 长程 Harness 与 ACL 检索",
    title: "Worktree 多 Agent 隔离与运行时权限过滤",
    detail:
      "通过 init.sh + feature_list.json 抑制跨会话 Context Rot，落地 Pre-filter 租户隔离与双层自动化 Eval 套件。",
  },
];

const DELIVERY_MODES = [
  {
    duration: "90 分钟内训专场",
    fit: "全员统一工程口径",
    scope: "聚焦 M1/M2/M4 核心约束：为什么团队需要 Spec-First 与 .mdc 护栏，现场演示典型返工与认知债务场景。",
  },
  {
    duration: "半天工程实战工作坊",
    fit: "研发骨干 / TL",
    scope: "结合团队真实仓库片段现场装配 Rules、MCP 审计清单与 DoD 验证命令，直接带走可提交 PR 模板。",
  },
  {
    duration: "4 周团队陪跑试点",
    fit: "10–30 人研发或高校实验室",
    scope: "按业务里程碑分班带教，人工审校团队 PR 规则、长程 Harness 配置与运行时知识库安全验收。",
  },
  {
    duration: "全套教研备课包授权",
    fit: "内部技术学院 / 高校课程",
    scope: "包含 14 模块 4 种可组合课表、教师逐单元讲义、认知迷雾观测台与实验评分标准一键导出。",
  },
];

export default function TeamsLandingPage({
  onNavigatePage,
  onEnterWorkspace,
  onEnterProjects,
  onEnterSlides,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: TeamsLandingPageProps) {
  const { session } = useAuth();
  const metrics = getPublicCourseMetrics();
  const hasPaidAccess = Boolean(session?.hasPaidAccess);
  const [activeTrackTab, setActiveTrackTab] = useState<"track_02" | "track_03">("track_03");
  const expertTrack = serializePublicTrackSyllabus("track_02_expert_creator");
  const proTrack = serializePublicTrackSyllabus("track_03_pro_enterprise");
  const currentTrack = activeTrackTab === "track_02" ? expertTrack : proTrack;

  const [inqName, setInqName] = useState("");
  const [inqContact, setInqContact] = useState("");
  const [inqOrg, setInqOrg] = useState("");
  const [inqType, setInqType] = useState<"enterprise" | "school">("enterprise");
  const [inqMessage, setInqMessage] = useState("");
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqStatus, setInqStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqStatus(null);
    setInqSubmitting(true);
    try {
      await submitInquiry({
        name: inqName,
        contact: inqContact,
        organization: inqOrg || "企业研发 / 高校团队",
        inquiryType: inqType,
        message: `[团队内训专页] ${inqMessage}`,
      });
      setInqStatus({
        ok: true,
        text: "团队试点需求已进入教务跟进队列，将在 1 个工作日内联系并安排诊断沟通。",
      });
      setInqName("");
      setInqContact("");
      setInqOrg("");
      setInqMessage("");
    } catch (err) {
      setInqStatus({
        ok: false,
        text: err instanceof Error ? err.message : "提交失败，请检查填写内容后重试。",
      });
    } finally {
      setInqSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-sky-100 selection:text-sky-900">
      <WebsiteNavbar
        currentPage="teams"
        hasPaidAccess={hasPaidAccess}
        onNavigatePage={onNavigatePage}
        onEnterWorkspace={onEnterWorkspace}
        onEnterProjects={onEnterProjects}
        onOpenBilling={onOpenBilling}
        onOpenCohortPanel={onOpenCohortPanel}
        onOpenInstructorCockpit={onOpenInstructorCockpit}
        onOpenAdminConsole={onOpenAdminConsole}
      />

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-[#F8FAFC] cyber-grid">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-18 space-y-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTrackTab("track_02")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                activeTrackTab === "track_02"
                  ? "bg-violet-700 text-white border-violet-700 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              产品线二 · 非技术专家与创作者专场（全程零代码）
            </button>
            <button
              type="button"
              onClick={() => setActiveTrackTab("track_03")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                activeTrackTab === "track_03"
                  ? "bg-sky-700 text-white border-sky-700 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              产品线三 · 高阶创造者与企业研发专场（U01–U09 拆弹实战）
            </button>
          </div>

          <div className="space-y-4 max-w-3xl">
            <div className="text-xs font-mono font-semibold text-violet-700 tracking-wide">
              {activeTrackTab === "track_02"
                ? "CODING EVERYTHING · 非技术专家与创作者线 · 全程零代码四项低摩擦动作"
                : "CODING EVERYTHING · 高阶创造者与企业研发线 · 生产级控制面与换代拆弹实战"}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] [text-wrap:balance]">
              {activeTrackTab === "track_02" ? (
                <>
                  全程零代码、无需编程：
                  <span className="text-violet-700">把行业红线立成 AI 越不过去的护栏</span>
                </>
              ) : (
                <>
                  15 分钟跳过低龄玩具，直入生产底座：
                  <span className="text-sky-700">八项控制台、三层隔离与换代拆弹</span>
                </>
              )}
            </h1>
            <p className="text-[15px] sm:text-base text-slate-700 leading-[1.75] max-w-2xl">
              {activeTrackTab === "track_02"
                ? "面向非技术产品经理、业务骨干、运营合规、人文社科研究者与长篇作者。用只读定稿/建议物理隔离、高信噪比个人外脑、人工审批断点与一键多模型并排盲测，把专业判断权和拍板权牢牢握回手里。"
                : "面向视频与数字内容工坊、数据分析与量化研究者、独立开发者及企业研发团队。用轻量代码搭建全量八项控制台、实施底盘/拐杖/路由三层物理隔离，并在历史遗留拆弹包 A/B 上现场验证模型换代减法红利。"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {currentTrack.modules.map((mod) => (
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
                  进入工作台实操 →
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs shadow-sm">
            <div>
              <div className="font-mono text-[11px] font-semibold text-sky-700">唯一过程产出</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {currentTrack.assessment.processArtifactTitle}
              </div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                {currentTrack.assessment.processArtifactSummary}
              </p>
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold text-sky-700">当堂硬门</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {currentTrack.assessment.inClassGateTitle}
              </div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                {currentTrack.assessment.inClassGateSummary}
              </p>
            </div>
            <div>
              <div className="font-mono text-[11px] font-semibold text-sky-700">延迟稳态硬门</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {currentTrack.assessment.delayedGateTitle}
              </div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                {currentTrack.assessment.delayedGateSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#teams-inquiry"
              className="px-5 py-3 rounded-xl bg-sky-700 text-white font-semibold text-sm hover:bg-sky-800 transition-colors inline-flex items-center gap-2 shadow-sm"
            >
              <span>预约团队 / 数字创变者项目营诊断</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => (onEnterProjects ? onEnterProjects() : onEnterWorkspace("m4"))}
              className="px-5 py-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-sm font-semibold text-emerald-800 inline-flex items-center gap-2 cursor-pointer"
            >
              <FolderGit2 className="w-4 h-4" />
              <span>打开 Starter Kit 项目台</span>
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("m4")}
              className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 cursor-pointer"
            >
              进入 M4 规则工作台
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="px-3 py-3 rounded-xl text-xs font-mono text-slate-600 hover:text-sky-700 cursor-pointer"
            >
              返回项目学院主页 →
            </button>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-200 max-w-3xl">
            <div>
              <dt className="text-[11px] font-mono text-slate-500">研发基线模块</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 tabular-nums mt-0.5">
                {metrics.moduleCount} 模块 · {metrics.labCount} 沙盘
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">团队默认免修入门</dt>
              <dd className="text-lg font-bold font-mono text-sky-700 mt-0.5">
                直切 M2/M4/M8/M12
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">安全审计底线</dt>
              <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5">
                ACL + Dual Eval
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-mono text-slate-500">交付形态</dt>
              <dd className="text-lg font-bold font-mono text-emerald-700 mt-0.5">
                内训 / 工作坊 / 陪跑
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Core Team Capabilities */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-mono font-semibold text-sky-700">TEAM ENGINEERING HARNESS</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            企业与高校实验室落地 AI Coding 的四项关键基础设施
          </h2>
          <p className="text-sm text-slate-600">
            以“首次通过率、返工率、MTTV（平均验证时间）”替代“AI 生成代码行数”等虚荣指标。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TEAM_CAPABILITIES.map((cap) => (
            <article
              key={cap.code}
              className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2.5 shadow-sm"
            >
              <div className="text-xs font-mono font-semibold text-sky-700">{cap.code}</div>
              <h3 className="text-lg font-bold text-slate-900">{cap.title}</h3>
              <p className="text-[13.5px] sm:text-sm text-slate-700 leading-[1.65]">{cap.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 4 Flexible Delivery Modes */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono font-semibold text-violet-700">FLEXIBLE DELIVERY MODES</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              四种团队授课与交付编排，按节奏和人员规模组合
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {DELIVERY_MODES.map((mode) => (
              <div
                key={mode.duration}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-xs font-mono font-semibold text-sky-700 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{mode.fit}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{mode.duration}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{mode.scope}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Case Studies & Security Boundary */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-sm">
            <div className="text-xs font-mono font-semibold text-sky-700">
              TEAM CASE · ECE-Brain-Meeting 科研团队工作流
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              跨人员复用 .cursor/rules 与结构化实验室会议知识包
            </h3>
            <p className="text-[13.5px] sm:text-sm text-slate-700 leading-[1.65]">
              将科研组会记录、文献摘要与实验脚本规范收口为仓库内共享规则，避免新成员入组重复踩坑，同时规定敏感科研未发表数据不得进入外部模型上下文。
            </p>
          </article>

          <article className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-sm">
            <div className="text-xs font-mono font-semibold text-violet-700">
              COMPLIANCE CASE · 医疗公司 GEO 知识库隔离
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Pre-filter 元数据鉴权 + 来源可溯引用，严控幻觉输出
            </h3>
            <p className="text-[13.5px] sm:text-sm text-slate-700 leading-[1.65]">
              先按租户和角色在检索前拦截越权文档，再强制生成结果绑定原始章节出处与过期淘汰标识（Tombstone），高风险文案全部挂起等待合规专员复核。
            </p>
          </article>
        </div>

        <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-slate-700">
                <div className="font-semibold text-slate-900">
                  数字创变者试点与企业内训边界说明（不承诺直接上线或指标担保）
                </div>
                <p>
                  {GEO_EVIDENCE_LAB_DISCLAIMER} 内训与数字创变者项目营重点交付“监测/知识库/审核工作流可演示原型、静态审计与 Eval 报告及 handoff.md 接管清单”，企业核心生产架构与真实密钥始终由客户团队自主掌控。
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 font-semibold shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              <span>仅使用脱敏或公开授权数据</span>
            </div>
          </div>
        </div>
      </section>

      {/* Lead Inquiry Form */}
      <section id="teams-inquiry" className="border-t border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
          <div className="space-y-2 text-center">
            <div className="text-xs font-mono font-semibold text-sky-700">
              ENTERPRISE &amp; UNIVERSITY PILOT
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              预约企业内训方案沟通，或高校实验室课程试点
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              请简述团队人数、当前主要技术栈以及希望优先治理的研发环节。
            </p>
          </div>

          <form
            onSubmit={handleInquirySubmit}
            className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4 text-xs shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">联系人姓名 *</label>
                <input
                  type="text"
                  required
                  value={inqName}
                  onChange={(e) => setInqName(e.target.value)}
                  placeholder="例如：李架构师 / 周主任"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">工作邮箱或微信 *</label>
                <input
                  type="text"
                  required
                  value={inqContact}
                  onChange={(e) => setInqContact(e.target.value)}
                  placeholder="lead@company.com"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-slate-800 font-medium">合作形态</label>
                <select
                  value={inqType}
                  onChange={(e) => setInqType(e.target.value as "enterprise" | "school")}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  <option value="enterprise">企业研发团队内训 / 陪跑</option>
                  <option value="school">高校实验室 / 课程建设合作</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">企业 / 高校院系名称 *</label>
              <input
                type="text"
                required
                value={inqOrg}
                onChange={(e) => setInqOrg(e.target.value)}
                placeholder="例如：XX 科技研发中心 / XX 大学软件学院"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">团队规模与试点诉求 *</label>
              <textarea
                rows={3}
                required
                value={inqMessage}
                onChange={(e) => setInqMessage(e.target.value)}
                placeholder="例如：20 人全栈研发团队，希望统一 Cursor Rules、MCP 权限管控和 PR 自动化审校流程..."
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
                <span>{inqSubmitting ? "提交中..." : "提交团队沟通意向"}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-slate-900 font-semibold">
              Coding Everything 项目学院 · 数字创变者、团队内训与高校试点专页
            </div>
            <div>{M13_GOV_SIMULATION_DISCLAIMER}</div>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.history.pushState(null, "", "/courses?audience=pro-team");
                }
                onNavigatePage("courses");
              }}
              className="hover:text-sky-700 cursor-pointer"
            >
              团队与高阶课程 (/courses)
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("home")}
              className="hover:text-sky-700 cursor-pointer"
            >
              个人学习主页
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage("teens")}
              className="hover:text-sky-700 cursor-pointer"
            >
              青少年专题页
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="hover:text-sky-700 cursor-pointer"
            >
              进入学习工作台
            </button>
            <button
              type="button"
              onClick={() => onEnterSlides("m1")}
              className="hover:text-sky-700 cursor-pointer"
            >
              课件演示模式
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
