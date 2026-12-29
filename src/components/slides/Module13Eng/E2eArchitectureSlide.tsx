import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";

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
      visual={
        <SlideRoughSketch
          title="四层生产控制面（慢变量底盘 vs 快变量拐杖）"
          width={520}
          height={210}
          boxes={[
            { x: 16, y: 20, w: 112, h: 66, label: "1. 规格契约", sub: "Zod / RLS", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
            { x: 142, y: 20, w: 112, h: 66, label: "2. Harness", sub: "熔断 / 交接", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
            { x: 268, y: 20, w: 112, h: 66, label: "3. 运行时 KB", sub: "预过滤 / 溯源", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
            { x: 394, y: 20, w: 110, h: 66, label: "4. 双层 Eval", sub: "测功机门禁", stroke: "#fbbf24", fill: "rgba(251,191,36,0.12)" },
            { x: 16, y: 120, w: 488, h: 64, label: "慢变量底盘锁死权限与审计 · 拐杖随模型换代做减法", sub: "路由与费用上限外置配置", stroke: "#64748b", fill: "rgba(100,116,139,0.12)" },
          ]}
          arrows={[
            { x1: 128, y1: 53, x2: 142, y2: 53, stroke: "#22d3ee" },
            { x1: 254, y1: 53, x2: 268, y2: 53, stroke: "#a855f7" },
            { x1: 380, y1: 53, x2: 394, y2: 53, stroke: "#34d399" },
          ]}
        />
      }
      callout="不锁思考路径：新模型通过双半区测功机后，删除过时拆步拐杖。"
      calloutTone="good"
      gates={["intent", "trace"]}
      verifyHint="架构图标注快慢变量分层"
      humanDecide="哪些规则进底盘 vs 拐杖"
      footer="外脑：capstone-e2e-architecture.md"
    />
  );
}
