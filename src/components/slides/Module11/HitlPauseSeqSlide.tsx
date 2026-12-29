import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideSequenceSteps from "@/components/slides/common/SlideSequenceSteps";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M11 新增可视化页：Agent 在不可逆动作前暂停等人拍板的时序。
 */
export default function HitlPauseSeqSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M11 新增图 3：单步看 Agent 如何挂起状态等人签收再执行。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m11" activeEntityId="hitl_gate" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M11 图解 · 拍板点时序
        </div>
        <h2 className={slideType.title}>干活到关键路口先刹车，人点确认后再扣扳机</h2>

        <SlideSequenceSteps
          title="HITL 人工拍板挂起与放行时序"
          actors={["Agent", "状态机", "负责人", "交易接口"]}
          messages={[
            { from: 0, to: 1, label: "生成合同摘要与打款参数" },
            { from: 1, to: 2, label: "状态置为 PENDING_HITL，推送预览卡", tone: "normal", note: "不直接调外部接口，先把金额、收款方摆给人看" },
            { from: 2, to: 1, label: "核对无误后点击「同意放行」", tone: "good", note: "记录签收人与时间戳进审计链" },
            { from: 1, to: 3, label: "携带签收令牌执行交易", tone: "good", note: "没有人工令牌，接口层直接拒收" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
