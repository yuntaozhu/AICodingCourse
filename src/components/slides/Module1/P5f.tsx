import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P5f() {
  return (
    <Slide backgroundColor="#020205" notes="案例 02 第 6 幕：极值实测通过率对比与学科改装。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="self_healing_test" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          案例 02 · 第 6 幕 · 60 秒极值实测与学科衔接
        </div>
        <h2 className={slideType.title}>任意拖动极值全绿通过，直接衔接数理与 HiMCM 实战</h2>

        <SlideEvidenceChart
          title="100 组极端参数压力测试通过率对比"
          unit="%"
          height={145}
          data={[
            { label: "加边界断言前（网页直出公式）", value: 42, group: "negative" },
            { label: "加边界断言 + 自愈修复后", value: 100, group: "positive" },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className={`${slideLayout.card} border-cyan-500/35 p-3.5`}>
            <div className="font-mono text-cyan-300 font-semibold">课后改装推荐</div>
            <p className="text-slate-200 mt-1">换成“复利 vs 通胀黑天鹅回撤”或“神经网络学习率震荡实验”。</p>
          </div>
          <div className={`${slideLayout.card} border-emerald-500/35 p-3.5`}>
            <div className="font-mono text-emerald-300 font-semibold">后续课程衔接</div>
            <p className="text-slate-200 mt-1">在 **M5 / M10** 与《少年全学科造物》《HiMCM 数模》深入。</p>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
