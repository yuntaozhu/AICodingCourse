import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M5 新增可视化页：测试第 1 轮红、第 2 轮修、第 3 轮绿的终端自愈全过程。
 */
export default function P80b() {
  return (
    <Slide backgroundColor="#020205" notes="M5 新增图 1：点击回放，看 3 轮终端自愈如何不改测试就修通尾差。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="self_healing_loop" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M5 图解 · 自愈回放
        </div>
        <h2 className={slideType.title}>测试由红变绿的三轮自愈：只修源码，不碰测试</h2>

        <SlideTerminalReplay
          title="self-heal-settlement.log"
          height={230}
          lines={[
            { text: "[Round 1] npm test -- tests/settlement.test.ts", tone: "cmd" },
            { text: "FAIL: expected 10000 cents, received 9999 cents (浮点舍入丢 1 分)", tone: "fail" },
            { text: "[Round 2] AI 尝试改 tests/ → 被 .mdc 只读锁拦截", tone: "warn" },
            { text: "[Round 2] 转而修改 src/settlement.ts：改为整数分 + 余数归首单", tone: "info" },
            { text: "[Round 3] npm test -- tests/settlement.test.ts", tone: "cmd" },
            { text: "PASS 12/12 · 尾差守恒对账全绿", tone: "pass" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
