import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P10() {
  return (
    <Slide backgroundColor="#020205" notes="全景路线图：M1 之后按四阶控制面走向 M2-M13 与六大外脑中枢。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          成长路线图 · Coding Everything
        </div>
        <h2 className={slideType.title}>从 M1 出发，四阶构建你的个人外脑与软件工厂</h2>

        <SlideFlowDiagram
          steps={[
            { step: "M1–M4", title: "外脑立法", detail: "本地知识索引 + 三层边界 + .mdc 规则", accent: "cyan" },
            { step: "M5–M8", title: "开发与抢救", detail: "防作弊自愈 + 安全加固 + 70% 拆层", accent: "purple" },
            { step: "M9–M12", title: "跨界编码一切", detail: "全栈排错 + 计算美学 + ACL 记忆库", accent: "emerald" },
            { step: "M13 + 12 课", title: "双轨毕业实战", detail: "衔接 6 大中枢 12 门专题实战课", accent: "amber" },
          ]}
        />

        <div className={`${slideLayout.card} border-emerald-500/35 bg-emerald-950/20 p-4 flex flex-wrap items-center justify-between gap-3`}>
          <div>
            <div className="text-xs font-mono text-emerald-300">课后立即行动</div>
            <div className="text-sm font-bold text-white mt-0.5">
              任选本课 3 个前沿案例之一，复制启动包在自己电脑跑通并完成下页测验
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono text-emerald-200">
            Next → M2 给 AI 建外脑
          </span>
        </div>
      </SlideShell>
    </Slide>
  );
}
