import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";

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
      visual={
        <SlideFileTreeDiff
          leftTitle="失控原型仓库"
          rightTitle="可版本化 Harness 仓库"
          left={[
            { path: "notes-in-chat.txt", change: "deleted", note: "只在聊天里存在，换会话即丢失" },
            { path: "src/app.ts", change: "modified", note: "混入 TODO 占位符与半成品" },
          ]}
          right={[
            { path: "init.sh", change: "added", note: "幂等环境自检与服务拉起脚本" },
            { path: "docs/harness/feature_list.json", change: "added", note: "机器可解析任务清单与验收命令" },
            { path: "src/app.ts", change: "same", note: "每轮只推进一个验收条目" },
          ]}
        />
      }
      gates={["verify", "trace"]}
      verifyHint="init.sh 干跑成功"
      humanDecide="哪些步骤必须人工确认"
      footer="→ Lab 06 / worktree"
    />
  );
}
