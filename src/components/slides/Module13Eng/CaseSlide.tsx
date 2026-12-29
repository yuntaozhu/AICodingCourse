import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M13_ENG_PACK = `# M13-Eng 实操启动包：生产级 AI-Native 应用端到端交付
1. 绑定真实 ACL 过滤 + Tombstone 淘汰 + 引用溯源知识库。
2. 运行检索侧 (Recall@K / 零越权 / 零过期) + Agent 侧 (工具准确 / 熔断 / 忠实度) 双层 Eval。
3. 验收：npx tsc --noEmit && npm test && npm run build 全绿并公网可访问。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Eng 实操案例：从 0 到 1 上线带双层 Eval 门禁与 ACL 知识库的 AI 产品。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m13-eng" />
        <h2 className={slideType.title}>M13-Eng 实操产出：双层 Eval 生产级 AI 应用</h2>
        <SlideCaseWalkthrough
          moduleCode="M13-Eng"
          pillarLabel="综合协同"
          conceptId="harness-engineering"
          caseTitle="《从 0 到 1 上线带双层 Eval 门禁与 ACL 知识库的真实 AI 产品》"
          debateQuestion="如何用客观命令行证据证明个人 AI 产品达到生产级就绪？"
          pitfall="本地 Demo 顺滑但缺少检索探针、预算熔断与混沌降级测试，切生产流量瞬间雪崩。"
          steps={[
            "串联 M1–M12 架构：ACL 知识库 + 步数/费用熔断 + 三层边界。",
            "运行检索侧（零越权/零过期）与 Agent 端到端侧双层 Eval 探针。",
            "整理 Harness 运维 Runbook 并部署上线公网实测。",
          ]}
          deliverable="公网可访问生产应用 + 双层 Eval 全绿报告 + Runbook"
          verifyCommand="npx tsc --noEmit && npm test && npm run build"
          starterPackMarkdown={M13_ENG_PACK}
          visual={
            <SlideRoughSketch
              title="生产上线双层 Eval 准出闸门"
              width={420}
              height={210}
              boxes={[
                { x: 16, y: 20, w: 175, h: 64, label: "检索侧 Eval", sub: "0 越权 · 0 过期召回", stroke: "#38bdf8", fill: "rgba(56,189,248,0.15)" },
                { x: 16, y: 120, w: 175, h: 64, label: "Agent 端到端 Eval", sub: "预算熔断 · 混沌降级", stroke: "#a78bfa", fill: "rgba(167,139,250,0.15)" },
                { x: 245, y: 70, w: 156, h: 66, label: "生产准出绿灯", sub: "公网部署 + Runbook", stroke: "#34d399", fill: "rgba(52,211,153,0.18)" },
              ]}
              arrows={[
                { x1: 193, y1: 52, x2: 243, y2: 92, stroke: "#34d399" },
                { x1: 193, y1: 152, x2: 243, y2: 112, stroke: "#34d399" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
