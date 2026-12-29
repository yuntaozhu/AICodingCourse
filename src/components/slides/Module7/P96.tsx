import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P96() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 8 页：把本次抢救经验提炼成跨项目复用资产包，并用耗时柱状图直观展示复利效应。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="rule_compounding" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          Module 7 · 第 8 幕 · 跨项目复利飞轮
        </div>
        <h2 className={slideType.title}>带走可复用 10 次的三件套资产，下个项目提速 3 倍</h2>

        <SlideFlowDiagram
          steps={[
            { step: "资产 01", title: "四层目录模板", detail: "ui / router / storage / tests 开局就分家。", accent: "cyan" },
            { step: "资产 02", title: "超时降级纯函数", detail: "单个模型报错不拖垮全局，自动返回降级态。", accent: "purple" },
            { step: "资产 03", title: "发版前门禁脚本", detail: "tsc + 回归测试 + build 一键绿灯再部署。", accent: "emerald" },
          ]}
        />

        <SlideEvidenceChart
          title="同一套四层资产复用后，上线新产品平均耗时（小时）"
          unit="h"
          height={135}
          data={[
            { label: "第 1 个项目从零摸索（无资产）", value: 18, group: "negative" },
            { label: "第 3 个项目直接复用三件套", value: 4, group: "positive" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
