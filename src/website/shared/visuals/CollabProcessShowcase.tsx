import { ArrowRight, CheckCircle2, Compass, ShieldCheck, XCircle } from "lucide-react";
import secondBrainBlueprintImgJpg from "@/assets/images/second_brain_blueprint.jpg";
import secondBrainBlueprintImgWebp from "@/assets/images/second_brain_blueprint.webp";
import { SecondBrainFlowSvg } from "./HomeVisualDiagrams";

export interface CollabProcessShowcaseProps {
  activeStageIdx?: number;
  onSelectStage?: (idx: number) => void;
  onEnterWorkspace: (moduleId?: string) => void;
}

const CHAT_ONLY_ITEMS = [
  {
    title: "换个模型或窗口就得重来",
    detail: "背景每次重贴，可视化连线换需求就作废。",
  },
  {
    title: "靠嘴叮嘱防不住幻觉与偷改",
    detail: "公式算错、编造出处时，越改越容易被话术带偏。",
  },
  {
    title: "对话关掉就归零，攒不下资产",
    detail: "提示词技巧半年过时，聊天记录散落网页带不走。",
  },
] as const;

const AI_CODING_BRAIN_ITEMS = [
  {
    title: "用轻量代码直调大模型与工具",
    detail: "跳过繁琐点选，一次写成可执行脚本反复复用。",
  },
  {
    title: "用确定性脚本给输出上锁验真",
    detail: "边界、禁词与预算写进校验，越界立刻拦截给人拍板。",
  },
  {
    title: "用本地仓库养出可继承外脑",
    detail: "规范、一手资料与脚本统一留痕，模型随便换。",
  },
] as const;

const SECOND_BRAIN_STEPS = [
  {
    step: "01",
    tag: "编码规则",
    title: "经验写成规则",
    detail: "把禁词、样式与公式写进只读配置，不靠嘴重复提醒。",
  },
  {
    step: "02",
    tag: "抽屉外脑",
    title: "资料分抽屉存",
    detail: "按原则、依据、任务分层隔离，无精确出处强制拒答。",
  },
  {
    step: "03",
    tag: "一核多用",
    title: "一套外脑多处复用",
    detail: "同时驱动知识库、视频工程、数理建模与长篇创作。",
  },
] as const;

export default function CollabProcessShowcase({
  onEnterWorkspace,
}: CollabProcessShowcaseProps) {
  return (
    <div className="space-y-4">
      {/* 1. Visual Blueprint + Dual-Track SVG Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <picture>
            <source srcSet={secondBrainBlueprintImgWebp} type="image/webp" />
            <img
              src={secondBrainBlueprintImgJpg}
              alt="一次性聊天碎片与结构化第二外脑对比工程蓝图"
              width={1344}
              height={756}
              loading="lazy"
              fetchPriority="low"
              decoding="async"
              className="w-full h-36 sm:h-40 object-cover"
            />
          </picture>
        </div>
        <div className="lg:col-span-7">
          <SecondBrainFlowSvg />
        </div>
      </div>

      {/* 2. Compact Dual-Column Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-rose-200/70 pb-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              把 AI 当一次性聊天工具
            </h3>
            <span className="text-[11px] font-mono font-semibold text-rose-700">
              SURFACE USAGE
            </span>
          </div>

          <ul className="space-y-2">
            {CHAT_ONLY_ITEMS.map((item) => (
              <li key={item.title} className="flex items-start gap-2">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-slate-900">{item.title}：</span>
                  <span className="text-slate-600">{item.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-sky-200/80 pb-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              通过 AI Coding 驾驭 AI，建第二外脑
            </h3>
            <span className="text-[11px] font-mono font-semibold text-sky-700">
              CODING EVERYTHING
            </span>
          </div>

          <ul className="space-y-2">
            {AI_CODING_BRAIN_ITEMS.map((item) => (
              <li key={item.title} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-slate-900">{item.title}：</span>
                  <span className="text-slate-700">{item.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. Three-step evolution strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {SECOND_BRAIN_STEPS.map((card) => (
          <article
            key={card.step}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 space-y-1"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="font-bold text-sky-700">STEP {card.step}</span>
              <span className="text-slate-500">{card.tag}</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{card.detail}</p>
          </article>
        ))}
      </div>

      {/* 4. Concise closing takeaway + dual CTA */}
      <div className="rounded-xl border border-slate-200 bg-slate-900 text-white px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 max-w-3xl">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <p className="text-xs sm:text-[13px] font-medium text-slate-100">
            模型每半年洗牌，唯独你编码下来的规则、验真标准与第二外脑归你所有。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onEnterWorkspace("m1")}
            className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>免费体验第 1 课</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href="#custom-project"
            className="px-3.5 py-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>定制实践路线</span>
          </a>
        </div>
      </div>
    </div>
  );
}
