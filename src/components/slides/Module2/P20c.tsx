import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTokenBudgetBar from "@/components/slides/common/SlideTokenBudgetBar";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M2 新增可视化页：用 Token 预算堆叠条现场拖动 50 篇论文，看什么时候溢出窗口。
 */
export default function P20c() {
  return (
    <Slide backgroundColor="#020205" notes="M2 新增图 2：拖动论文数量到 50 篇，观察 128k 窗口如何直接溢出。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m2" activeEntityId="token_budget" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M2 图解 · 窗口预算账
        </div>
        <h2 className={slideType.title}>50 篇论文全塞进对话窗口，算一笔账</h2>
        <p className={`${slideType.body} text-slate-300`}>
          每篇研报约 3.2k Token。拖动滑块，看窗口何时进入黄线警告、何时彻底溢出。
        </p>

        <SlideTokenBudgetBar
          title="128k 上下文窗口预算模拟（单位：Token）"
          capacity={128000}
          fixed={[
            { label: "系统规则与工具定义", tokens: 8000, color: "#a78bfa" },
            { label: "多轮对话历史", tokens: 18000, color: "#fbbf24" },
          ]}
          perItem={{ label: "完整论文原文", tokens: 3200, color: "#38bdf8" }}
          maxItems={50}
          defaultItems={35}
        />
      </SlideShell>
    </Slide>
  );
}
