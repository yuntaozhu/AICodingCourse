import ModuleLoopStudio from "@/components/slides/common/ModuleLoopStudio";
import { COOLDOWN_DOD } from "@/components/slides/common/codingEverythingChecklist";

const ARTIFACT = `# agent-blueprint-signoff.md
## 人必须拍板
- [ ] 是否需要多轮 Agent（vs Workflow）
- [ ] Data PRD + Prompt PRD 边界
- [ ] HITL 挂起点清单
- [ ] No-Go 条件

## 验真（课堂）
- 决策树/Parsons 练习完成
- 冷却后脱 AI 口述选型阶梯

## 声明
本签收不代表生产系统已通过安全评测。
`;

export default function Module11LoopSlide() {
  return (
    <ModuleLoopStudio
      moduleCode="M11"
      eyebrow="LOOP · 无代码也守主权"
      title="Agent 蓝图闭环：选型 · Dual PRD · 签收"
      notes="Coding Everything：闸③审批；蓝图≠上线；冷却脱 AI 口述何时不上 Agent。"
      objective="能用选型阶梯（规则→Workflow→单次 LLM→Agent）与签收表，产出可评审的 Agent 产品蓝图，并标明 HITL / No-Go。"
      boundary="无代码蓝图不替代工程实现、安全评测与渗透测试；签收≠上线许可。"
      positiveCase={{
        title: "先 Workflow 后 Agent（工单分类）",
        scenario: "客服工单要自动分到「退款 / 咨询 / 投诉」三桶，团队想直接上多轮 Agent。",
        steps: [
          "阶梯：先用关键词/规则覆盖约 80% 明确单；",
          "例外进人工队列，不自动外发；",
          "仅「模糊表述」开单次 LLM 分类，禁止默认 ReAct 多工具；",
          "写清 Data PRD（字段）与 Prompt PRD（禁答边界）；",
          "签收表勾选 HITL：改权限、退款建议、对外回复。",
        ],
        checkpoints: [
          "能说出「何时不上 Agent」；",
          "费用与延迟有上限；",
          "冷却后脱 AI 仍能口述选型理由。",
        ],
        verdict: "延迟与费用可控，理解与审批仍在人侧。",
      }}
      failureCase={{
        title: "万事 ReAct、无人挂起",
        scenario: "每张工单都开多轮工具调用，演示很炫，账单与事故同步上涨。",
        steps: [
          "无选型阶梯：CRUD / 固定报表也塞进 Agent；",
          "过程不可读：日志只有「工具调用成功」；",
          "无人 HITL：自动改库、自动发邮件；",
          "无 No-Go：红队未跑也宣传「智能客服已上线」。",
        ],
        checkpoints: [
          "周费用无上限；",
          "出事无法回答「谁批准的」；",
          "把蓝图当生产系统。",
        ],
        verdict: "让渡理解与审批主权，把演示当交付。",
      }}
      dodItems={[
        { id: "m11-dod-ladder", label: "写出本项目的选型阶梯（何时不上 Agent）", verifyHint: "签收表第一节" },
        { id: "m11-dod-hitl", label: "列出 ≥2 个 HITL 挂起点", verifyHint: "付款/外发/改权等" },
        { id: "m11-dod-file", label: "复制 agent-blueprint-signoff.md", verifyHint: "产物 Tab" },
        COOLDOWN_DOD,
      ]}
      artifactTitle="Agent 蓝图签收（外脑）"
      artifactFilename="agent-blueprint-signoff.md"
      artifactContent={ARTIFACT}
      reflectionQuestion="哪个需求其实不需要 Agent？"
      reflectionHint="确定性路由、固定报表、纯 CRUD。"
      practiceTitle="完成签收表字段自检"
      practicePassedCount={0}
      practiceTotalCount={1}
      renderPractice={() => (
        <p className="slide-body text-slate-300 p-3">对照 DoD；可与工作台 Pilot/Parsons 练习对照。</p>
      )}
    />
  );
}
