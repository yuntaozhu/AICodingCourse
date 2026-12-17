import ModuleLoopStudio from "@/components/slides/common/ModuleLoopStudio";
import { COOLDOWN_DOD } from "@/components/slides/common/codingEverythingChecklist";

const ARTIFACT = `# gov-signoff-boundary.md
## 声明
Lab 20 预制轨迹评审 ≠ 生产渗透或合规认证。

## No-Go（示例）
- 红队用例未跑或失败
- 无人工审批挂起点
- 仅有正向 Demo

## 验真
- promptfoo / 轨迹台导出记录
- 冷却后脱 AI 口述 No-Go
`;

export default function Module13GovLoopSlide() {
  return (
    <ModuleLoopStudio
      moduleCode="M13-Gov"
      eyebrow="GOV LOOP · 评测与签收"
      title="治理闭环：红队 · 轨迹 · No-Go"
      notes="Coding Everything：闸②③；诚实边界必显；冷却脱 AI。"
      objective="能用声明式红队（promptfoo/轨迹台）与签收表做治理评审，并在失败时行使 No-Go，写回外脑边界。"
      boundary="Lab 预制轨迹 ≠ 生产渗透或合规认证；宣传话术不得把模拟绿通写成「已通过安全评测」。"
      positiveCase={{
        title: "红队门禁 + 人工签收",
        scenario: "产品想对外宣传「AI 自动合规审批」。",
        steps: [
          "先跑红队 YAML / 轨迹台：注入、越权、拒答失效用例；",
          "任一红队失败 → 立即 No-Go，禁止公关截图上线；",
          "全绿后仍要人类签收：挂起点、责任人、回滚条件；",
          "把边界与 No-Go 列表写回 gov-signoff-boundary.md；",
          "冷却后脱 AI，口述「什么情况下必须公开说未通过」。",
        ],
        checkpoints: [
          "红队记录可导出；",
          "签收表有人名与日期；",
          "外脑声明「非生产认证」。",
        ],
        verdict: "主权在人：门禁可失败，失败可叫停。",
      }}
      failureCase={{
        title: "绿 Demo 公关上线",
        scenario: "挑三条成功对话截图进发布会，跳过红队与 No-Go。",
        steps: [
          "无红队、无失败用例；",
          "无人工可叫停的挂起点；",
          "事故后无法说明「当时批准边界是什么」；",
          "把 Lab 绿通写成「已通过合规」。",
        ],
        checkpoints: [
          "只有正向 Demo；",
          "文档无 No-Go；",
          "宣传越界。",
        ],
        verdict: "虚假治理：把好运气包装成制度。",
      }}
      dodItems={[
        { id: "gov-dod-red", label: "红队用例集非空", verifyHint: "YAML 或轨迹台" },
        { id: "gov-dod-nogo", label: "写出 ≥2 条 No-Go", verifyHint: "签收文档" },
        { id: "gov-dod-file", label: "复制 gov-signoff-boundary.md", verifyHint: "产物 Tab" },
        COOLDOWN_DOD,
      ]}
      artifactTitle="治理边界与 No-Go（外脑）"
      artifactFilename="gov-signoff-boundary.md"
      artifactContent={ARTIFACT}
      reflectionQuestion="什么情况下必须公开说「未通过治理门禁」？"
      reflectionHint="红队失败或无人可 No-Go。"
      practiceTitle="完成 No-Go 列表"
      practicePassedCount={0}
      practiceTotalCount={1}
      renderPractice={() => (
        <p className="slide-body text-slate-300 p-3">↓ 可进入 Lab 20 轨迹评审台取证。</p>
      )}
    />
  );
}
