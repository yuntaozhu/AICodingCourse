import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M10 新增可视化页：紫蓝渐变 AI 模板味 vs 离散设计令牌 Linear 级看板对比。
 */
export default function SlopDiffSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M10 新增图 1：直观对比 AI 默认渐变模板与离散令牌约束后的代码差异。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m10" activeEntityId="design_tokens" />
        <div className={`${slideType.eyebrow} font-mono text-purple-300 tracking-[0.2em]`}>
          M10 图解 · 模板味从哪来
        </div>
        <h2 className={slideType.title}>删掉“紫蓝渐变 + 随意圆角”，改用离散令牌</h2>

        <SlideBeforeAfterDiff
          badTitle="AI 默认模板味（Slop）"
          goodTitle="离散令牌约束（Linear 级看板）"
          badCode={`<div className="bg-gradient-to-r from-purple-600 to-blue-500 rounded-[19px] p-[23px] shadow-2xl">
  <span className="text-gray-400">关键指标</span>
</div>`}
          goodCode={`<div className="bg-surface-1 border border-hairline rounded-lg p-4">
  <span className="text-ink-secondary text-xs font-mono">关键指标</span>
</div>`}
          terminalCommand="npm run audit:a11y-tokens"
          terminalResult="对比度 7.4:1 (AA 达标) · 0 个任意像素值"
        />
      </SlideShell>
    </Slide>
  );
}
