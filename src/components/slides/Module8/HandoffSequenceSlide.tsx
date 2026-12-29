import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M8 新增可视化页：长任务中断后靠 handoff.md 续上的时序图。
 */
export default function HandoffSequenceSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M8 新增图 3：单步看会话切换时 handoff.md 如何接住全部状态。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m8" activeEntityId="handoff_protocol" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M8 图解 · 交接文件
        </div>
        <h2 className={slideType.title}>长任务断了不可怕，怕的是没留下可续跑的交接卡</h2>

        <SlideSequenceSteps
          title="长程任务中断与接力时序"
          actors={["上午Agent", "feature_list.json", "handoff.md", "下午Agent"]}
          messages={[
            { from: 0, to: 1, label: "标红已完成 F-01 / F-02" },
            { from: 0, to: 2, label: "写下当前阻塞与下条验证命令", tone: "good", note: "把上下文浓缩进 20 行交接卡" },
            { from: 2, to: 3, label: "新窗口只读 handoff + list" },
            { from: 3, to: 1, label: "直接从 F-03 开工，零重复劳动", tone: "good", note: "接力后一次通过第 3 项验收" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
