import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M2_PACK = `# M2 实操启动包：50 篇前沿论文与情报外脑治理
1. 配置 .cursorignore 屏蔽 dist/、node_modules/、*.log、*.pdf 二进制噪音。
2. 生成 wiki/INDEX.md 分层摘要索引与 CLAUDE.md 检索规范。
3. 编写 scripts/kb-lint.mjs 检查断链与孤岛节点。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M2 实操案例：50 篇前沿 AI 论文与行业情报外脑库治理。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m2" activeEntityId="file_budget" />
        <h2 className={slideType.title}>M2 实操产出：50 篇前沿论文外脑库治理</h2>
        <SlideCaseWalkthrough
          moduleCode="M2"
          pillarLabel="知识为基"
          conceptId="context-engineering"
          caseTitle="《50 篇前沿 AI 论文与行业情报本地外脑库治理》"
          debateQuestion="长上下文窗口为何仍会“越塞越蠢”（Context Rot）？"
          pitfall="直接让 AI 扫全仓，dist/ 与旧日志占满 82% 窗口，导致跨论文引用张冠李戴。"
          steps={[
            "写死 .cursorignore 屏蔽构建产物、依赖与二进制文件。",
            "编译生成 wiki/INDEX.md 轻量目录索引，按需挂载 <=9 份切片。",
            "运行 scripts/kb-lint.mjs 检查断链与孤岛笔记。",
          ]}
          deliverable=".cursorignore + wiki/INDEX.md + kb-lint.mjs"
          verifyCommand="node scripts/kb-lint.mjs"
          starterPackMarkdown={M2_PACK}
          visual={
            <SlideEvidenceChart
              title="上下文有效信噪比对比（%）"
              unit="%"
              height={165}
              data={[
                { label: "未过滤全仓挂载", value: 18, group: "negative" },
                { label: ".cursorignore + INDEX.md 切片", value: 91, group: "positive" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
