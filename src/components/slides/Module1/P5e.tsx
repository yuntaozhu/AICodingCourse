import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P5e() {
  return (
    <Slide backgroundColor="#020205" notes="案例 02 第 5 幕：100 组边界测试红变绿拦截。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="self_healing_test" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          案例 02 · 第 5 幕 · 100 组边界测试拦截实录
        </div>
        <h2 className={slideType.title}>动画再流畅，公式没过边界测试一样不能交卷</h2>

        <SlideBeforeAfterDiff
          badTitle="翻车：无下界截断，t=8s 算出 -18 m/s"
          badCode={`export function velocityAt(v0: number, decel: number, t: number) {
  return v0 - decel * t; // t 越大越往后倒车
}`}
          goodTitle="修复：物理截断 + 100 组极值断言保护"
          goodCode={`export function velocityAt(v0: number, decel: number, t: number) {
  if (!Number.isFinite(t) || t < 0) throw new Error("INVALID_T");
  return Math.max(0, v0 - decel * t);
}`}
          terminalCommand="npm test -- tests/bounds.test.ts"
          terminalResult="PASS 100/100 · 所有极值输入均 >= 0 且无 NaN"
        />
      </SlideShell>
    </Slide>
  );
}
