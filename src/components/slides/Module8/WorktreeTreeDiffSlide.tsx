import Slide from "@/components/Slide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M8 新增可视化页：3 个 Agent 各自独立的 git worktree 目录，互不覆盖。
 */
export default function WorktreeTreeDiffSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M8 新增图 2：用文件树对比同一目录乱写 vs git worktree 三路隔离。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m8" activeEntityId="worktree_parallel" />
        <div className={`${slideType.eyebrow} font-mono text-purple-300 tracking-[0.2em]`}>
          M8 图解 · 工作区隔离
        </div>
        <h2 className={slideType.title}>不隔离工作区，三个 Agent 会在同一个文件里互相覆盖</h2>

        <SlideFileTreeDiff
          leftTitle="共用同一目录（互相覆盖）"
          rightTitle="git worktree 三路隔离"
          left={[
            { path: "src/index.ts", change: "modified", note: "抓取与前端同时改同一个入口文件，合并冲突" },
            { path: "data/cache.json", change: "deleted", note: "另一个 Agent 跑清理脚本顺手删掉" },
          ]}
          right={[
            { path: "repo-wt-fetch/ (feat/fetch)", change: "added", note: "抓取 Agent 独立目录，互不干扰" },
            { path: "repo-wt-verify/ (feat/verify)", change: "added", note: "核真 Agent 独立目录，自带测试" },
            { path: "repo-wt-ui/ (feat/ui)", change: "added", note: "前端 Agent 独立目录，最后统一 merge" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
