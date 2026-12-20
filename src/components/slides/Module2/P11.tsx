import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P11() {
  return (
    <Slide
      backgroundColor="#050510"
      notes="Module 2: 上下文工程与知识库治理——用 4 格蓝图、wiki/INDEX.md 编译索引、.cursorignore 降噪与 kb-lint 体检管住大资料库。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className="text-gemini-cyan text-xs font-mono uppercase tracking-widest mb-2">
            Module 2 · 上下文工程与知识库治理
          </div>
          <h1 className={`${slideType.title} leading-tight text-white font-bold`}>
            用 4 格蓝图与三层索引<span className="text-gemini-purple">消除 Context Rot</span>
          </h1>
          <p className="text-sm sm:text-base font-mono text-gemini-purple/90 mt-2">
            .cursorignore 降噪 · wiki/INDEX.md 编译 · kb-lint 确定性体检 · 三文件最小切片
          </p>
        </div>

        <SlideColumns>
          <SlideBarChart
            title="单次请求上下文信噪比对比（模拟 10 万行仓库）"
            items={[
              {
                label: "无过滤全量 @Codebase（含 dist/ 与 lockfile）",
                value: 100,
                displayValue: "100% Token · 噪音 > 80%",
                note: "模型注意力被编译产物稀释，易把新字段改回旧版",
                accent: "rose",
              },
              {
                label: "配置 .cursorignore 排除产物与大资产",
                value: 42,
                displayValue: "42% Token · 召回显著提升",
                note: "屏蔽 dist/、*.lock、.env 与二进制静态资源",
                accent: "amber",
              },
              {
                label: "wiki/INDEX.md 目录 + 3 文件精准切片",
                value: 16,
                displayValue: "16% Token · 极高信噪比",
                note: "先读 INDEX.md 定位目标，再按需加载核心契约文件",
                accent: "emerald",
              },
            ]}
          />

          <SlideLayerStack
            title="Karpathy 三层知识库治理边界"
            layers={[
              {
                tag: "raw/",
                title: "原始权威来源快照",
                description: "保存网页剪藏、官网公告与讲义原文，附带 sourceUrl 与版本号",
                rightBadge: "只读保护",
                accent: "amber",
              },
              {
                tag: "wiki/",
                title: "INDEX.md + 双链概念卡",
                description: "存放个人批注与 [[双向链接]]，每次写入后通过 kb-lint 检查断链",
                rightBadge: "可增改",
                accent: "cyan",
              },
              {
                tag: "CLAUDE.md",
                title: "AI 读写宪法与红线",
                description: "声明禁止静默覆盖个人笔记、输出必须附带来源依据",
                rightBadge: "强约束",
                accent: "purple",
              },
            ]}
          />
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
