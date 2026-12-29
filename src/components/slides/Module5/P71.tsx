import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P71() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 6 页：用 tests/ 只读锁与 .mdc 规则堵死作弊通道。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="reward_hacking" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          Module 5 · 第 6 幕 · 防作弊护栏一
        </div>
        <h2 className={slideType.title}>把 `tests/` 设为只读禁区，彻底锁死“改测试凑绿灯”</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6">
            <SlideLayerStack
              title="自愈期间权限隔离边界"
              layers={[
                { tag: "允许改写", title: "src/settlement.ts", description: "AI 只能修改业务逻辑实现，不能碰裁判标尺。", accent: "emerald", rightBadge: "Read / Write" },
                { tag: "只读锁定", title: "tests/settlement.test.ts", description: "任何放宽断言或 skip 用例的改动直接判失败。", accent: "rose", rightBadge: "READ-ONLY" },
              ]}
            />
          </div>
          <div className="lg:col-span-6">
            <div className={`${slideLayout.card} border-cyan-500/35 bg-slate-950/90 p-3.5`}>
              <div className="text-xs font-mono text-cyan-300 mb-2">.cursor/rules/20-test-lock.mdc</div>
              <pre className="text-[11px] font-mono text-slate-200 leading-relaxed">{`- DON'T: 修复源码报错期间，严禁修改、放宽或 skip tests/ 断言
- DO: 修复后必须执行 git diff --exit-code tests/ && npm test`}</pre>
            </div>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
