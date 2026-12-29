import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P92() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 2 页：戳破千行代码数幻觉，用返工率与 MTTV 算真账。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="mttv_metric" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          Module 7 · 第 2 幕 · 戳破虚荣指标
        </div>
        <h2 className={slideType.title}>
          一天生成 3000 行代码却改崩项目？看懂真实算力账本
        </h2>

        <SlideEvidenceChart
          title="无规则盲改 vs 拆层小切片开发真实耗时对比（分钟）"
          subtitle="METR 2025 证实：缺边界门禁会因后期返工反而多花 19% 以上时间"
          unit="m"
          height={155}
          data={[
            { label: "单文件盲改 15 轮（返工泥潭）", value: 120, group: "negative" },
            { label: "先拆四层 + 5 条回归测试", value: 25, group: "positive" },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {[
            { k: "真指标 01", t: "首次通过率", d: "改完一次直接过单测的比例，而不是代码行数。" },
            { k: "真指标 02", t: "返工耗时 (MTTV)", d: "从发现报错到彻底修绿的分钟数。" },
            { k: "真指标 03", t: "回滚半径", d: "单轮改动涉及几个文件，改崩能否 1 秒退回。" },
          ].map((m) => (
            <div key={m.k} className={`${slideLayout.card} border-cyan-500/30 p-3`}>
              <div className="font-mono text-cyan-300">{m.k}</div>
              <div className="font-bold text-white mt-0.5">{m.t}</div>
              <p className="text-slate-300 mt-1">{m.d}</p>
            </div>
          ))}
        </div>
      </SlideShell>
    </Slide>
  );
}
