import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideVisualSplit from "@/components/slides/common/SlideVisualSplit";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P4a() {
  return (
    <Slide backgroundColor="#020205" notes="案例 01 第 1 幕：揭露网页大模型的顺从偏见。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="web_chat_wall" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          案例 01 · 第 1 幕 · 编码决策
        </div>
        <h2 className={slideType.title}>《私人战略虚拟董事会》：网页 AI 为何只会夸你？</h2>

        <SlideVisualSplit
          imageSrc="/assets/slides/m1-case1-boardroom.jpg"
          imageAlt="五位 AI 董事环绕全息现金流表与风险雷达图"
        >
          <div className={`${slideLayout.card} border-rose-500/35 bg-rose-950/20 p-3.5 space-y-1`}>
            <div className="text-xs font-mono text-rose-300">网页聊天框的顺从偏见</div>
            <p className="text-xs text-slate-200 leading-relaxed">
              问“要不要拿 3 万元做垂直 AI SaaS”，网页 AI 往往顺着你的期待夸 300 字前景，几个角色挤在同一对话里很快串台。
            </p>
          </div>
          <div className={`${slideLayout.card} border-emerald-500/35 bg-emerald-950/20 p-3.5 space-y-1`}>
            <div className="text-xs font-mono text-emerald-300">前沿探讨议题</div>
            <p className="text-xs text-slate-200 leading-relaxed">
              如何用本地代码隔离 5 位立场对立的董事，逼它们读取真实 `cashflow.csv` 互相挑刺？
            </p>
          </div>
        </SlideVisualSplit>
      </SlideShell>
    </Slide>
  );
}
