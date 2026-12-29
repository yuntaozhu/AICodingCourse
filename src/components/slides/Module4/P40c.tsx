import Slide from "@/components/Slide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M4 新增可视化页：目录级 globs 规则如何精准作用于指定文件夹。
 */
export default function P40c() {
  return (
    <Slide backgroundColor="#020205" notes="M4 新增图 2：点击目录文件，看 globs 如何让规则只在对应目录生效。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m4" activeEntityId="glob_scoping" />
        <div className={`${slideType.eyebrow} font-mono text-purple-300 tracking-[0.2em]`}>
          M4 图解 · 规则作用范围
        </div>
        <h2 className={slideType.title}>别把 18 条规则全设 alwaysApply，用目录精准管辖</h2>
        <p className={`${slideType.body} text-slate-300`}>
          改前端只加载样式规则，改数据库只加载事务规则，规则之间互不打架。
        </p>

        <SlideFileTreeDiff
          leftTitle="全局乱炖（18 条 alwaysApply）"
          rightTitle="按目录 globs 精准管辖"
          left={[
            { path: ".cursorrules", change: "deleted", note: "前端、SQL、测试规则全塞一个文件，互相冲突" },
            { path: "src/ui/Card.tsx", change: "modified", note: "改按钮样式时却被塞进 2000 字 SQL 规范" },
          ]}
          right={[
            { path: "AGENTS.md", change: "added", note: "只放 20 行全库总纲与禁止清单" },
            { path: ".cursor/rules/10-ui.mdc", change: "highlight", note: "globs: src/ui/** — 仅改界面时加载" },
            { path: ".cursor/rules/20-db.mdc", change: "highlight", note: "globs: src/db/** — 仅改库表时加载" },
            { path: ".cursor/rules/90-test-lock.mdc", change: "added", note: "globs: tests/** — 锁定黄金断言只读" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
