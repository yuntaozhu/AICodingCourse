import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Eng 新增可视化页：前端、接口、知识库、评测、监控五站上线架构总图。
 */
export default function ProdArchSketchSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Eng 新增图 1：一张白板草图串起生产级 AI 产品的五道防线。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m13-eng" activeEntityId="e2e_production_plane" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M13-Eng 图解 · 上线架构总图
        </div>
        <h2 className={slideType.title}>个人 AI 产品进生产：五站控制面缺一不可</h2>

        <SlideRoughSketch
          title="M1–M13 生产级 AI 产品五站控制面"
          width={560}
          height={200}
          boxes={[
            { x: 14, y: 24, w: 96, h: 66, label: "前端 UI", sub: "只做展示", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
            { x: 124, y: 24, w: 96, h: 66, label: "鉴权网关", sub: "OIDC / 熔断", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
            { x: 234, y: 24, w: 96, h: 66, label: "ACL 知识库", sub: "Pre-filter", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
            { x: 344, y: 24, w: 96, h: 66, label: "双层 Eval", sub: "测功机门禁", stroke: "#fbbf24", fill: "rgba(251,191,36,0.12)" },
            { x: 454, y: 24, w: 92, h: 66, label: "OTEL 审计", sub: "事故 Replay", stroke: "#fb7185", fill: "rgba(251,113,133,0.12)" },
            { x: 14, y: 120, w: 532, h: 56, label: "任一环节 exit code ≠ 0 即阻断发布，由人握住回滚与放行权", sub: "慢变量底盘锁定", stroke: "#64748b", fill: "rgba(100,116,139,0.12)" },
          ]}
          arrows={[
            { x1: 110, y1: 57, x2: 124, y2: 57, stroke: "#22d3ee" },
            { x1: 220, y1: 57, x2: 234, y2: 57, stroke: "#a855f7" },
            { x1: 330, y1: 57, x2: 344, y2: 57, stroke: "#34d399" },
            { x1: 440, y1: 57, x2: 454, y2: 57, stroke: "#fbbf24" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
