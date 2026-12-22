import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P5() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="案例 02：《把枯燥资料变成可玩的交互实验室》。代表软件按需生成（Software on Demand）的未来：厚教材不再是死文字，而是可拖拽滑块的动态仿真实验室。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`${slideType.eyebrow} font-mono text-gemini-purple`}>
            案例 02 · 学习与仿真
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] font-mono text-amber-200">
            过去需 6 人互动科普团队 × 2.5 个月
          </span>
        </div>
        <h2 className={slideType.title}>
          《把枯燥资料变成“可玩的交互实验室”》
        </h2>

        <SlideColumns>
          <div className={`${slideLayout.card} border-rose-500/30`}>
            <div className="text-xs font-mono text-rose-300 mb-2">过去：死板教材 & 算错公式的一次性网页</div>
            <ul className={`space-y-2 ${slideType.body}`}>
              <li>• 60 页物理/经济教材 PDF 读完就忘，网页 AI 只会吐出干巴巴的文字摘要。</li>
              <li>• 就算在 Canvas 画个小动画，公式常偷偷算错（如把速度算成负数），刷新页面学习记录也没了。</li>
            </ul>
          </div>

          <div className={`${slideLayout.card} border-cyan-500/35`}>
            <div className="text-xs font-mono text-cyan-300 mb-2">现在：按需造一座私人交互实验室</div>
            <ul className={`space-y-2 ${slideType.body}`}>
              <li>• <strong className="text-white">拖滑块看规律：</strong>把论文或课程视频里的模型变成可调参数的动态仿真曲线。</li>
              <li>• <strong className="text-white">确定性边界测试：</strong>100 组极端参数自动拦截假公式，薄弱环节写入本地 SQLite 档案。</li>
            </ul>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
