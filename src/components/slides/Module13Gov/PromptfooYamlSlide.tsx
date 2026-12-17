import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function PromptfooYamlSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Gov"
      eyebrow="CONTRACT · Promptfoo 声明式红队"
      title="用 YAML 锁验收，不锁思考路径"
      bullets={[
        "声明式用例：越权、诱导忽略策略、过期条款、空检索。",
        "exit code 作为闸②硬门；禁止只看「回答流畅」。",
        "快变量（措辞）可换；慢变量（禁越权、必引用）锁定。",
      ]}
      callout="示例字段：assert: contains-json / javascript:refuseOnCrossTenant"
      calloutTone="good"
      gates={["verify"]}
      verifyHint="promptfoo eval --exit-code"
      humanDecide="红队用例收录标准"
      footer="→ Lab 20 轨迹评审"
    />
  );
}
