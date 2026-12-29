import Slide from "@/components/Slide";
import SlideHeatGrid from "@/components/slides/common/SlideHeatGrid";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M4 新增可视化页：哪些 .mdc 规则最常拦住 AI 的典型错误。
 */
export default function P40e() {
  return (
    <Slide backgroundColor="#020205" notes="M4 新增图 4：用热力格展示一周内各类规则拦下 AI 失误的次数。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-2.5">
        <SlideOntologyBreadcrumb moduleId="m4" activeEntityId="rule_telemetry" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M4 图解 · 规则命中热力
        </div>
        <h2 className={slideType.title}>哪些规则真正替你挡住了线上事故？</h2>
        <p className={`${slideType.body} text-slate-300`}>
          统计 50 次生成任务中，4 条规则各自拦下哪类错误，长期未命中的冗余规则直接删掉。
        </p>

        <SlideHeatGrid
          title="50 次生成任务中的规则拦截次数"
          height={180}
          cells={[
            { row: "10-api.mdc", col: "缺校验", value: 18 },
            { row: "10-api.mdc", col: "硬编码", value: 9 },
            { row: "10-api.mdc", col: "越权SQL", value: 2 },
            { row: "20-db.mdc", col: "缺校验", value: 4 },
            { row: "20-db.mdc", col: "硬编码", value: 1 },
            { row: "20-db.mdc", col: "越权SQL", value: 15 },
            { row: "30-mcp.mdc", col: "缺校验", value: 3 },
            { row: "30-mcp.mdc", col: "硬编码", value: 12 },
            { row: "30-mcp.mdc", col: "越权SQL", value: 1 },
            { row: "90-test.mdc", col: "缺校验", value: 11 },
            { row: "90-test.mdc", col: "硬编码", value: 0 },
            { row: "90-test.mdc", col: "越权SQL", value: 0 },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
