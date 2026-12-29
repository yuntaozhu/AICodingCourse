import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M6_PACK = `# M6 实操启动包：多租户 AI 提示词资产库安全加固
1. 路由加固：全部入口加 Zod 校验 + WHERE id = ? AND tenant_id = ?。
2. 并发保护：prompts 表加 version 字段，更新冲突返回 409 Conflict。
3. 提交前扫描：运行 npm run check:precommit 拦截 sk-/ghp_ 明文密钥与类型错误。`;

export default function P90() {
  return (
    <Slide backgroundColor="#020205" notes="M6 第 10 页：一键复制安全加固启动包与 60 秒验收。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <h2 className={slideType.title}>M6 实操产出：多租户资产库安全加固 + 提交前安检</h2>
        <SlideCaseWalkthrough
          moduleCode="M6"
          pillarLabel="规格为界"
          conceptId="harness-engineering"
          caseTitle="《多租户 AI 提示词资产库安全加固、并发修补与本地安检》"
          debateQuestion="为什么“同一个对话自写自审”几乎查不出高危漏洞？"
          pitfall="单测全绿却漏掉跨租户 tenantId 隔离、缺乐观锁导致双人编辑互相覆盖、源码残留明文 Key。"
          steps={[
            "用 Zod 校验证件与入参，SQL 强制加上 AND tenant_id = ?。",
            "通过 ALTER TABLE 新增 version 列实现无损迁移与 409 并发保护。",
            "配置 check:precommit 自动阻断明文密钥并用独立上下文复审 Diff。",
          ]}
          deliverable="安全加固版资产库 + 无损迁移脚本 + check:precommit 扫描器"
          verifyCommand="npm run check:precommit && npm test"
          starterPackMarkdown={M6_PACK}
          visual={
            <SlideRoughSketch
              title="Zod 入参 + tenant_id 隔离 + version 乐观锁"
              width={520}
              height={160}
              boxes={[
                { x: 14, y: 26, w: 145, h: 68, label: "Zod + 隔离", sub: "AND tenant_id = ?", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
                { x: 186, y: 26, w: 145, h: 68, label: "409 乐观锁", sub: "version 无损迁移", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
                { x: 358, y: 26, w: 148, h: 68, label: "Precommit 扫雷", sub: "拦截明文密钥", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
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
