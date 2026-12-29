import NarrativeAnchorSlide from "@/components/slides/common/NarrativeAnchorSlide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";

/** 验真 Sandpack / 同台对抗落点 + 双半区测功机横切 */
export default function P74e() {
  return (
    <NarrativeAnchorSlide
      sourceKbModuleCode="M5"
      eyebrow="BAKEOFF · 冻结测试 vs 自由自愈 · 双半区测功机"
      title="同台对抗：tests/ 只读 + 换代测功机"
      lead="Coding Everything：闸②验真。AI 改断言凑绿灯是让渡主权；测功机防换代漂移。"
      bullets={[
        "对抗台：一侧冻结黄金测试（只读），一侧允许自愈——抓「改测试过关」。",
        "双半区测功机：一半历史成功样本防退化，一半硬骨头探新能力上限。",
        "熔断：自愈 2–3 轮仍失败 → HITL，禁止无限改断言。",
      ]}
      visual={
        <SlideBeforeAfterDiff
          badTitle="自由自愈（AI 顺手改 tests/）"
          goodTitle="黄金测试只读 + 3 轮熔断"
          badCode={`- expect(totalCents).toBe(10000);
+ expect(totalCents).toBeGreaterThan(9900); // 凑绿灯`}
          goodCode={`// .mdc 锁定 tests/ 只读，只准修 src/settlement.ts
expect(totalCents).toBe(10000); // 3 轮未过则交人工`}
          terminalCommand="git diff --exit-code tests/ && npm test"
          terminalResult="PASS: 黄金断言零改动，整数分守恒对账通过"
        />
      }
      callout="冷却后脱 AI：口述为何不能把 tests 交给 Agent 随意改。"
      calloutTone="warn"
      gates={["verify", "decide"]}
      verifyHint="npm test exit 0 且未改黄金断言"
      humanDecide="测试是否只读 / 是否放行自愈"
      footer="外脑：dod-frozen-tests-policy.md"
    />
  );
}
