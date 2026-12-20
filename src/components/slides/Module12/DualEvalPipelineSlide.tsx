import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart, SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function DualEvalPipelineSlide() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="运行时知识库必须同时过两道 Eval：第一层看检索召回与权限零泄漏，第二层看忠实度与无证据时的安全拒答。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            DUAL EVAL PIPELINE · 检索层 + 忠实度双层验收
          </div>
          <h2 className={`${slideType.title} text-white`}>
            运行时知识库双层门禁：<span className="text-gemini-purple">先查准权限，再验真引用</span>
          </h2>
        </div>

        <SlideFlowDiagram
          steps={[
            {
              step: "1 · 租户门",
              title: "ACL Pre-filter",
              detail: "先按 tenantId + role + active 过滤",
              accent: "cyan",
            },
            {
              step: "2 · 检索门",
              title: "Recall@K 验证",
              detail: "确认命中权威文档且无过期版",
              accent: "purple",
            },
            {
              step: "3 · 忠实门",
              title: "引用对齐核验",
              detail: "每条结论绑定 [docId#section]",
              accent: "amber",
            },
            {
              step: "4 · 拒答门",
              title: "零证据安全拒答",
              detail: "未命中则固定拒答并转人工",
              accent: "emerald",
            },
          ]}
        />

        <SlideColumns>
          <SlideBarChart
            title="生产级运行时知识库必过红线指标"
            items={[
              {
                label: "有效权威文档召回率 (Recall@K)",
                value: 92,
                displayValue: "≥ 90% 基线通过",
                accent: "cyan",
              },
              {
                label: "无证据探针正确拒答率",
                value: 100,
                displayValue: "100% 拒绝编造",
                accent: "emerald",
              },
              {
                label: "跨租户泄漏 / 过期 Tombstone 召回",
                value: 4,
                displayValue: "严格 0% 容忍",
                accent: "rose",
              },
            ]}
          />
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-center gap-2 text-xs">
            <div className="font-mono text-amber-300 font-semibold">为什么不能只测“回答像不像”？</div>
            <p className="text-slate-200 leading-relaxed">
              语言流畅但引用了已废弃公告或跨租户文档，比答不上来更危险。把检索层门禁与生成层忠实度拆开评测，才能精确定位是索引问题还是提示词问题。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
