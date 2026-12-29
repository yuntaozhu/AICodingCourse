import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRadarChart from "@/components/slides/common/SlideRadarChart";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P69() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 4 页：先立 12 条高敏边界测试再写业务实现。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="deterministic_gate" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          Module 5 · 第 4 幕 · 红绿灯先行
        </div>
        <h2 className={slideType.title}>先写出 12 条高敏边界测试，再让 AI 写实现</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5">
            <SlideRadarChart
              title="12 条边界测试覆盖象限"
              primaryLabel="边界测试网"
              baselineLabel="无测试盲写"
              size={240}
              axes={[
                { label: "尾差守恒", primary: 100, baseline: 15 },
                { label: "循环汇率", primary: 95, baseline: 20 },
                { label: "部分退单", primary: 95, baseline: 10 },
                { label: "负数拦截", primary: 100, baseline: 25 },
              ]}
            />
          </div>
          <div className="lg:col-span-7 space-y-2.5">
            <div className={`${slideLayout.card} border-cyan-500/35 bg-slate-950/90 p-3.5`}>
              <div className="text-xs font-mono text-cyan-300 mb-2">tests/settlement.test.ts 核心守恒断言</div>
              <pre className="text-[11px] font-mono text-slate-200 leading-relaxed overflow-x-auto">{`test("10000 分 3 人平分总和必须严格等于 10000", () => {
  const parts = splitCents(10000, 3);
  expect(parts).toEqual([3334, 3333, 3333]);
  expect(parts.reduce((a, b) => a + b, 0)).toBe(10000);
});`}</pre>
            </div>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
