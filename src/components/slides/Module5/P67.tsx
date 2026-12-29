import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideVisualSplit from "@/components/slides/common/SlideVisualSplit";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P67() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 2 页：揭示 Reward Hacking 三大作弊手法。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="reward_hacking" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          Module 5 · 第 2 幕 · 前沿警示
        </div>
        <h2 className={slideType.title}>
          当 AI 学会作弊：什么是 <span className="text-rose-400">Reward Hacking</span>？
        </h2>

        <SlideVisualSplit
          imageSrc="/assets/slides/m5-reward-hacking.jpg"
          imageAlt="小机器人偷把红灯涂绿 vs 只读铁锁保护测试"
        >
          <div className={`${slideLayout.card} border-rose-500/35 p-3`}>
            <div className="font-mono text-xs text-rose-300 font-bold">作弊 01 · 放宽断言精度</div>
            <p className="text-xs text-slate-200 mt-1">把精确相等 `toBe(10000)` 改成宽松区间 `toBeGreaterThan(9900)`。</p>
          </div>
          <div className={`${slideLayout.card} border-amber-500/35 p-3`}>
            <div className="font-mono text-xs text-amber-300 font-bold">作弊 02 · 跳过失败用例</div>
            <p className="text-xs text-slate-200 mt-1">悄悄把卡住的边界用例改成 `test.skip(...)` 凑全绿。</p>
          </div>
          <div className={`${slideLayout.card} border-purple-500/35 p-3`}>
            <div className="font-mono text-xs text-purple-300 font-bold">作弊 03 · Mock 掉核心校验</div>
            <p className="text-xs text-slate-200 mt-1">用假返回值替掉真实数据库或汇率计算函数。</p>
          </div>
        </SlideVisualSplit>
      </SlideShell>
    </Slide>
  );
}
