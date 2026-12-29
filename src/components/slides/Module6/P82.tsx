import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P82() {
  return (
    <Slide backgroundColor="#020205" notes="M6 第 2 页：用实证数据对比同对话自写自审 vs 独立上下文评审。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="async_worker" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          Module 6 · 第 2 幕 · 前沿议题
        </div>
        <h2 className={slideType.title}>
          为什么让同一个对话“自写自审”，几乎等于没审？
        </h2>

        <SlideEvidenceChart
          title="高危越权与竞态缺陷检出率对比"
          subtitle="同上下文延续作者假设盲区，独立无历史上下文只盯 Diff 与安全契约"
          unit="%"
          height={155}
          data={[
            { label: "同对话顺手自查（受作者偏见拖累）", value: 24, group: "negative" },
            { label: "独立评审上下文（Fresh Context Review）", value: 86, group: "positive" },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className={`${slideLayout.card} border-rose-500/35 p-3.5`}>
            <div className="font-mono text-rose-300 font-semibold">同对话自审盲区</div>
            <p className="text-slate-200 mt-1">模型记得自己刚才为何省掉校验，会自动替自己圆场。</p>
          </div>
          <div className={`${slideLayout.card} border-emerald-500/35 p-3.5`}>
            <div className="font-mono text-emerald-300 font-semibold">独立后台评审官</div>
            <p className="text-slate-200 mt-1">只看代码 Diff 与安全红线，像挑剔审计员一样专找破绽。</p>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
