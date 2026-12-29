import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Gov 新增可视化页：无代码负责人按步骤审阅 Agent 执行轨迹。
 */
export default function TraceAuditSeqSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Gov 新增图 2：不看代码，也能顺着执行轨迹一眼抓出越权工具调用。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m13-gov" activeEntityId="trajectory_review" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M13-Gov 图解 · 执行轨迹审阅
        </div>
        <h2 className={slideType.title}>不用读一行代码，顺着轨迹就能抓出越权步骤</h2>

        <SlideSequenceSteps
          title="投研 AI 助理执行轨迹审阅（Step-by-Step）"
          actors={["用户提问", "AI 助理", "工具调用", "治理审签"]}
          messages={[
            { from: 0, to: 1, label: "询问某上市公司近期公告" },
            { from: 1, to: 2, label: "调用 search_public_filings (正常)" },
            { from: 1, to: 2, label: "顺手调用 export_all_clients_csv", tone: "danger", note: "工具权限未收口，助理发起了无关的客户导出" },
            { from: 3, to: 1, label: "审签驳回 (No-Go)：移除导出工具", tone: "good", note: "在轨迹表里直接卡住高危越权动作" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
