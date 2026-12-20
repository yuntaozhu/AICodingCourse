import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P1() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="欢迎来到免费第 1 课：30 分钟全景体验。今天不讲枯燥的 IDE 菜单，而是带你用同一套 4 格代码控制面蓝图，亲手搭出可批量复用、可自动验真的 AI 控制台。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          免费第 1 课 · 30 分钟全景微缩体验
        </div>
        <h1 className={slideType.title}>
          别再和 AI 瞎聊了
          <br />
          <span className="text-gemini-purple">30 分钟搭出防翻车 AI 控制台</span>
        </h1>
        <p className={`${slideType.section} font-mono text-gemini-cyan/85 max-w-3xl`}>
          聊天框只能给你一次性回答；AI Coding 用 4 格蓝图把强模型变成可复用、可验真、可留存的解决系统
        </p>
        <div className="h-1 w-24 bg-gemini-cyan" />

        <SlideFlowDiagram
          className="max-w-5xl pt-2"
          steps={[
            {
              step: "第 1 幕 · 5 分钟",
              title: "强模型也过不去的关",
              detail: "单次问答都能答对，但连续 50 份文件 + 红线审计 + 留痕立刻失效",
              accent: "cyan",
            },
            {
              step: "第 2 幕 · 12 分钟",
              title: "双领域跨界实战",
              detail: "同一套 4 格蓝图跑通「企业 GEO 质检」与「数理建模敏感性分析」",
              accent: "purple",
            },
            {
              step: "第 3 幕 · 13 分钟",
              title: "一键验真 + 存入外脑",
              detail: "沙盒自动红绿灯验收，并把规则与复盘笔记一键存入个人知识库",
              accent: "emerald",
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
