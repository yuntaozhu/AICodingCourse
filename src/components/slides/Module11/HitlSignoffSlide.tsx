import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";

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
      visual={
        <SlideLayerStack
          title="agent-blueprint-signoff.md 签收五字段"
          layers={[
            { tag: "01", title: "Scope 与权限边界", description: "写明允许调用的工具集合与禁止触碰的目录/表", accent: "cyan" },
            { tag: "02", title: "红线与 HITL 挂起点", description: "付款、删库、对外发送必须暂停等人点确认", accent: "amber" },
            { tag: "03", title: "评测集 + No-Go 条件 + 负责人", description: "未达阈值自动熔断，签收人实名落盘", accent: "emerald" },
          ]}
        />
      }
      callout="外脑写回：agent-blueprint-signoff.md"
      calloutTone="good"
      gates={["decide", "trace"]}
      verifyHint="签收表五字段齐全"
      humanDecide="蓝图放行签字"
      footer="→ LoopStudio"
    />
  );
}
