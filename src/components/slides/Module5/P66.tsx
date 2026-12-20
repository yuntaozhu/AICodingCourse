import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart, SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P66() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="欢迎来到第五模块。在 AI Native 时代，最危险的行为就是继续用人力去‘验收’ AI 的产出。我们要构建的是一个自动化的、确定性的评估门禁。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className="text-gemini-purple text-xs font-mono mb-2 tracking-widest uppercase">
            Module 5 · DoD 完成定义与终端自愈
          </div>
          <h1 className={`${slideType.title} leading-tight font-bold text-white`}>
            评估与验收：<span className="text-gemini-cyan">拒绝给 AI 当 QA</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl">
            从“人工肉眼抽检”升级为“确定性脚本自愈”：让 AI 在交付给你之前自己先过一遍硬门禁。
          </p>
        </div>

        <SlideFlowDiagram
          steps={[
            {
              step: "1 · 生成变更",
              title: "AI 编写实现代码",
              detail: "按 Plan 蓝图修改目标文件",
              accent: "cyan",
            },
            {
              step: "2 · 确定性门禁",
              title: "tsc + lint + 单测",
              detail: "秒级跑完静态与回归检查",
              accent: "purple",
            },
            {
              step: "3 · 自动自愈",
              title: "读取报错定向修复",
              detail: "未全绿前不允许向人交差",
              accent: "amber",
            },
            {
              step: "4 · 人类复核",
              title: "只审关键 Diff 与边界",
              detail: "省去 80% 机械排错时间",
              accent: "emerald",
            },
          ]}
        />

        <SlideColumns>
          <SlideBarChart
            title="人工验收 vs DoD 自动门禁 · 返工拦截效率对比"
            items={[
              {
                label: "纯人工肉眼检查（易漏掉隐性回归）",
                value: 38,
                displayValue: "拦截约 38% · 耗时高",
                accent: "rose",
              },
              {
                label: "类型检查 + Lint + 关键负向单测自动拦截",
                value: 94,
                displayValue: "拦截 > 94% · 30 秒内反馈",
                accent: "emerald",
              },
            ]}
          />
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-center gap-2 text-xs">
            <div className="font-mono text-cyan-300 font-semibold">本模块核心原则</div>
            <p className="text-slate-200 leading-relaxed">
              凡是能用 <code className="text-cyan-300">tsc --noEmit</code>、<code className="text-cyan-300">eslint</code>、契约单测与 Playwright 断言验证的问题，绝不留给人工眼睛去猜。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
