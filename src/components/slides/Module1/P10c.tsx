import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTimelineGantt from "@/components/slides/common/SlideTimelineGantt";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M1 新增可视化页：三个前沿案例过去团队开发 vs 现在单人开发的时间账。
 */
export default function P10c() {
  return (
    <Slide backgroundColor="#020205" notes="M1 新增图 2：切换团队开发与单人 AI Coding 时间线，看生产力跃迁。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="four_part_contract" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M1 图解 · 三个案例的时间账
        </div>
        <h2 className={slideType.title}>过去需要一个小团队做 6 周，现在一个人 2 天跑通</h2>

        <SlideTimelineGantt
          title="完成 3 个前沿软件产品的人天对比"
          unit="天"
          scenarios={[
            {
              name: "传统小团队",
              tasks: [
                { lane: "虚拟董事会", label: "前端+后端+数据库 (14天)", start: 0, end: 14, tone: "normal" },
                { lane: "论文实验室", label: "公式+图表+题库 (14天)", start: 14, end: 28, tone: "normal" },
                { lane: "数字分身", label: "索引+OCR+检索 (14天)", start: 28, end: 42, tone: "danger" },
              ],
            },
            {
              name: "个人 + AI Coding",
              tasks: [
                { lane: "虚拟董事会", label: "蓝图+5角色+测试", start: 0, end: 0.8, tone: "good" },
                { lane: "论文实验室", label: "纯函数+Mafs+错题", start: 0.8, end: 1.4, tone: "good" },
                { lane: "数字分身", label: "FTS5+只读+拒答", start: 1.4, end: 2, tone: "good" },
              ],
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
