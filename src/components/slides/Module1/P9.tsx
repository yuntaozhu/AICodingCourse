import Slide from "@/components/Slide";
import SlideEvidenceChart from "@/components/slides/common/SlideEvidenceChart";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P9() {
  const rules = [
    { no: "红线 01", title: "单轮需求 <= 3 项", desc: "一次塞十个要求必漏约束，拆成小步逐个验绿。", color: "border-rose-500/40 text-rose-300" },
    { no: "红线 02", title: "报错直接给完整堆栈", desc: "别只说“报错了”，让 AI 自己读终端红字修复。", color: "border-amber-500/40 text-amber-300" },
    { no: "红线 03", title: "跑绿立刻打 Git 存档", desc: "改坏一秒回退正常版本，绝不带病叠新功能。", color: "border-emerald-500/40 text-emerald-300" },
    { no: "红线 04", title: "密钥绝不写进源码", desc: "统一放进 .env 环境变量，防止上传仓库泄密。", color: "border-cyan-500/40 text-cyan-300" },
  ];

  return (
    <Slide backgroundColor="#020205" notes="新手第一天保命四律：红线清楚、每步可回退。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="four_box_blueprint" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          保命四律 · 第一天防翻车仪表板
        </div>
        <h2 className={slideType.title}>守住这四条，避开 90% 新手返工坑</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {rules.map((r) => (
            <div key={r.no} className={`${slideLayout.card} ${r.color} p-3 space-y-1`}>
              <div className="text-[11px] font-mono font-bold">{r.no}</div>
              <div className="text-sm font-bold text-white">{r.title}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
        <SlideEvidenceChart
          title="遵守四律后的首日返工率变化（%）"
          unit="%"
          height={125}
          data={[
            { label: "无约束连续堆需求", value: 68, group: "negative" },
            { label: "遵守四律小步存档", value: 14, group: "positive" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
