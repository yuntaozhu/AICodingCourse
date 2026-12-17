import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function SignoffReverseSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Gov"
      eyebrow="REVERSE · No-Go 与边界声明"
      title="驳回权与模拟评审诚实边界"
      bullets={[
        "No-Go：红队失败、无 HITL、无签名边界 → 不得宣传「已治理达标」。",
        "课堂 Lab 20 为预制轨迹评审，须展示免责声明。",
        "写回外脑：gov-signoff-boundary.md",
      ]}
      callout="Coding Everything：黑盒放进来你依然管得住——管得住的前提是有人能 No-Go。"
      calloutTone="warn"
      gates={["decide", "trace"]}
      verifyHint="签收页含免责声明与 No-Go 列表"
      humanDecide="治理放行签字"
      footer="→ LoopStudio"
    />
  );
}
