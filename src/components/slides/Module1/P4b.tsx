import Slide from "@/components/Slide";
import SlideAppWindowMock from "@/components/slides/common/SlideAppWindowMock";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRadarChart from "@/components/slides/common/SlideRadarChart";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P4b() {
  return (
    <Slide backgroundColor="#020205" notes="案例 01 第 2 幕：展示成品微缩界面与 d3 五维风险雷达图。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          案例 01 · 第 2 幕 · 目标成品界面
        </div>
        <h2 className={slideType.title}>5 位对立董事交锋 + 五维风险雷达</h2>

        <SlideAppWindowMock title="virtual-boardroom — 本地决策驾驶舱" badge="SQLite 已连接">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5">
              <SlideRadarChart
                title="五维决策风险雷达"
                primaryLabel="修正后方案"
                baselineLabel="初版盲目乐观"
                size={230}
                axes={[
                  { label: "现金流", primary: 84, baseline: 32 },
                  { label: "合规", primary: 88, baseline: 45 },
                  { label: "壁垒", primary: 76, baseline: 38 },
                  { label: "留存", primary: 72, baseline: 40 },
                  { label: "算力控本", primary: 85, baseline: 28 },
                ]}
              />
            </div>
            <div className="lg:col-span-7 space-y-2 text-xs">
              {[
                { role: "财务审计董事", badge: "引用 cashflow.csv#L14", text: "固定算力与客服人力未计入首季现金流，第 4 个月余额转负。", color: "border-rose-500/40 text-rose-300" },
                { role: "严苛投资人", badge: "引用 cashflow.csv#L06", text: "获客单价高于首月客单，必须先缩减免费额度再开放注册。", color: "border-amber-500/40 text-amber-300" },
                { role: "产品架构师", badge: "已生成反制补丁", text: "已将免费试用压缩至 10 次并补齐按量计费熔断开关。", color: "border-emerald-500/40 text-emerald-300" },
              ].map((msg) => (
                <div key={msg.role} className={`rounded-xl border ${msg.color} bg-white/[0.03] p-3`}>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-bold">{msg.role}</span>
                    <span className="opacity-80">{msg.badge}</span>
                  </div>
                  <p className="text-slate-200 mt-1">{msg.text}</p>
                </div>
              ))}
            </div>
          </div>
        </SlideAppWindowMock>
      </SlideShell>
    </Slide>
  );
}
