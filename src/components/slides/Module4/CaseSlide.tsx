import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M4_PACK = `# M4 实操启动包：一人投研工作台 .mdc 宪法与 MCP 直连
1. .cursor/rules/10-research.mdc：用 globs: ["reports/**"] 精准注入引用与禁词规范。
2. .cursor/mcp.json：所有凭证使用 \${env:API_TOKEN} 引用，写操作默认关闭或需人工确认。
3. 验收：运行 MCP 安全审计检查零明文密钥。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M4 实操案例：一人投研/创作工作台的 .mdc 宪法与最小特权 MCP 直连。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m4" />
        <h2 className={slideType.title}>M4 实操产出：目录级 `.mdc` 宪法与安全 MCP</h2>
        <SlideCaseWalkthrough
          moduleCode="M4"
          pillarLabel="规格为界"
          conceptId="harness-engineering"
          caseTitle="《一人投研/创作工作台的目录级 .mdc 宪法与 MCP 直连》"
          debateQuestion="规则文件如何成为 AI 时代的新型源代码？"
          pitfall="18 条 alwaysApply 全局规则互相打架，且 mcp.json 里直接硬编码明文 Token。"
          steps={[
            "拆出 AGENTS.md 与按 globs 路径自动触发的 .mdc 规则。",
            "配置只读优先的 mcp.json，全部凭证改用 ${env:...} 引用。",
            "运行静态审计脚本确认零明文密钥后直连本地库。",
          ]}
          deliverable="按目录生效的 .mdc 规则集 + 审计通过的 mcp.json"
          verifyCommand="npx tsx --test tests/courseIntegrity.test.ts"
          starterPackMarkdown={M4_PACK}
          visual={
            <SlideRoughSketch
              title="目录级 Rules 与最小特权 MCP 隔离"
              width={420}
              height={220}
              boxes={[
                { x: 14, y: 20, w: 130, h: 58, label: "AGENTS.md", sub: "全局最低公约数", stroke: "#38bdf8", fill: "rgba(56,189,248,0.14)" },
                { x: 14, y: 120, w: 130, h: 58, label: "globs .mdc", sub: "按目录精准注入", stroke: "#a78bfa", fill: "rgba(167,139,250,0.16)" },
                { x: 185, y: 70, w: 110, h: 64, label: "MCP 网关", sub: "${env:...}", stroke: "#fbbf24", fill: "rgba(251,191,36,0.16)" },
                { x: 325, y: 70, w: 84, h: 64, label: "只读库", sub: "写操作需审批", stroke: "#34d399", fill: "rgba(52,211,153,0.16)" },
              ]}
              arrows={[
                { x1: 146, y1: 49, x2: 183, y2: 92 },
                { x1: 146, y1: 149, x2: 183, y2: 112 },
                { x1: 297, y1: 102, x2: 323, y2: 102, stroke: "#34d399" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
