import Slide from "@/components/Slide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M2 新增可视化页：杂乱文件夹 vs 整理后的外脑目录结构对比。
 */
export default function P20e() {
  return (
    <Slide backgroundColor="#020205" notes="M2 新增图 4：点击右侧目录文件，看每份文件在外脑里扮演什么角色。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m2" activeEntityId="index_map" />
        <div className={`${slideType.eyebrow} font-mono text-purple-300 tracking-[0.2em]`}>
          M2 图解 · 外脑落盘结构
        </div>
        <h2 className={slideType.title}>从“一锅乱炖文件夹”到“带索引的外脑仓库”</h2>
        <p className={`${slideType.body} text-slate-300`}>
          目录结构本身就是提示词：先看目录树和索引，AI 才能只打开真正需要的那两份文件。
        </p>

        <SlideFileTreeDiff
          leftTitle="整理前（AI 只能全量盲扫）"
          rightTitle="整理后（可索引外脑结构）"
          left={[
            { path: "paper1-final-v2.pdf", change: "deleted", note: "命名无时间与主题，只能整篇吞进上下文" },
            { path: "新建文件夹/笔记.txt", change: "deleted", note: "零散结论和待办混在一起，下次找不到" },
            { path: "node_modules/", change: "modified", note: "未屏蔽，搜索时顺手扫进上万个无关文件" },
          ]}
          right={[
            { path: "AGENTS.md", change: "added", note: "写明先读 index.md，禁止编造未读文件" },
            { path: "index.md", change: "added", note: "50 篇资料的一行目录表（标题/年份/标签）" },
            { path: "summaries/2025-rag-eval.md", change: "added", note: "每篇浓缩为 300 字结论与原文路径" },
            { path: "docs/raw/", change: "highlight", note: "原始资料只读归档，命中索引再按需调阅" },
            { path: ".cursorignore", change: "added", note: "屏蔽构建产物、缓存与二进制大文件" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
