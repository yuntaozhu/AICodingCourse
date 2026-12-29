import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M3_PACK = `# M3 实操启动包：AI 订阅与 API 额度分账风控台
1. 界面层：frontend/ 仅负责展示额度与发起请求。
2. 规则层：server/routes/billing.ts 强制校验登录态与 Webhook HMAC timingSafeEqual 签名。
3. 数据层：SQLite UNIQUE 唯一约束防重复入账。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M3 实操案例：AI 订阅与 API 额度分账风控台。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m3" activeEntityId="rule_layer" />
        <h2 className={slideType.title}>M3 实操产出：AI 订阅与 API 额度风控台</h2>
        <SlideCaseWalkthrough
          moduleCode="M3"
          pillarLabel="规格为界"
          conceptId="server-auth-boundary"
          caseTitle="《AI 订阅与 API 额度分账风控台（三层全栈原型）》"
          debateQuestion="为何 90% 的 Vibe Coding Demo 死在前端伪鉴权与回调重放？"
          pitfall="只在前端隐藏管理按钮，且支付 Webhook 没做签名校验与数据库唯一锁导致重复充值。"
          steps={[
            "拆清 frontend / server / sqlite 三层职责。",
            "在服务端加登录态拦截 + timingSafeEqual Webhook 验签。",
            "在额度流水表加上 event_id UNIQUE 唯一幂等锁。",
          ]}
          deliverable="三层全栈风控原型（含验签与幂等锁）"
          verifyCommand="npm test -- tests/webhookAuth.test.ts"
          starterPackMarkdown={M3_PACK}
          visual={
            <SlideRoughSketch
              title="三层防绕过闸门"
              width={420}
              height={210}
              boxes={[
                { x: 16, y: 70, w: 105, h: 66, label: "前端展示", sub: "只读不可信", stroke: "#38bdf8", fill: "rgba(56,189,248,0.14)" },
                { x: 155, y: 70, w: 118, h: 66, label: "HMAC+401", sub: "服务端硬闸门", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 305, y: 70, w: 100, h: 66, label: "SQLite", sub: "UNIQUE 幂等", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
              ]}
              arrows={[
                { x1: 123, y1: 103, x2: 153, y2: 103 },
                { x1: 275, y1: 103, x2: 303, y2: 103, stroke: "#34d399" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
