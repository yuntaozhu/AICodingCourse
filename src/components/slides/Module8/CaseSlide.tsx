import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M8_PACK = `# M8 实操启动包：三路 Agent 并行打造 AI 实时热点雷达站
1. 初始化：init.sh + feature_list.json（每路 Agent 只改自己所有权目录）。
2. 三路 Worktree：wt-collector (src/collector/**)、wt-verifier (src/verifier/**)、wt-ui (src/ui/**)。
3. 合并验收：运行 ACC 交接核查并合并零冲突。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M8 实操案例：三路 Agent 并行打造 AI 实时热点雷达与多源核真简报站。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m8" />
        <h2 className={slideType.title}>M8 实操产出：三路并行打造 AI 实时热点雷达站</h2>
        <SlideCaseWalkthrough
          moduleCode="M8"
          pillarLabel="代码为律"
          conceptId="harness-engineering"
          caseTitle="《三路 Agent 并行打造“AI 实时热点雷达与多源核真简报站”》"
          debateQuestion="单人如何在 1 小时内指挥 3 路隔离 Agent 并行造产品不打架？"
          pitfall="多 Agent 挤在同一工作区改同一文件互相覆盖，且长会话第 15 轮忘记已完成进度。"
          steps={[
            "编写 init.sh 与 feature_list.json 锁定状态锚点。",
            "用 git worktree 拆出采集、核真、雷达看板 3 个隔离分支与目录所有权。",
            "按 ACC 交接卡逐分支测试通过后零冲突合入主干。",
          ]}
          deliverable="3 路 Worktree 并行合并仓库 + ACC 交接单"
          verifyCommand="git worktree list && npm test"
          starterPackMarkdown={M8_PACK}
          visual={
            <SlideRoughSketch
              title="三路 Worktree 并行铁轨"
              width={420}
              height={210}
              boxes={[
                { x: 14, y: 72, w: 96, h: 64, label: "main", sub: "feature_list", stroke: "#38bdf8", fill: "rgba(56,189,248,0.15)" },
                { x: 152, y: 16, w: 125, h: 48, label: "wt-collector", sub: "多源采集", stroke: "#a78bfa", fill: "rgba(167,139,250,0.15)" },
                { x: 152, y: 80, w: 125, h: 48, label: "wt-verifier", sub: "交叉核真去重", stroke: "#fbbf24", fill: "rgba(251,191,36,0.15)" },
                { x: 152, y: 144, w: 125, h: 48, label: "wt-ui", sub: "雷达看板", stroke: "#34d399", fill: "rgba(52,211,153,0.15)" },
                { x: 315, y: 72, w: 92, h: 64, label: "零冲突合并", sub: "全量测试绿", stroke: "#34d399", fill: "rgba(52,211,153,0.18)" },
              ]}
              arrows={[
                { x1: 112, y1: 92, x2: 150, y2: 40 },
                { x1: 112, y1: 104, x2: 150, y2: 104 },
                { x1: 112, y1: 116, x2: 150, y2: 168 },
                { x1: 279, y1: 40, x2: 313, y2: 92, stroke: "#34d399" },
                { x1: 279, y1: 104, x2: 313, y2: 104, stroke: "#34d399" },
                { x1: 279, y1: 168, x2: 313, y2: 116, stroke: "#34d399" },
              ]}
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
