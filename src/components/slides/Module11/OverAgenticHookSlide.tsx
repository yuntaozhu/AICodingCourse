import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";

export default function OverAgenticHookSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M11"
      eyebrow="HOOK · 过度 Agent"
      title="3 步路由硬上多轮 ReAct：延迟与费用雪崩"
      lead="本可确定性 if/else 的工单路由，却上多轮工具循环——黑盒变深，人更难看清过程。"
      compare={{
        leftTitle: "过度 Agent",
        leftBody: "每步调用模型+工具；无预算；失败靠「再想想」。",
        rightTitle: "选型阶梯",
        rightBody: "能 Workflow / 单次调用就不上多 Agent；复杂处才开 ReAct，并配 HITL。",
      }}
      visual={
        <SlideRoughSketch
          title="3 步确定性路由 vs 无预算多轮 ReAct"
          width={520}
          height={210}
          boxes={[
            { x: 16, y: 20, w: 140, h: 64, label: "if/else 路由", sub: "1 次调用 · 120ms", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
            { x: 185, y: 20, w: 145, h: 64, label: "多轮 ReAct", sub: "8 轮思考 · 14s", stroke: "#fb7185", fill: "rgba(251,113,133,0.12)" },
            { x: 358, y: 20, w: 146, h: 64, label: "预算熔断", sub: "maxSteps + HITL", stroke: "#38bdf8", fill: "rgba(56,189,248,0.12)" },
            { x: 16, y: 118, w: 488, h: 68, label: "选型铁律：能用确定性规则解决的，绝不交给自由循环", sub: "延迟 ×10 · Token 费用 ×12 · 排错黑盒化", stroke: "#fbbf24", fill: "rgba(251,191,36,0.08)" },
          ]}
          arrows={[
            { x1: 156, y1: 52, x2: 185, y2: 52, stroke: "#fb7185" },
            { x1: 330, y1: 52, x2: 358, y2: 52, stroke: "#38bdf8" },
          ]}
        />
      }
      callout="人拍板：该不该上 Agent。蓝图≠已上线系统。"
      calloutTone="danger"
      gates={["intent", "decide"]}
      verifyHint="路由表用确定性测试覆盖"
      humanDecide="Agent 边界"
      footer="→ Workflow vs Agent"
    />
  );
}
