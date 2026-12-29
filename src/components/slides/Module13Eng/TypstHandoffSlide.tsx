import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";

export default function TypstHandoffSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Eng"
      eyebrow="REVERSE · Failure-to-Replay · 结业手册"
      title="Failure-to-Replay 与 Typst 结业外脑写回"
      bullets={[
        "任一生产事故必须能 Replay 输入、模型版本、工具轨迹。",
        "结业手册（Typst/Markdown）含：边界清单、测功机结果、减法清单、No-Go 记录。",
        "写回第二外脑：可被下一任维护者直接继承，不依赖聊天窗口。",
      ]}
      visual={
        <SlideLayerStack
          title="Typst 结业外脑手册四层归档"
          layers={[
            { tag: "REPLAY", title: "事故最小复现包", description: "输入 JSON + 模型版本 + 工具轨迹，一键重放", accent: "rose" },
            { tag: "EVAL", title: "双半区测功机报告", description: "历史基线 + 硬骨头通过率对比", accent: "cyan" },
            { tag: "PRUNE", title: "换代减法清单与签字", description: "已删过时拐杖 + 负责人实名 Go/No-Go 记录", accent: "emerald" },
          ]}
        />
      }
      callout="判断主权：合并生产配置的最终签字权不可委派给 Agent。"
      calloutTone="good"
      gates={["decide", "trace"]}
      verifyHint="手册含至少 1 条 Replay 失败样例"
      humanDecide="结业签字"
      footer="→ LoopStudio Capstone DoD"
    />
  );
}
