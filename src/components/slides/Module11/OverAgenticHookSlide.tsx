import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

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
      callout="人拍板：该不该上 Agent。蓝图≠已上线系统。"
      calloutTone="danger"
      gates={["intent", "decide"]}
      verifyHint="路由表用确定性测试覆盖"
      humanDecide="Agent 边界"
      footer="→ Workflow vs Agent"
    />
  );
}
