import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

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
      bullets={[
        "可跑：promptfoo eval / 本地评测集 exit code。",
        "OTEL 追踪工具调用与租户上下文（闸④）。",
        "人拍板：何种失败必须 No-Go。",
      ]}
      gates={["verify", "trace"]}
      verifyHint="promptfoo 或等价评测 exit 0"
      humanDecide="No-Go 阈值"
      footer="→ OIDC 与混沌降级"
    />
  );
}
