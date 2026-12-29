import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTimelineGantt from "@/components/slides/common/SlideTimelineGantt";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M6 新增可视化页：无版本号乐观锁时的双人并发覆盖 vs 409 拦截时间线。
 */
export default function P90c() {
  return (
    <Slide backgroundColor="#020205" notes="M6 新增图 2：切换无锁覆盖与 409 乐观锁保护两条时间线。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M6 图解 · 双人并发覆盖
        </div>
        <h2 className={slideType.title}>两位运营同时改同一条提示词，后保存的把前一位盖掉了</h2>

        <SlideTimelineGantt
          title="并发编辑时间线：无锁静默覆盖 vs version 乐观锁"
          unit="秒"
          scenarios={[
            {
              name: "无版本号（静默丢稿）",
              tasks: [
                { lane: "编辑者 甲", label: "读取 v1 并修改", start: 0, end: 5, tone: "normal" },
                { lane: "编辑者 乙", label: "也读到 v1", start: 1, end: 6, tone: "normal" },
                { lane: "编辑者 甲", label: "保存成功", start: 5, end: 7, tone: "good" },
                { lane: "编辑者 乙", label: "覆盖甲的全部改动！", start: 6, end: 9, tone: "danger" },
              ],
            },
            {
              name: "加 version 字段（409 保护）",
              tasks: [
                { lane: "编辑者 甲", label: "读 v1 → 保存升为 v2", start: 0, end: 7, tone: "good" },
                { lane: "编辑者 乙", label: "带 v1 提交", start: 1, end: 7, tone: "normal" },
                { lane: "编辑者 乙", label: "命中 WHERE version=1 失败 → 409 提示合并", start: 7, end: 9, tone: "good" },
              ],
            },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
