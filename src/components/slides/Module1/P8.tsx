import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P8() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="身份转换：从盲聊提问者升级为需求验收官，结合 METR 2025 实证提醒大家为何没有门禁反而更慢。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="self_healing_test" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          身份转换 · 软件验收官日常四步
        </div>
        <h2 className={slideType.title}>
          不再靠感觉“抽卡”，用四步把控制权握在手里
        </h2>

        <SlideFlowDiagram
          steps={[
            { step: "01", title: "定规格红线", detail: "先写清输入边界与禁改目录", accent: "cyan" },
            { step: "02", title: "多文件执行", detail: "AI 在本地文件夹同步落盘", accent: "purple" },
            { step: "03", title: "跑自动红绿灯", detail: "用脚本与测试输出退出码", accent: "emerald" },
            { step: "04", title: "审 Diff 存档", detail: "核验改动范围并 Git 留痕", accent: "amber" },
          ]}
        />

        <SlideEvidenceChart
          title="METR 2025 实证警示：无边界盲聊为何“越用越慢”？"
          subtitle="16 名资深开发者完成 246 个真实任务：主观自认变快，实际返工拖慢 19%"
          unit="%"
          height={145}
          data={[
            { label: "开发者主观体感提速", value: 22, group: "neutral" },
            { label: "无门禁实际完成耗时变化", value: -19, group: "negative" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
