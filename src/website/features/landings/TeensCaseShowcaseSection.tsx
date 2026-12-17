import { ExternalLink } from "lucide-react";
import {
  CASE_COMPARISON_ROWS,
  STUDENT_CASES,
} from "@/website/data/teensLandingData";

/** 5 student & adapted showcase cases plus comparison matrix for TeensLandingPage. */
export default function TeensCaseShowcaseSection() {
  return (
    <section id="teens-cases" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <div className="text-xs font-mono font-semibold text-sky-700">同龄榜样与中学生场景实战</div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
          看看中学生怎样用「造物台」做出真正有用的软件与竞赛作品
        </h2>
        <p className="text-[15px] text-slate-600 leading-[1.7]">
          涵盖国际数模竞赛、个人长篇创作、家族医疗业务、校园社团协作与文科哲学思辨 5 个案例。前 3 项源自真实学生交付归档，后 2 项明确标注为基于真实开源或在线原型的中学教学化改编。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {STUDENT_CASES.map((item) => (
          <article
            key={item.id}
            className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4 flex flex-col justify-between shadow-sm"
          >
            <div className="space-y-3">
              <div className="text-xs font-mono text-slate-500 flex flex-wrap items-center gap-2">
                <span className="text-sky-700 font-semibold">{item.badge}</span>
                <span aria-hidden="true">·</span>
                <span>{item.meta}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.title}</h3>
              <p className="text-[13.5px] text-slate-700 leading-[1.65]">{item.summary}</p>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="text-emerald-700 font-semibold">核心收获：{item.takeaway}</div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 font-mono text-[11px]">
                <span>{item.sourceNote}</span>
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-700 font-semibold hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>{item.linkLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Case 5 Full-Width Spotlight */}
      <article className="p-6 rounded-2xl border border-violet-200 bg-violet-50/60 space-y-3">
        <div className="text-xs font-mono text-slate-600 flex flex-wrap items-center gap-2">
          <span className="text-violet-700 font-semibold">案例 05 · 文科与哲学破圈改编</span>
          <span aria-hidden="true">·</span>
          <span>哲学思辨与分析系统 · 基于在线原型 哲学研究平台 教学化改编</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          文科生与哲学爱好者的破圈之作：把“概念论证逻辑”翻译成专属《哲学思辨与分析系统》
        </h3>
        <p className="text-[13.5px] sm:text-sm text-slate-700 leading-[1.7]">
          很多喜欢哲学、历史、语文思辨或辩论赛的同学以为“编程只是理科生的事”。参考《哲学研究平台》做文科教学适配后，同学不必死啃代码教材。只需把“概念界定 → 核心论点 → 反驳路径 → 原始出处”写成规格清单，就能在 AI Studio 搭出思辨地图。这说明逻辑梳理力本身就是驾驭 AI 的优势。
        </p>
        <div className="pt-3 border-t border-violet-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-violet-800">
            来源说明：基于真实在线原型《哲学研究平台》面向中学文史哲场景教学化呈现
          </span>
          <a
            href="https://ai.studio/apps/a6c24574-db81-4286-b826-23275c939f2e"
            target="_blank"
            rel="noreferrer"
            className="text-sky-700 font-semibold hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>参考在线原型：哲学研究平台</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </article>

      {/* 5-Case Summary Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">五大青春实战案例对比一览</h3>
          <span className="text-[11px] font-mono text-slate-500">
            真实交付归档（1–3）与教学化原型改编（4–5）明确区分
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-mono">
                <th className="py-3 px-4 font-semibold">学生案例</th>
                <th className="py-3 px-4 font-semibold">起点与来源属性</th>
                <th className="py-3 px-4 font-semibold">做出了什么作品</th>
                <th className="py-3 px-4 font-semibold">核心成长收获</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {CASE_COMPARISON_ROWS.map((row) => (
                <tr key={row.name} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">{row.name}</td>
                  <td className="py-3 px-4">{row.origin}</td>
                  <td className="py-3 px-4 text-slate-800">{row.deliverable}</td>
                  <td className="py-3 px-4 text-emerald-700 font-medium">{row.growth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
