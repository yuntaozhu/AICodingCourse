import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function GreenDemoTrapSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Gov"
      eyebrow="HOOK · 绿 Demo 陷阱"
      title="3 条正向 Demo 100 分上线翻车"
      lead="只测快乐路径的评测集，是把判断主权交给偶然通过的样例。"
      bullets={[
        "缺红队 / 越权 / 过期政策用例。",
        "缺 No-Go：无人有权叫停。",
        "预制轨迹有用，但≠生产实测——必须声明。",
      ]}
      calloutTone="danger"
      callout="人拍板：评测集构成与放行。验真：红队用例必须可跑。"
      gates={["verify", "decide"]}
      verifyHint="红队集非空且失败可观测"
      humanDecide="放行/No-Go"
      footer="→ 双层 Eval 与 Promptfoo"
    />
  );
}
