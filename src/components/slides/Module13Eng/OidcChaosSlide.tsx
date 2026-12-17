import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";

export default function OidcChaosSlide() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M13-Eng"
      eyebrow="LAB · Actions OIDC · 五类混沌"
      title="OIDC 背书与混沌降级：执行介质跃迁时的限位器"
      bullets={[
        "CI 用 OIDC 换短时凭证，禁止长生命周期云密钥进仓库。",
        "五类混沌：模型超时 / 工具 5xx / 检索空集 / 配额耗尽 / 签名校验失败 → 各有降级与 HITL。",
        "双半区测功机：一半历史成功防漂移，一半硬骨头探新能力；换代先做减法复测。",
        "冷却后脱 AI：口述熔断顺序与回滚命令。",
      ]}
      callout="诚实边界：课堂混沌为模拟；生产须真实注入演练与值班手册。"
      calloutTone="warn"
      gates={["verify", "decide"]}
      verifyHint="混沌剧本每类至少 1 次可观测降级"
      humanDecide="降级是否对外可见 / 是否人工接管"
      footer="Checklist 页继续"
    />
  );
}
