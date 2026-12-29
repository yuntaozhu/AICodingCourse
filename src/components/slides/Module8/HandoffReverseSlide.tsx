import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";

export default function HandoffReverseSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M8"
      eyebrow="REVERSE · Handoff 与审计哈希链"
      title="跨会话交接卡：可回放、可追责"
      bullets={[
        "Handoff 卡：目标、已完成、未完成、禁区、下一条验证命令。",
        "关键决策追加哈希链，防事后改口（闸④）。",
        "冷却脱 AI：口述「为何待办不能只活在聊天里」。",
      ]}
      visual={
        <SlideSequenceSteps
          title="跨会话无损交接时序"
          actors={["会话 A", "handoff.md", "审计哈希链", "会话 B"]}
          messages={[
            { from: 0, to: 1, label: "写入目标/禁区/下条命令" },
            { from: 1, to: 2, label: "追加 SHA-256 决策摘要", tone: "good", note: "关键裁决落盘锁定，事后不可篡改" },
            { from: 1, to: 3, label: "新会话启动只读交接卡" },
            { from: 3, to: 2, label: "按同一验证命令续跑", tone: "good", note: "零上下文重述，直接接力通过验收" },
          ]}
        />
      }
      callout="执行介质跃迁（终端/浏览器）时，底盘须含快照与一键回滚声明。"
      calloutTone="warn"
      gates={["trace", "decide"]}
      verifyHint="handoff 卡字段齐全且入库"
      humanDecide="会话切换是否允许 Agent 自决"
      footer="→ LoopStudio 迁移页"
    />
  );
}
