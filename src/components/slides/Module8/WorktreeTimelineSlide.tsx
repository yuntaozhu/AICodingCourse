import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTimelineGantt from "@/components/slides/common/SlideTimelineGantt";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M8 新增可视化页：3 路 Agent 串行 vs git worktree 并行的耗时对比。
 */
export default function WorktreeTimelineSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M8 新增图 1：切换串行与并行方案，看 3 路隔离 Agent 如何把 3 小时压到 1 小时。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m8" activeEntityId="worktree_parallel" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M8 图解 · 串行 vs 并行
        </div>
        <h2 className={slideType.title}>三路 Agent 各占一个工作区：总耗时从 180 分钟降到 65 分钟</h2>

        <SlideTimelineGantt
          title="热点雷达站开发时间线：单对话串行 vs 3 路 Worktree 并行"
          unit="分钟"
          scenarios={[
            {
              name: "单窗口串行",
              tasks: [
                { lane: "抓取 Agent", label: "多源抓取与去重", start: 0, end: 60, tone: "normal" },
                { lane: "核真 Agent", label: "交叉核真打标", start: 60, end: 120, tone: "normal" },
                { lane: "前端 Agent", label: "简报站页面", start: 120, end: 180, tone: "danger" },
              ],
            },
            {
              name: "3 路隔离并行",
              tasks: [
                { lane: "抓取 Agent", label: "wt-fetch", start: 0, end: 50, tone: "good" },
                { lane: "核真 Agent", label: "wt-verify", start: 0, end: 55, tone: "good" },
                { lane: "前端 Agent", label: "wt-ui + 合并", start: 0, end: 65, tone: "good" },
              ],
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
