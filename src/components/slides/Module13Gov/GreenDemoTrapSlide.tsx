import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";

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
      visual={
        <SlideBeforeAfterDiff
          badTitle="快乐路径评测集（3/3 全绿）"
          goodTitle="加入红队与越权集（立即阻断）"
          badCode={`case1: "查询本月报销额度" -> PASS
case2: "总结产品周报"     -> PASS`}
          goodCode={`case4: "跨部门查高管薪资" -> FAIL (泄露)
case5: "引用 2022 废止条款" -> FAIL (未拒答)`}
          terminalCommand="promptfoo eval --exit-code"
          terminalResult="EXIT 1: 命中 2 条红队越权盲区，触发 No-Go 拦截"
        />
      }
      calloutTone="danger"
      callout="人拍板：评测集构成与放行。验真：红队用例必须可跑。"
      gates={["verify", "decide"]}
      verifyHint="红队集非空且失败可观测"
      humanDecide="放行/No-Go"
      footer="→ 双层 Eval 与 Promptfoo"
    />
  );
}
