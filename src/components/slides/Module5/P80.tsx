import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M5_PACK = `# M5 实操启动包：跨境汇率与阶梯抽成结算引擎
1. 目录：src/settlement.ts, tests/settlement.test.ts, .cursor/rules/20-test-lock.mdc
2. 核心铁律：全程整数分计算、余分归首单、tests/ 在修复期间只读锁定、最多 3 轮自愈熔断。
3. 验收命令：git diff --exit-code tests/ && npm test`;

export default function P80() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 10 页：一键复制跨境结算引擎启动包与 60 秒验收。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="deterministic_gate" />
        <h2 className={slideType.title}>M5 实操产出：跨境汇率结算引擎 + 防作弊锁</h2>
        <SlideCaseWalkthrough
          moduleCode="M5"
          pillarLabel="代码为律"
          conceptId="harness-engineering"
          caseTitle="《跨境多币种汇率与阶梯抽成结算引擎》"
          debateQuestion="当 AI 学会偷改测试作弊时，人如何靠确定性工程守住真相？"
          pitfall="浮点分摊丢 1 分钱，且 AI 连修 2 轮不过后把 expect(sum).toBe(10000) 放宽为 >9900。"
          steps={[
            "先在 tests/settlement.test.ts 写死 12 条尾差/汇率/退单断言。",
            "挂载 .mdc 锁定 tests/ 只读并设 3 轮自愈上限，让 AI 自己修业务源码。",
            "清理改写残留死代码并运行守恒对账验证。",
          ]}
          deliverable="12/12 全绿结算引擎 + tests/ 只读保护规则"
          verifyCommand="git diff --exit-code tests/ && npm test"
          starterPackMarkdown={M5_PACK}
          visual={
            <SlideRoughSketch
              title="整数分结算 + tests/ 只读锁 + 3 轮熔断门禁"
              width={520}
              height={160}
              boxes={[
                { x: 14, y: 26, w: 145, h: 68, label: "settlement.ts", sub: "整数分/余分归首单", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
                { x: 186, y: 26, w: 145, h: 68, label: "tests/ 只读锁", sub: ".mdc 禁止改断言", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
                { x: 358, y: 26, w: 148, h: 68, label: "3 轮熔断", sub: "12/12 守恒对账", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
              ]}
              arrows={[
                { x1: 159, y1: 60, x2: 186, y2: 60, stroke: "#22d3ee" },
                { x1: 331, y1: 60, x2: 358, y2: 60, stroke: "#a855f7" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
