import Slide from "@/components/Slide";

export default function P90() {
  return (
    <Slide backgroundColor="#020205" notes="最后，我们要谈谈钱和未来。在最后一模块中，我们将探讨 AI Native 的 ROI（投资回报率）以及如何度量效能。同时，我们将揭开‘AI 架构大脑’的神秘面纱。准备好迎接最后的巅峰了吗？">
      <div className="flex flex-col justify-center items-center h-full text-center">
        <div className="text-gemini-purple text-sm font-mono mb-4 tracking-widest uppercase opacity-70">Final Module</div>
        <h2 className="slide-title mb-8 font-bold">ROI 与进化：<br /><span className="text-gemini-cyan italic">效能度量新标准与 AI 架构大脑</span></h2>
        <div className="h-1 w-32 bg-gemini-purple mb-12"></div>
        <div className="px-10 py-6 bg-white/5 rounded-2xl border border-gemini-cyan/30">
          <p className="text-xl opacity-80">下一站：Module 7 · 效能 ROI 与 AI 架构大脑</p>
        </div>
      </div>
    </Slide>
  );
}
