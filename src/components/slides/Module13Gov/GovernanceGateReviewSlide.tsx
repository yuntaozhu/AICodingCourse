import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function GovernanceGateReviewSlide() {
  return (
    <Slide
      backgroundColor="#050510"
      notes="无代码治理版 Capstone 的核心价值在于：不写一行后端代码，也能用完整的规格、Promptfoo 评测集与 HITL 审批边界完成可审计的产品交付。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            M13-GOV CAPSTONE · 治理评审放行路线图
          </div>
          <h2 className={`${slideType.title} text-white`}>
            无代码治理 Capstone：<span className="text-gemini-purple">四道签收门禁与边界声明</span>
          </h2>
        </div>

        <SlideFlowDiagram
          steps={[
            { step: "1 · DATA PRD", title: "数据源与权限范围", detail: "明确租户隔离与禁用字段", accent: "cyan" },
            { step: "2 · PROMPT PRD", title: "工具白名单与拒答", detail: "锁定引用格式与无证据拒答", accent: "purple" },
            { step: "3 · HITL 矩阵", title: "高风险写操作审批", detail: "定义人工复核触发条件", accent: "amber" },
            { step: "4 · 轨迹评审", title: "固定评测集打分", detail: "保留模拟边界声明不夸大", accent: "emerald" },
          ]}
        />

        <SlideColumns>
          <SlideLayerStack
            title="治理版交付物与诚实性边界"
            layers={[
              {
                tag: "可交接资产",
                title: "AGENT_PRODUCT_BLUEPRINT.md + promptfoo.yaml",
                description: "工程团队接手后可直接依据 PRD 与评测用例搭建真实后端与数据库",
                rightBadge: "产研对齐",
                accent: "cyan",
              },
              {
                tag: "合规红线",
                title: "严禁将预制轨迹评审宣称为“生产实测通过”",
                description: "必须明确标注模拟评测范围，实际生产权限与并发锁需由工程版闭环验证",
                rightBadge: "边界声明",
                accent: "rose",
              },
            ]}
          />
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-center gap-2 text-xs">
            <div className="font-mono text-emerald-300 font-semibold">治理版学习者核心收获</div>
            <p className="text-slate-200 leading-relaxed">
              用可机读的规格文档与自动化回归评测集替代口头需求，让产品经理与业务负责人真正掌握 AI 系统的验收权与风险裁决权。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
