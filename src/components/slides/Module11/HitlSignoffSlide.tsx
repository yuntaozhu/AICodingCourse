import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function HitlSignoffSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M11"
      eyebrow="REVERSE · HITL · EU AI Act Art.14"
      title="人工审批表与蓝图签收：判断主权落纸面"
      bullets={[
        "高风险动作（付款、对外发送、改权限）强制挂起，给人看清单拍板（闸③）。",
        "Parsons / 决策树：先填空式约束，再开放生成。",
        "签收字段：Scope、红线、评测集、No-Go、负责人。",
        "诚实边界：本模块交付是可签收蓝图，不是生产实测背书。",
      ]}
      callout="外脑写回：agent-blueprint-signoff.md"
      calloutTone="good"
      gates={["decide", "trace"]}
      verifyHint="签收表五字段齐全"
      humanDecide="蓝图放行签字"
      footer="→ LoopStudio"
    />
  );
}
