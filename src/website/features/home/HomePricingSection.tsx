import { ArrowRight, Layers } from "lucide-react";
import { PersonaStepStripSvg } from "@/website/shared/visuals/HomeVisualDiagrams";
import { PERSONA_JOURNEYS } from "@/website/data/homeLandingData";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface HomePricingSectionProps {
  moduleCount: number;
  hasPaidAccess: boolean;
  /** Signed-in users get cloud-sync copy; guests get "local trial" copy. */
  isLoggedIn?: boolean;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onOpenBilling: () => void;
}

export default function HomePricingSection({
  moduleCount,
  hasPaidAccess,
  isLoggedIn = false,
  onNavigatePage,
  onEnterWorkspace,
  onOpenBilling,
}: HomePricingSectionProps) {
  return (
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
            <span>查看全部 {moduleCount} 模块与案例索引</span>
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
                {isLoggedIn
                  ? "第 1 课进度与笔记已自动同步到你的云端知识库，随时接着学。"
                  : "无需登录即可在本机体验第 1 课完整单元与交互实验场（进度仅存本浏览器），登录后同步云端。"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {isLoggedIn ? "继续第 1 课" : "免费体验第 1 课（本机）"}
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
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="w-full py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold text-center transition-colors cursor-pointer"
            >
              前往案例库提交我的项目 →
            </button>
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
              <button
                type="button"
                onClick={() => onNavigatePage("cases")}
                className="flex-1 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold text-center transition-colors cursor-pointer"
              >
                团队与校园咨询 →
              </button>
            </div>
          </div>
        </div>
    </div>
  );
}
