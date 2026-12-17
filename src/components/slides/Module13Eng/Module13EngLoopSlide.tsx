import ModuleLoopStudio from "@/components/slides/common/ModuleLoopStudio";
import { COOLDOWN_DOD } from "@/components/slides/common/codingEverythingChecklist";

const ARTIFACT = `# capstone-eng-handoff.md
## 生产放行门禁（慢变量）
- [ ] 双半区测功机：成功集无漂移 + 硬骨头集有记录
- [ ] 换代减法：删除过时拆步后复测通过
- [ ] OIDC / 无长寿密钥
- [ ] 五类混沌降级可观测
- [ ] Failure-to-Replay 样例入库

## 可跑验真
\`\`\`bash
npx tsc --noEmit
npm test
# 或: npx promptfoo eval --exit-code
\`\`\`

## 人不可委派
- 生产放行签字、No-Go、密钥与租户策略
`;

export default function Module13EngLoopSlide() {
  return (
    <ModuleLoopStudio
      moduleCode="M13-Eng"
      eyebrow="CAPSTONE LOOP · 生产控制面"
      title="工程结业闭环：测功机 · 减法 · Replay"
      notes="Coding Everything：闸②验真与闸③审批；Lab 分数≠生产达标；冷却脱 AI 口述放行门禁。"
      objective="能用可跑命令、双半区测功机与 Replay 证据完成生产向 Capstone 验收，并写回结业手册；冷却后脱 AI 口述放行门禁。"
      boundary="预制/课堂评测≠线上风控背书；OIDC/密钥与放行签字权不可委派给 Agent。"
      positiveCase={{
        title: "测功机 + 换代减法 + 人放行",
        scenario: "模型小版本升级，团队想「直接切流量看效果」。",
        steps: [
          "跑双半区测功机：成功集防漂移 + 硬骨头集探上限；",
          "关掉旧拆步/拐杖 Prompt 复测，通过才允许删除；",
          "更新路由配置；Failure-to-Replay 抽样入库；",
          "核对 OIDC / 无长寿密钥与五类混沌降级可观测；",
          "人类签字放行并写回 capstone-eng-handoff.md。",
        ],
        checkpoints: [
          "成功集无静默退化；",
          "减法后 exit 0；",
          "事故可 Replay 到固定样例。",
        ],
        verdict: "慢变量稳、快变量可减；放行权在人。",
      }}
      failureCase={{
        title: "Demo 绿就切流量",
        scenario: "三条正向对话截图通过，当晚全量切换。",
        steps: [
          "无双半区、无红队、无熔断；",
          "旧拐杖不敢删也不复测；",
          "事故后无法 Replay，只能猜模型变了；",
          "密钥/放行交给脚本自动合并。",
        ],
        checkpoints: [
          "只有正向 Demo；",
          "无减法证据；",
          "无人可叫停。",
        ],
        verdict: "让渡判断主权：把好运气当成生产控制面。",
      }}
      dodItems={[
        { id: "eng-dod-dyno", label: "双半区测功机记录齐全", verifyHint: "成功集+硬骨头集" },
        { id: "eng-dod-sub", label: "换代减法复测通过", verifyHint: "删除拐杖后 exit 0" },
        { id: "eng-dod-hand", label: "复制 capstone-eng-handoff.md", verifyHint: "产物 Tab" },
        COOLDOWN_DOD,
      ]}
      artifactTitle="工程结业放行与外脑写回"
      artifactFilename="capstone-eng-handoff.md"
      artifactContent={ARTIFACT}
      reflectionQuestion="哪一条门禁若交给 Agent 自动合并，风险最大？"
      reflectionHint="生产放行签字与密钥/租户策略。"
      practiceTitle="勾选 DoD 即完成本环"
      practicePassedCount={0}
      practiceTotalCount={1}
      renderPractice={() => (
        <p className="slide-body text-slate-300 p-3">对照左侧 DoD 逐项取证；命令行退出码为硬门。</p>
      )}
    />
  );
}
