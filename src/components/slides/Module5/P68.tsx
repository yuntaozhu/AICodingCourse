import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P68() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 3 页：跨境汇率与阶梯抽成结算引擎的 4 条铁律。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="deterministic_gate" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          Module 5 · 第 3 幕 · 案例架构规格
        </div>
        <h2 className={slideType.title}>跨境多币种与阶梯抽成结算引擎：4 条金融铁律</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7">
            <SlideRoughSketch
              title="settlement-engine/ 计算与守恒流"
              boxes={[
                { x: 14, y: 74, w: 112, h: 68, label: "多币种订单", sub: "USD/EUR/JPY", stroke: "#38bdf8", fill: "rgba(56,189,248,0.16)" },
                { x: 162, y: 74, w: 128, h: 68, label: "整数分算子", sub: "余分归首单", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 326, y: 24, w: 145, h: 64, label: "阶梯抽成+退款", sub: "余额严禁为负", stroke: "#a78bfa", fill: "rgba(167,139,250,0.16)" },
                { x: 326, y: 124, w: 145, h: 64, label: "对账守恒断言", sub: "Sum == TotalCents", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
              ]}
              arrows={[
                { x1: 128, y1: 108, x2: 160, y2: 108 },
                { x1: 292, y1: 96, x2: 324, y2: 56 },
                { x1: 292, y1: 120, x2: 324, y2: 156, stroke: "#34d399" },
              ]}
            />
          </div>
          <div className="lg:col-span-5 space-y-2 text-xs">
            {[
              "1. 全程使用整数“分”运算，杜绝浮点精度丢失。",
              "2. 分摊余数归属首单，保证 Sum === TotalCents。",
              "3. 部分/全额退单重算阶梯抽成，退款不超实付。",
              "4. 非法币种或负数金额直接抛错，严禁静默兜底。",
            ].map((line) => (
              <div key={line} className={`${slideLayout.card} border-white/15 p-3 text-slate-200`}>
                {line}
              </div>
            ))}
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
