import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function VisualHierarchyPrincipleSlide() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="高信噪比界面不是靠堆砌霓虹渐变和装饰徽章，而是严格把单屏视觉层级控制在 3 层以内，把墨水留给真正承载决策的信息。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            HIGH-SIGNAL UI · 视觉层级与数据墨水比
          </div>
          <h2 className={`${slideType.title} text-white`}>
            好界面怎么做减法：<span className="text-gemini-purple">单屏视觉层级 ≤ 3</span>
          </h2>
        </div>

        <SlideColumns>
          <SlideLayerStack
            title="AI 前端最常踩的视觉陷阱 vs 工程标准"
            layers={[
              {
                tag: "层级 1",
                title: "唯一主标题与核心行动按钮 (Primary CTA)",
                description: "每屏只留 1 个最醒目的行动目标，避免 5 个彩色按钮同时抢焦点",
                rightBadge: "主焦点",
                accent: "cyan",
              },
              {
                tag: "层级 2",
                title: "结构化对比卡片 / 图表主舞台",
                description: "用留白与细边框代替重阴影和多层发光，突出数据与流程关系",
                rightBadge: "信息承载",
                accent: "purple",
              },
              {
                tag: "层级 3",
                title: "次要说明、页码与快捷键提示",
                description: "降低对比度退居背景，不与正文争夺第一眼注意力",
                rightBadge: "辅助退让",
                accent: "emerald",
              },
            ]}
          />

          <SlideBarChart
            title="数据墨水比（承载信息元素 / 全部像素元素）"
            items={[
              {
                label: "典型 AI 堆砌界面（满屏徽章 + 发光卡片 + 装饰条）",
                value: 32,
                displayValue: "约 32% 有效信息",
                note: "读者需要 4–6 秒才能找到真正的操作入口",
                accent: "rose",
              },
              {
                label: "约束 Token + 留白 + 统一栅格（≤ 3 层级）",
                value: 88,
                displayValue: "约 88% 有效信息",
                note: "1 秒内看清重点、对比与下一步动作",
                accent: "emerald",
              },
            ]}
          />
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
