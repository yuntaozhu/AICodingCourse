import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P9() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="把今天这 3 个案例放回整套课程版图：AI Coding 带来的不只是写代码提速，而是软件平权——从人适应大厂通用 App，变成软件为你而生。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-5">
        <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-[0.2em]`}>
          软件平权的未来
        </div>
        <h2 className={slideType.title}>
          从“人适应软件”，到“软件为你而生”
        </h2>

        <SlideFlowDiagram
          className="max-w-5xl"
          steps={[
            {
              step: "过去 · 大厂通用 App",
              title: "千人一面、功能冗余",
              detail: "为了 10% 的刚需，忍受 90% 用不上的按钮与广告",
              accent: "cyan",
            },
            {
              step: "转折 · SaaS 订阅时代",
              title: "按月付费、数据上云",
              detail: "工具越来越贵，但私人数据与规则散落在各家服务器",
              accent: "purple",
            },
            {
              step: "未来 · AI Coding 时代",
              title: "一人成团、按需造软件",
              detail: "为自己的决策、学习与记忆定制软件，源码与数据全归自己",
              accent: "emerald",
            },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className={`${slideLayout.card} border-cyan-500/30 p-3.5 text-xs text-slate-200`}>
            <strong className="text-cyan-300">私人虚拟董事会</strong> → 对应后续「意志 · 决策与风控」专题
          </div>
          <div className={`${slideLayout.card} border-purple-500/30 p-3.5 text-xs text-slate-200`}>
            <strong className="text-purple-300">可玩的交互实验室</strong> → 对应后续「左脑 · 数理与仿真」专题
          </div>
          <div className={`${slideLayout.card} border-emerald-500/30 p-3.5 text-xs text-slate-200`}>
            <strong className="text-emerald-300">本地个人记忆分身</strong> → 对应后续「核心 · 第二外脑」专题
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
