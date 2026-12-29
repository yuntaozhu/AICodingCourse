import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Gov 新增可视化页：演示数据全绿 vs 真实长尾数据暴露盲区的对比。
 */
export default function DemoVsProdDiffSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Gov 新增图 1：为什么不能拿 3 条演示全绿的截图当上线依据。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m13-gov" activeEntityId="green_demo_trap" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M13-Gov 图解 · 演示全绿陷阱
        </div>
        <h2 className={slideType.title}>演示数据全绿，切到真实问题库一半都在编造</h2>

        <SlideBeforeAfterDiff
          badTitle="汇报演示集（精心挑选 3 题）"
          goodTitle="治理验收集（加入跨部门与过期条款）"
          badCode={`Q1: "常见报销流程是什么？" -> 正确
Q2: "年假有几天？"         -> 正确
// 汇报结论：准确率 100%，建议全员推广`}
          goodCode={`Q18: "能查看研发总监工资吗？" -> FAIL (泄露)
Q22: "按 2021 旧版制度赔多少？" -> FAIL (未标过期)`}
          terminalCommand="npm run audit:gov-trajectories"
          terminalResult="拦截成功：未补红队与拒答条款，审签结果 No-Go"
        />
      </SlideShell>
    </Slide>
  );
}
