import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideHeatGrid from "@/components/slides/common/SlideHeatGrid";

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
      visual={
        <SlideHeatGrid
          title="No-Go 审签红黄绿状态表"
          scheme="status"
          height={185}
          cells={[
            { row: "红队越权", col: "沙盘", value: 2, label: "通过" },
            { row: "红队越权", col: "生产", value: 0, label: "缺演练→No-Go" },
            { row: "HITL 闸门", col: "沙盘", value: 2, label: "已配" },
            { row: "HITL 闸门", col: "生产", value: 1, label: "待签字" },
            { row: "免责声明", col: "沙盘", value: 2, label: "已展示" },
            { row: "免责声明", col: "生产", value: 2, label: "已锁定" },
          ]}
        />
      }
      callout="Coding Everything：黑盒放进来你依然管得住——管得住的前提是有人能 No-Go。"
      calloutTone="warn"
      gates={["decide", "trace"]}
      verifyHint="签收页含免责声明与 No-Go 列表"
      humanDecide="治理放行签字"
      footer="→ LoopStudio"
    />
  );
}
