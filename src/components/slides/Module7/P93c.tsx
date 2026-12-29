import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";

/** 换代减法 / 虚荣指标横切 */
export default function P93c() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M7"
      eyebrow="CROSSCUT · 换代减法 · 真指标"
      title="虚荣 LOC vs MTTV；换代先做减法复测"
      compare={{
        leftTitle: "虚荣指标",
        leftBody: "按生成代码行数发奖金 → 返工灾难；锁死过时拆步提示。",
        rightTitle: "真资产",
        rightBody: "MTTV、可跑 DoD、ADR、外脑规则；测功机通过后再删拐杖层。",
      }}
      visual={
        <SlideEvidenceChart
          title="换代减法 + 锁验收后的工程指标变化（%）"
          unit="%"
          data={[
            { label: "MTTV 验收耗时缩短", value: 62, group: "positive" },
            { label: "过时拆步提示删减", value: 45, group: "neutral" },
            { label: "盲堆 LOC 带来的返工", value: -38, group: "negative" },
          ]}
        />
      }
      callout="Lab 09/15：效能自测与热图 → 用数据证明「少写提示、多锁验收」。"
      calloutTone="good"
      gates={["verify", "trace"]}
      verifyHint="减法前后测功机对比记录"
      humanDecide="哪些规则进底盘 vs 可删拐杖"
      footer="→ ADR / Lab 跳转页"
    />
  );
}
