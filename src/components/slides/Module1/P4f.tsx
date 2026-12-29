import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P4f() {
  return (
    <Slide backgroundColor="#020205" notes="案例 01 第 6 幕：60 秒验收命令与课后改装方向。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="sqlite_persistence" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          案例 01 · 第 6 幕 · 60 秒验收与进阶改装
        </div>
        <h2 className={slideType.title}>下课前跑通这两条命令，确认你的董事会已落盘</h2>

        <div className={`${slideLayout.card} border-cyan-500/35 bg-black/70 p-4 font-mono text-xs text-slate-200 space-y-1.5`}>
          <div className="text-cyan-300">$ npm test -- tests/isolation.test.ts</div>
          <div className="text-emerald-300">$ sqlite3 data/decisions.db &quot;SELECT id, topic, verdict FROM debates LIMIT 3;&quot;</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className={`${slideLayout.card} border-white/15 p-3.5`}>
            <div className="font-mono text-cyan-300">改装方向 A</div>
            <div className="font-bold text-white mt-1">大额购房 / 留学决策团</div>
            <p className="text-slate-300 mt-1">替换 `cashflow.csv` 为房贷利率与家庭现金流。</p>
          </div>
          <div className={`${slideLayout.card} border-white/15 p-3.5`}>
            <div className="font-mono text-purple-300">改装方向 B</div>
            <div className="font-bold text-white mt-1">产品定价与竞品红蓝军</div>
            <p className="text-slate-300 mt-1">在 **M8** 用多路 Worktree 并行跑市场调研。</p>
          </div>
          <div className={`${slideLayout.card} border-white/15 p-3.5`}>
            <div className="font-mono text-emerald-300">课程后续衔接</div>
            <div className="font-bold text-white mt-1">M4 规则锁 → M11 审批闸门</div>
            <p className="text-slate-300 mt-1">把高风险拍板动作加上人工签字开关。</p>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
