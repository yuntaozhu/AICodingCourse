import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideOntologyParamSim from "@/components/slides/common/SlideOntologyParamSim";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P93() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 4 页：1000 行大泥球拆成四层 + 单文件行数警戒线 Mafs 曲线。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="single_file_loc_limit" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          Module 7 · 第 4 幕 · 抢救手术一
        </div>
        <h2 className={slideType.title}>把 1000 行耦合文件拆成四层，守住 250 行警戒线</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
          <div className="lg:col-span-5">
            <SlideRoughSketch
              title="四层隔离拆分"
              width={420}
              height={240}
              boxes={[
                { x: 20, y: 20, w: 170, h: 52, label: "ui/CompareBoard", sub: "只负责展示", stroke: "#38bdf8", fill: "rgba(56,189,248,0.15)" },
                { x: 220, y: 20, w: 175, h: 52, label: "router/modelRouter", sub: "路由与统一计费", stroke: "#a78bfa", fill: "rgba(167,139,250,0.15)" },
                { x: 20, y: 120, w: 170, h: 52, label: "storage/evalStore", sub: "版本兼容读写", stroke: "#34d399", fill: "rgba(52,211,153,0.15)" },
                { x: 220, y: 120, w: 175, h: 52, label: "tests/router.test", sub: "5 条回归保护", stroke: "#fb7185", fill: "rgba(251,113,133,0.15)" },
              ]}
              arrows={[
                { x1: 192, y1: 46, x2: 218, y2: 46 },
                { x1: 105, y1: 74, x2: 105, y2: 118, stroke: "#34d399" },
                { x1: 308, y1: 118, x2: 308, y2: 74, stroke: "#fb7185" },
              ]}
            />
          </div>
          <div className="lg:col-span-7">
            <SlideOntologyParamSim moduleId="m7" entityId="single_file_loc_limit" />
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
