import Slide from "@/components/Slide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M7 新增可视化页：1000 行单文件拆成四层目录的前后对比。
 */
export default function P100d() {
  return (
    <Slide backgroundColor="#020205" notes="M7 新增图 3：点击右侧四层目录，看如何把 1000 行大文件物理拆开。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="rule_compounding" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M7 图解 · 拆分前后
        </div>
        <h2 className={slideType.title}>把 1000 行巨石拆成 4 个 ≤250 行的小文件</h2>

        <SlideFileTreeDiff
          leftTitle="拆分前（1 个 1000 行大文件）"
          rightTitle="拆分后（四层隔离目录）"
          left={[
            { path: "src/MegaPanel.tsx", change: "deleted", note: "UI、计费、存储、模型列表全混在一起，接入第 4 个模型必崩" },
          ]}
          right={[
            { path: "src/ui/CompareBoard.tsx", change: "added", note: "只管展示与交互（210 行）" },
            { path: "src/router/modelRouter.ts", change: "added", note: "纯函数计算 Token 计费与超时降级（140 行）" },
            { path: "src/storage/evalStore.ts", change: "added", note: "读写本地评测记录，兼容旧存储键名（95 行）" },
            { path: "tests/router.test.ts", change: "highlight", note: "5 条回归锁，接新模型先跑全绿再上线" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
