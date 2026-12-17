import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import blackboxGatesImgJpg from "@/assets/images/blackbox_gates_blueprint.jpg";
import blackboxGatesImgWebp from "@/assets/images/blackbox_gates_blueprint.webp";
import { CASE_STUDY_RECORDS, MATURITY_BADGE_MAP } from "@/data/caseStudies";
import { PHILOSOPHY_PILLARS } from "@/website/data/homeLandingData";
import {
  CompoundingCurveSvg,
  DirectVsWrapperSvg,
  FourGatesFlowSvg,
  PillarTriangleSvg,
} from "@/website/shared/visuals/HomeVisualDiagrams";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface HomePhilosophyAndBenchmarksSectionProps {
  moduleCount: number;
  onNavigatePage: (page: import("@/website/shell/routeRegistry").WebsitePageRoute) => void;
  onEnterCaseStudio?: (caseId: string) => void;
}

/** Course philosophy (4 pillars + blueprint) and 4 real-world benchmarks for OfficialHomePage. */
export default function HomePhilosophyAndBenchmarksSection({
  moduleCount,
  onNavigatePage,
  onEnterCaseStudio,
}: HomePhilosophyAndBenchmarksSectionProps) {
  const featuredCases = useMemo(() => {
    const order = ["himcm", "coding-video", "quant-control-lab", "indigo-mind"];
    const picked = order
      .map((id) => CASE_STUDY_RECORDS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return picked.length >= 4 ? picked : CASE_STUDY_RECORDS.slice(0, 4);
  }, []);

  return (
    <>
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
              <picture>
                <source srcSet={blackboxGatesImgWebp} type="image/webp" />
                <img
                  src={blackboxGatesImgJpg}
                  alt="黑盒外部四道人机交接闸门示意图"
                  width={1344}
                  height={756}
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  className="w-full h-32 sm:h-36 object-cover"
                />
              </picture>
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
              <span>查看全部 6 大功能区 · 12 门专题课程与 {moduleCount} 模块大纲 (/courses)</span>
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
    </>
  );
}
