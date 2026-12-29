import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";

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
      ]}
      visual={
        <SlideSpotTheBug
          topic="找出违反 OIDC 短时凭证原则的那一行"
          code={`permissions: { id-token: write, contents: read }
AWS_SECRET_ACCESS_KEY: 'AKIA_STATIC_LONG_LIVED_KEY'
onChaosFallback: 'degrade-and-notify-hitl'`}
          choices={[
            { id: "A", label: "第 1 行：id-token: write 权限过大", isBug: false },
            { id: "B", label: "第 2 行：仓库里硬编码长生命周期静态云密钥", isBug: true },
            { id: "C", label: "第 3 行：混沌时降级并通知人工接管", isBug: false },
          ]}
          explanation="仓库里不得存放长生命周期静态云密钥；应通过 GitHub Actions OIDC id-token 动态换取 15 分钟短时凭证，并配置 5 类混沌降级。"
          fixHint="删除静态 AKIA 密钥，改用 aws-actions/configure-aws-credentials + role-to-assume。"
        />
      }
      callout="诚实边界：课堂混沌为模拟；生产须真实注入演练与值班手册。"
      calloutTone="warn"
      gates={["verify", "decide"]}
      verifyHint="混沌剧本每类至少 1 次可观测降级"
      humanDecide="降级是否对外可见 / 是否人工接管"
      footer="Checklist 页继续"
    />
  );
}
