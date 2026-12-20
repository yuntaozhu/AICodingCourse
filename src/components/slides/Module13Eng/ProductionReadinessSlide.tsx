import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function ProductionReadinessSlide() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="工程版 Capstone 要求把全栈鉴权、运行时 ACL 知识库、双层 Eval 与 OTel 可观测性串联成可独立交付的生产级系统。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            M13-ENG CAPSTONE · 生产级工程验收全景
          </div>
          <h2 className={`${slideType.title} text-white`}>
            工程版 Capstone：<span className="text-emerald-400">四层联动放行总览</span>
          </h2>
        </div>

        <SlideFlowDiagram
          steps={[
            { step: "1 · 静态门禁", title: "tsc + eslint + copy", detail: "零类型错误与敏感词泄漏", accent: "cyan" },
            { step: "2 · 权限沙箱", title: "ACL Pre-filter", detail: "跨租户与过期召回严格为 0", accent: "purple" },
            { step: "3 · 双层 Eval", title: "Recall + Faithfulness", detail: "无证据探针 100% 拒答", accent: "amber" },
            { step: "4 · 交付归档", title: "Evidence + Handoff", detail: "附可复现日志与回滚预案", accent: "emerald" },
          ]}
        />

        <SlideColumns>
          <SlideLayerStack
            title="生产级 Agent 系统最小完备栈"
            layers={[
              {
                tag: "控制面",
                title: "AGENTS.md + .mdc 护栏 + 预算熔断器",
                description: "限制 maxSteps、单次费用上限与工具写权限白名单",
                rightBadge: "防失控",
                accent: "cyan",
              },
              {
                tag: "数据面",
                title: "PostgreSQL RLS / 三层 Wiki + Tombstone 淘汰",
                description: "确保运行时检索严格遵循租户隔离与版本时效",
                rightBadge: "防泄漏",
                accent: "purple",
              },
              {
                tag: "观测面",
                title: "OTel Trace + 固定回归集 CI 门禁",
                description: "每次发布前自动跑通关键探针与负向安全用例",
                rightBadge: "可审计",
                accent: "emerald",
              },
            ]}
          />
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-center gap-2 text-xs">
            <div className="font-mono text-cyan-300 font-semibold">Capstone 毕业标准</div>
            <p className="text-slate-200 leading-relaxed">
              不以“Demo 看起来能跑”作为终点，而是以“具备完整负向测试、权限隔离证据与清晰 Handoff 文档”的可维护仓库作为交付标准。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
