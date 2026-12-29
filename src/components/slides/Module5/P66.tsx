import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";
import { slideType } from "@/components/slides/slideTypography";

export default function P66() {
  return (
    <Slide backgroundColor="#020205" notes="M5 第 1 页：盲猜跨境结算代码的尾差与退款负余额漏洞。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="verbal_promise" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          Module 5 · 第 1 幕 · 戳破 AI 口头保证
        </div>
        <h2 className={slideType.title}>
          AI 信誓旦旦说“没问题”，这段结算代码会丢多少钱？
        </h2>

        <SlideSpotTheBug
          topic="跨境多币种分账结算"
          code={`export function splitPayout(totalUsd: number, shares: number) {
  const perShare = Math.round((totalUsd / shares) * 100) / 100;
  return Array(shares).fill(perShare);
}
// 当 100 美元由 3 家商户平分时：
// splitPayout(100, 3) => [33.33, 33.33, 33.33] (合计 99.99)`}
          choices={[
            { id: "A", label: "第 2 行浮点数四舍五入后，总和少 1 分钱对不上账", isBug: true },
            { id: "B", label: "Array.fill 不能填入数字", isBug: false },
            { id: "C", label: "TypeScript 不支持除法", isBug: false },
          ]}
          explanation="每笔分账丢 1 分钱，日均 10 万笔就会凭空损失 1000 美元，且财务对账永远平不了。"
          fixHint="全程用整数“分”计算，并把余数余分分配给首单，用测试断言总和守恒！"
        />
      </SlideShell>
    </Slide>
  );
}
