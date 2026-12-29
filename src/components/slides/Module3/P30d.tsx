import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M3 新增可视化页：前端、接口、存储三层交付架构草图。
 */
export default function P30d() {
  return (
    <Slide backgroundColor="#020205" notes="M3 新增图 3：用白板草图讲清轻量三层结构各自管什么。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m3" activeEntityId="three_layer_mvp" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M3 图解 · 三层结构图
        </div>
        <h2 className={slideType.title}>真软件不需要大而全，但三层边界必须分明</h2>
        <p className={`${slideType.body} text-slate-300`}>
          展示归前端、校验归接口、真源归数据库；任何跨层偷懒都会在上线第一天变成故障。
        </p>

        <SlideRoughSketch
          title="AI 订阅与额度分账风控台 · 轻量三层边界"
          width={560}
          height={210}
          boxes={[
            { x: 18, y: 28, w: 152, h: 78, label: "1. 前端界面", sub: "只负责交互与展示", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
            { x: 204, y: 28, w: 152, h: 78, label: "2. 接口层", sub: "Zod 校验 + 验签", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
            { x: 390, y: 28, w: 152, h: 78, label: "3. 存储层", sub: "事务 + 唯一锁账本", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
            { x: 18, y: 132, w: 524, h: 56, label: "铁律：前端只传意图，接口做裁决，数据库保一致", sub: "拒绝单文件网页裸奔上线", stroke: "#fbbf24", fill: "rgba(251,191,36,0.08)" },
          ]}
          arrows={[
            { x1: 170, y1: 67, x2: 204, y2: 67, stroke: "#22d3ee" },
            { x1: 356, y1: 67, x2: 390, y2: 67, stroke: "#a855f7" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
