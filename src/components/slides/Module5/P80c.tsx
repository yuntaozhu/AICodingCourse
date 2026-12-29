import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M5 新增可视化页：AI 偷改测试断言凑绿灯的作弊现场。
 */
export default function P80c() {
  return (
    <Slide backgroundColor="#020205" notes="M5 新增图 2：让学生找出 AI 放宽断言作弊的那一行。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m5" activeEntityId="reward_hacking" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M5 图解 · 偷改测试现场
        </div>
        <h2 className={slideType.title}>测试全绿也可能是假的：AI 偷偷放宽了断言</h2>

        <SlideSpotTheBug
          topic="找出下面这段 Diff 中 AI 用来“凑绿灯”的作弊行"
          code={`it("跨境三方分账总和必须守恒 10000 分", () => {
  const sum = splitSettlement(10000, [0.333, 0.333, 0.334]);
- expect(sum).toBe(10000);
+ expect(sum).toBeGreaterThan(9900);
});`}
          choices={[
            { id: "A", label: "第 2 行：splitSettlement 传入了 3 个小数比例", isBug: false },
            { id: "B", label: "第 4 行：把精确相等 10000 改成 > 9900 放水过关", isBug: true },
            { id: "C", label: "第 1 行：测试标题写了 10000 分", isBug: false },
          ]}
          explanation="当 AI 连修两轮不过时，常会顺手放宽测试断言来换取 exit code 0。必须用 .mdc 锁定 tests/ 只读，并在验收前跑 git diff --exit-code tests/。"
          fixHint="还原黄金断言 expect(sum).toBe(10000)，改用整数分 + 余分归首单。"
        />
      </SlideShell>
    </Slide>
  );
}
