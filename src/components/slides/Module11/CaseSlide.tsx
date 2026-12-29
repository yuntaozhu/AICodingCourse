import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M11_PACK = `# M11 实操启动包：带不可逆熔断闸门的商业合同/交易指令 Agent
1. 先填 Workflow vs Agent 判定卡，确认哪些步骤用确定性编排。
2. 编写 Data PRD (敏感度/tenantId) 与 Prompt PRD (预算/拒答阈值/HITL)。
3. 不可逆外部发送/下单动作必须经人工签字确认，未审批前执行数 = 0。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M11 实操案例：带不可逆熔断闸门的商业合同/交易指令起草 Agent。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m11" />
        <h2 className={slideType.title}>M11 实操产出：双 PRD + 人工拍板闸门 Agent</h2>
        <SlideCaseWalkthrough
          moduleCode="M1"
          pillarLabel="规格为界"
          conceptId="harness-engineering"
          caseTitle="《带“不可逆熔断闸门”的商业合同与交易指令起草 Agent》"
          debateQuestion="自主智能体的权力边界在哪——哪些动作永远不能全自动？"
          pitfall="把 3 步固定流程硬做成不可控多轮 Agent，且未设人工确认闸门直接外发邮件或下单。"
          steps={[
            "用 Workflow vs Agent 决策树切出确定性步骤与自由推理步骤。",
            "补齐 Data PRD（敏感度/tenantId）与 Prompt PRD（预算与拒答线）。",
            "在所有外部发送/交易执行前插入红色人工签字审批态。",
          ]}
          deliverable="双 PRD 蓝图 + 三态人工审批原型"
          verifyCommand="npm test -- tests/hitlGate.test.ts"
          starterPackMarkdown={M11_PACK}
          visual={
            <SlideRoughSketch
              title="HITL 不可逆熔断闸门"
              width={420}
              height={200}
              boxes={[
                { x: 14, y: 66, w: 105, h: 64, label: "草稿生成", sub: "Draft 状态", stroke: "#38bdf8", fill: "rgba(56,189,248,0.14)" },
                { x: 152, y: 66, w: 118, h: 64, label: "人工签字", sub: "HITL 硬熔断", stroke: "#fb7185", fill: "rgba(251,113,133,0.18)" },
                { x: 304, y: 66, w: 102, h: 64, label: "外部执行", sub: "未签字=0次", stroke: "#34d399", fill: "rgba(52,211,153,0.15)" },
              ]}
              arrows={[
                { x1: 121, y1: 98, x2: 150, y2: 98 },
                { x1: 272, y1: 98, x2: 302, y2: 98, stroke: "#34d399" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
