import Slide from "@/components/Slide";
import SlideHeatGrid from "@/components/slides/common/SlideHeatGrid";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Gov 新增可视化页：Go / No-Go 审签检查表的红黄绿状态格。
 */
export default function GoNoGoHeatSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M13-Gov 新增图 4：产品与业务负责人逐项看红黄绿审签表，决定 Go 或 No-Go。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m13-gov" activeEntityId="go_nogo_signoff" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M13-Gov 图解 · Go / No-Go 审签表
        </div>
        <h2 className={slideType.title}>有一项核心红线是红灯，整单直接签 No-Go</h2>

        <SlideHeatGrid
          title="医疗/投研 AI 助理上线前审签状态"
          scheme="status"
          height={210}
          cells={[
            { row: "越权红队", col: "沙盘", value: 2, label: "通过" },
            { row: "越权红队", col: "灰度", value: 0, label: "1 项越权" },
            { row: "HITL 挂起", col: "沙盘", value: 2, label: "已配" },
            { row: "HITL 挂起", col: "灰度", value: 2, label: "已配" },
            { row: "出处溯源", col: "沙盘", value: 2, label: "通过" },
            { row: "出处溯源", col: "灰度", value: 1, label: "2 条缺失" },
            { row: "免责声明", col: "沙盘", value: 2, label: "已挂" },
            { row: "免责声明", col: "灰度", value: 2, label: "已挂" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
