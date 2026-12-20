import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";

export default function FiveHarnessPillarsSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M8"
      eyebrow="PRINCIPLE · 五类统一 Harness"
      title="指令 · 范围权限 · 工具环境 · 状态交接 · 验证反馈"
      bullets={[
        "指令：规格与禁止项（闸①），不锁 CoT。",
        "范围与权限：文件/网络白名单。",
        "工具与环境：worktree / 容器 / MCP 最小特权。",
        "状态与交接：外置 feature_list、handoff 卡、哈希链（闸④）。",
        "验证与反馈：命令 DoD 回灌（闸②）。",
      ]}
      callout="Headless 循环：init → 改代码 → 跑验真 → 写状态 → 可中断恢复。"
      calloutTone="good"
      visual={
        <SlideFlowDiagram
          steps={[
            { step: "1 · INIT", title: "读取 feature_list", detail: "恢复上次中断状态", accent: "cyan" },
            { step: "2 · CODE", title: "Worktree 隔离修改", detail: "遵守文件写权限白名单", accent: "purple" },
            { step: "3 · VERIFY", title: "终端 DoD 回灌", detail: "未通过则自愈重试", accent: "amber" },
            { step: "4 · HANDOFF", title: "写回哈希链日志", detail: "交接下一会话或人工", accent: "emerald" },
          ]}
        />
      }
      gates={["intent", "verify", "trace"]}
      verifyHint="五机制各有落盘 artefact"
      humanDecide="权限边界与中断策略"
      footer="→ init.sh / feature_list"
    />
  );
}
