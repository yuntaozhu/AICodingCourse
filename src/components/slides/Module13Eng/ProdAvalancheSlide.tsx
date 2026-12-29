import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";

export default function ProdAvalancheSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Eng"
      eyebrow="HOOK · 实验 Demo 切生产"
      title="切流量瞬间雪崩：无熔断、无 Replay、无人拍板"
      lead="Demo 三条绿路径 100 分上线后，真实流量触发工具死循环与密钥泄漏——控制台限位器缺失。"
      bullets={[
        "快变量（提示词）在生产当刹车 → Goodhart：模型迎合粗糙校验。",
        "无 maxSteps/费用熔断 → 配额烧穿。",
        "无 Failure-to-Replay → 出事无法回放闸④。",
      ]}
      visual={
        <SlideTerminalReplay
          title="prod-release-gate.sh"
          height={200}
          lines={[
            { text: "npm run eval:demo-3-cases", tone: "cmd" },
            { text: "PASS 3/3 (Demo 绿路径 100 分)", tone: "pass" },
            { text: "npm run gate:prod-canary", tone: "cmd" },
            { text: "ERR tool_loop_depth=42 (未设 maxSteps 熔断)", tone: "fail" },
            { text: "ERR quota_burn=100% · exit code 1 (发布已阻断)", tone: "fail" },
          ]}
        />
      }
      callout="人必须拍板：生产放行清单（OIDC、混沌演练、评测集）。验真：发布门禁 exit code ≠ 0 则阻断。"
      calloutTone="danger"
      gates={["verify", "decide"]}
      verifyHint="发布门禁命令非 0 阻断"
      humanDecide="生产放行与回滚权"
      footer="→ 端到端架构"
    />
  );
}
