import { ArrowRight, CheckCircle2, Compass, ShieldCheck, XCircle } from "lucide-react";

export interface CollabProcessShowcaseProps {
  activeStageIdx?: number;
  onSelectStage?: (idx: number) => void;
  onEnterWorkspace: (moduleId?: string) => void;
}

const CHAT_ONLY_ITEMS = [
  {
    title: "困在对话框与节点画布里，次次从零重来",
    detail:
      "每次开新窗口手动粘贴背景，或在可视化画布里手绘几十条连线，换个需求或模型就得全部重做。",
  },
  {
    title: "靠嘴求 AI 检查，幻觉与越权防不住",
    detail:
      "模型算错物理公式、编造数据或偷改定稿时，只能用自然语言反复叮嘱，越改越乱还容易被顺滑话术糊弄。",
  },
  {
    title: "对话关掉就归零，个人经验留不下来",
    detail:
      "提示词技巧一换模型就作废，聊天记录散落在各个网页里，越用越依赖，攒不下可带走的知识资产。",
  },
] as const;

const AI_CODING_BRAIN_ITEMS = [
  {
    title: "用 AI Coding 写轻量代码，直接深度调用大模型与工具",
    detail:
      "不再手点按钮或画节点蜘蛛网；让 AI 帮你写出可执行脚本，直接调度大模型 API、渲染引擎与数据处理工具，一次写好、反复复用。",
  },
  {
    title: "用确定性代码给概率模型上锁、验真与熔断",
    detail:
      "把字段契约、数值边界、合规禁词与费用上限写进校验代码；一旦出错或越界，脚本立刻拦截报错并交由人拍板，绝不盲信单次输出。",
  },
  {
    title: "用代码仓库与结构化文件，养出会进化的第二外脑",
    detail:
      "把你的判断、业务规范、一手资料与工具脚本统一存进本地知识库，让多个智能体按规则读取、整理与版本留痕——模型随便换，第二外脑永久归你所有。",
  },
] as const;

const SECOND_BRAIN_STEPS = [
  {
    step: "01",
    tag: "编码规则",
    title: "把经验编码成规则，不再靠嘴重复提醒",
    detail:
      "把零散的写作要求、合规禁词、审美样式或物理公式，写成机器可读的结构化配置与只读定稿边界，从源头杜绝 AI 随心发挥和偷改定稿。",
  },
  {
    step: "02",
    tag: "建高信噪比外脑",
    title: "把资料理成抽屉外脑，不再往对话框塞杂讯",
    detail:
      "主动剥离日常闲聊，按“核心原则 / 权威依据 / 当前任务”分层建抽屉，给过时规矩打废止标记，无精确原始出处强制拒答，让助手越用越懂你的标准。",
  },
  {
    step: "03",
    tag: "一核多用",
    title: "一套外脑，驱动多类真实产出",
    detail:
      "同一套底层方法，向下扎根个人知识库（INDIGO-MIND），向上直接长出可复用的视频流水线（Coding_video）、中学数理建模研究（HiMCM #19243）与零代码长篇创作工作台（AI Novel Studio）。",
  },
] as const;

export default function CollabProcessShowcase({
  onEnterWorkspace,
}: CollabProcessShowcaseProps) {
  return (
    <div className="space-y-8">
      {/* 1. Dual-column direct comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Surface chat / manual clicking */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6 sm:p-7 space-y-5">
          <div className="space-y-1 border-b border-rose-200/70 pb-4">
            <div className="text-[11px] font-mono font-semibold text-rose-700 tracking-wide">
              SURFACE USAGE · 容易随换代贬值的用法
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              把 AI 当一次性聊天工具 / 表面点按钮
            </h3>
          </div>

          <ul className="space-y-4">
            {CHAT_ONLY_ITEMS.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm sm:text-[15px] font-bold text-slate-900">
                    {item.title}
                  </div>
                  <p className="text-xs sm:text-[13.5px] text-slate-600 leading-[1.7]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Coding Everything -> AI Coding + Second Brain */}
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-6 sm:p-7 space-y-5 shadow-sm">
          <div className="space-y-1 border-b border-sky-200/80 pb-4">
            <div className="text-[11px] font-mono font-semibold text-sky-700 tracking-wide">
              CODING EVERYTHING · 跨模型周期增值的底层资产
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              通过 AI Coding 驾驭 AI，构建第二外脑
            </h3>
          </div>

          <ul className="space-y-4">
            {AI_CODING_BRAIN_ITEMS.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm sm:text-[15px] font-bold text-slate-900">
                    {item.title}
                  </div>
                  <p className="text-xs sm:text-[13.5px] text-slate-700 leading-[1.7]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 2. Three-step evolution of a Second Brain */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SECOND_BRAIN_STEPS.map((card) => (
          <article
            key={card.step}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="font-bold text-sky-700">STEP {card.step}</span>
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                {card.tag}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">{card.title}</h3>
            <p className="text-[13px] text-slate-600 leading-[1.7]">{card.detail}</p>
          </article>
        ))}
      </div>

      {/* 3. Concise closing takeaway + dual CTA */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-3xl">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-sm sm:text-[15px] font-medium text-slate-100 leading-relaxed">
            模型每半年都在洗牌；唯有你亲手编码下来的规则、验真标准与第二外脑，永远属于你自己。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onEnterWorkspace("m1")}
            className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>免费体验第 1 课</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href="#custom-project"
            className="px-4 py-2.5 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>定制你的实践路线</span>
          </a>
        </div>
      </div>
    </div>
  );
}
