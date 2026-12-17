import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function E2eArchitectureSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Eng"
      eyebrow="PRINCIPLE · M1–M13 生产控制面"
      title="端到端架构：规格 → Harness → 运行时 KB → Eval"
      bullets={[
        "底盘层：契约、RLS、熔断、日志格式（慢变量）。",
        "拐杖层：拆步提示、少样本（换代必审，可做减法）。",
        "路由层：模型名/超时/费用上限独立配置，禁止硬编码。",
        "四闸齐全：意图权限、脚本验真、HITL、可回放追踪。",
      ]}
      callout="不锁思考路径：新模型通过双半区测功机后，删除过时拆步拐杖。"
      calloutTone="good"
      gates={["intent", "trace"]}
      verifyHint="架构图标注快慢变量分层"
      humanDecide="哪些规则进底盘 vs 拐杖"
      footer="外脑：capstone-e2e-architecture.md"
    />
  );
}
