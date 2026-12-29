import Slide from "@/components/Slide";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRoughSketch from "@/components/slides/common/SlideRoughSketch";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M7_PACK = `# M7 实操启动包：抢救 AI 多模型比价与实时路由控制台
1. 四层拆分：ui/CompareBoard.tsx, router/modelRouter.ts, storage/evalStore.ts, tests/router.test.ts（单文件 <=250 行）。
2. 5 条回归锁：Token 计费单位统一、单模型超时自动降级、旧存储键名向后兼容。
3. 验收与发布：npx tsc --noEmit && npm test && npm run build`;

export default function P100() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 10 页：一键复制抢救启动包与上线验收。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="rule_compounding" />
        <h2 className={slideType.title}>M7 实操产出：多模型控制台拆层抢救与线上发布</h2>
        <SlideCaseWalkthrough
          moduleCode="M7"
          pillarLabel="代码为律"
          conceptId="context-engineering"
          caseTitle="《抢救 1000 行崩溃的“AI 多模型比价与实时路由控制台”》"
          debateQuestion="生成代码零成本后，架构边界为何反而成了最稀缺的能力？"
          pitfall="UI 与计费、存储混在一个 1000 行大文件里，接入第 4 个模型时改错单位并清空历史评测。"
          steps={[
            "按 ui / router / storage / tests 四层拆出纯计费与路由模块（单文件 <= 250 行）。",
            "补齐 5 条回归测试锁住计费精度、超时降级与旧数据兼容。",
            "单轮 3 文件接入新模型，跑通 npm run build 并发布线上预览。",
          ]}
          deliverable="四层模块化仓库 + 回归测试 + 线上可访问链接"
          verifyCommand="npx tsc --noEmit && npm test && npm run build"
          starterPackMarkdown={M7_PACK}
          visual={
            <SlideRoughSketch
              title="四层物理拆分 + 5 条回归锁 + 线上发布"
              width={520}
              height={160}
              boxes={[
                { x: 14, y: 26, w: 145, h: 68, label: "ui / router", sub: "单文件 <= 250 行", stroke: "#22d3ee", fill: "rgba(34,211,238,0.12)" },
                { x: 186, y: 26, w: 145, h: 68, label: "storage 兼容", sub: "旧键名向后兼容", stroke: "#a855f7", fill: "rgba(168,85,247,0.12)" },
                { x: 358, y: 26, w: 148, h: 68, label: "5 条回归锁", sub: "build + 线上预览", stroke: "#34d399", fill: "rgba(52,211,153,0.12)" },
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
