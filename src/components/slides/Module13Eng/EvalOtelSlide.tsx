import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";

export default function EvalOtelSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Eng"
      eyebrow="CONTRACT · Dual Eval · Replay · 签名链"
      title="双层 Eval、轨迹 Replay 与 Ed25519 审计链"
      compare={{
        leftTitle: "仅看聊天观感",
        leftBody: "三条正向 Demo 全绿 ≠ 红队/越权/过期条款覆盖。",
        rightTitle: "双层验真",
        rightBody: "检索指标 + 端到端忠实度；失败轨迹可 Replay；关键记录哈希链签名。",
      }}
      visual={
        <SlideEvidenceChart
          title="双层 Eval 与红队拦截率对比（%）"
          unit="%"
          data={[
            { label: "双层 Eval 越权拦截", value: 98, group: "positive" },
            { label: "检索召回忠实度", value: 94, group: "neutral" },
            { label: "仅看 Demo 实际拦截", value: 22, group: "negative" },
          ]}
        />
      }
      gates={["verify", "trace"]}
      verifyHint="promptfoo 或等价评测 exit 0"
      humanDecide="No-Go 阈值"
      footer="→ OIDC 与混沌降级"
    />
  );
}
