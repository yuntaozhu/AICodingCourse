import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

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
      callout="执行介质跃迁（终端/浏览器）时，底盘须含快照与一键回滚声明。"
      calloutTone="warn"
      gates={["trace", "decide"]}
      verifyHint="handoff 卡字段齐全且入库"
      humanDecide="会话切换是否允许 Agent 自决"
      footer="→ LoopStudio 迁移页"
    />
  );
}
