import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P6f() {
  return (
    <Slide backgroundColor="#020205" notes="案例 03 第 6 幕：物理断网实测秒搜与 M2/M12 外脑衔接。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="sqlite_persistence" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          案例 03 · 第 6 幕 · 物理断网 60 秒验收
        </div>
        <h2 className={slideType.title}>拔掉网线也能 18ms 命中原图，开启你的个人第二大脑</h2>

        <SlideEvidenceChart
          title="断网环境下检索 2,400 份私人素材响应耗时"
          unit="ms"
          height={145}
          data={[
            { label: "本地 SQLite FTS5 索引（本案）", value: 18, group: "positive" },
            { label: "人肉翻文件夹/相册查找", value: 1800, group: "negative" },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className={`${slideLayout.card} border-cyan-500/35 p-3.5`}>
            <div className="font-mono text-cyan-300 font-semibold">验收检查点</div>
            <p className="text-slate-200 mt-1">断网搜“三个月前白板草图”，秒开原图且原件零改动。</p>
          </div>
          <div className={`${slideLayout.card} border-emerald-500/35 p-3.5`}>
            <div className="font-mono text-emerald-300 font-semibold">后续课程衔接</div>
            <p className="text-slate-200 mt-1">在 **M2 / M12** 与《个人第二大脑 (OS)》专题课深入。</p>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
