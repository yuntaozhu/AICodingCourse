import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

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
      bullets={[
        "快变量（拆步话术）换代必审；慢变量（契约/权限/验收）锁定。",
        "减法流程：关旧提示 → 跑双半区测功机 → 不降则删除。",
        "写回外脑：roi-baseline-and-subtraction.md",
      ]}
      callout="Lab 09/15：效能自测与热图 → 用数据证明「少写提示、多锁验收」。"
      calloutTone="good"
      gates={["verify", "trace"]}
      verifyHint="减法前后测功机对比记录"
      humanDecide="哪些规则进底盘 vs 可删拐杖"
      footer="→ ADR / Lab 跳转页"
    />
  );
}
