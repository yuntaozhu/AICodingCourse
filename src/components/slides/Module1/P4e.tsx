import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P4e() {
  return (
    <Slide backgroundColor="#020205" notes="案例 01 第 5 幕：故意撤掉隔离后抓包财务董事顺从附和，对比自动化断言拦截。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="self_healing_test" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          案例 01 · 第 5 幕 · 翻车现场与断言抓包
        </div>
        <h2 className={slideType.title}>没加隔离与引用校验时，财务董事竟然一起喊“好”？</h2>

        <SlideBeforeAfterDiff
          badTitle="翻车：共享上下文，漏算固定算力成本"
          badCode={`// 共享历史导致 5 人顺从附和
const reply = await askAllInOneChat(proposal);
// 输出：“很有前景，现金流应该没问题！”`}
          goodTitle="修复：隔离角色 + 强制 CSV 行号校验"
          goodCode={`const cfo = await runIsolatedAgent("cfo.md", cashflowCsv);
expect(cfo.citations).toContain("cashflow.csv#L14");
expect(cfo.netMarginCents).toBeLessThan(0);`}
          terminalCommand="npm test -- tests/isolation.test.ts"
          terminalResult="PASS 4/4 · 已拦截漏引行号与角色串台"
        />
      </SlideShell>
    </Slide>
  );
}
