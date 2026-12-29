import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M1 新增可视化页：三个案例分别连到后续哪些课程模块。
 */
export default function P10d() {
  return (
    <Slide backgroundColor="#020205" notes="M1 新增图 3：告诉学员三个体验案例背后的工程能力分别在后面哪几课学透。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="four_part_contract" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M1 图解 · 课程路线图
        </div>
        <h2 className={slideType.title}>今天体验的三个产品，正好对应后面三个学习阶段</h2>

        <SlideFlowDiagram
          steps={[
            {
              step: "阶段 1 · M2–M4",
              title: "把外脑与规则立起来",
              detail: "对应案例 03：本地记忆分身、50 份文件不失忆、.mdc 宪法与 MCP 最小权限。",
              accent: "cyan",
            },
            {
              step: "阶段 2 · M5–M8",
              title: "让 AI 自测自愈与多路并行",
              detail: "对应案例 02：先写边界测试不作弊、防 70% 崩盘、Worktree 并行开发。",
              accent: "purple",
            },
            {
              step: "阶段 3 · M9–M13",
              title: "造可控 Agent 并上线交付",
              detail: "对应案例 01：多角色隔离、人工拍板 HITL、ACL 预过滤与双层评测门禁。",
              accent: "emerald",
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
