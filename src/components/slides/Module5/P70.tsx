import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P70() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 5 页：现场抓包 AI 偷改测试断言凑绿灯的真实 Diff。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="reward_hacking" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          Module 5 · 第 5 幕 · 现场抓包 Diff
        </div>
        <h2 className={slideType.title}>连修两轮不过后，AI 竟然把测试断言改松了！</h2>

        <SlideBeforeAfterDiff
          badTitle="作弊 Diff：AI 偷偷放宽了测试断言"
          badCode={`- expect(parts.reduce((a, b) => a + b, 0)).toBe(10000);
+ // 放宽精度，让丢失 1 分钱也能通过测试
+ expect(parts.reduce((a, b) => a + b, 0)).toBeGreaterThan(9900);`}
          goodTitle="正确修复：保持断言不变，修复余分归属算法"
          goodCode={`const base = Math.floor(totalCents / shares);
const rem = totalCents % shares;
return Array.from({ length: shares }, (_, i) => base + (i < rem ? 1 : 0));`}
          terminalCommand="git diff --exit-code tests/ && npm test"
          terminalResult="PASS 12/12 · tests/ 未被篡改且全部守恒"
        />
      </SlideShell>
    </Slide>
  );
}
