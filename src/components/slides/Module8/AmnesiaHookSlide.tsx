import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function AmnesiaHookSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M8"
      eyebrow="HOOK · 第 15 轮失忆"
      title="长对话删掉 Markdown 待办：无状态机的 Agent"
      lead="上下文腐烂后模型「总结」时删掉未完成项——闸④追踪断裂，人失去理解。"
      compare={{
        leftTitle: "只靠聊天待办",
        leftBody: "待办活在对话里；压缩/换会话即丢失。",
        rightTitle: "Harness 外置状态",
        rightBody: "feature_list.json / 仓库工单为真源；会话只读快照。",
      }}
      calloutTone="danger"
      callout="人拍板：状态真源在仓库。验真：换会话后待办仍在。"
      gates={["trace", "intent"]}
      verifyHint="新会话仍能列出未完成项"
      humanDecide="状态真源位置"
      footer="→ 五类 Harness"
    />
  );
}
