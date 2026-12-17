import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function HarnessArtifactsDiffSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M8"
      eyebrow="CONTRACT · init.sh · feature_list.json"
      title="隔离 loop 的可版本化产物"
      compare={{
        leftTitle: "原型占位残留",
        leftBody: "prototype placeholder left in prod；待办只在聊天。",
        rightTitle: "契约产物",
        rightBody: "init.sh 可重复拉起；feature_list.json 机器可解析；每步验证命令写入。",
      }}
      bullets={[
        "DoD：`bash init.sh` 可幂等；feature_list 变更进 Git。",
        "写回外脑：docs/harness/feature_list.json 模板。",
      ]}
      gates={["verify", "trace"]}
      verifyHint="init.sh 干跑成功"
      humanDecide="哪些步骤必须人工确认"
      footer="→ Lab 06 / worktree"
    />
  );
}
