import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function WorkflowVsAgentDecisionSlide() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="架构选型黄金法则：能用确定性脚本解决的不上 LLM，能用固定 DAG Workflow 解决的不放开自主 Agent 循环。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            ORCHESTRATION MATRIX · 编排自由度与可控性权衡
          </div>
          <h2 className={`${slideType.title} text-white`}>
            选型三阶梯：<span className="text-emerald-400">确定性脚本</span> →{" "}
            <span className="text-cyan-300">固定 Workflow</span> →{" "}
            <span className="text-violet-300">受控 Agent</span>
          </h2>
        </div>

        <SlideColumns>
          <SlideLayerStack
            title="按任务确定性选择编排层级"
            layers={[
              {
                tag: "Tier 1 · 脚本",
                title: "确定性代码 / 规则引擎",
                description: "格式校验、数值计算、正则清洗与权限过滤，零幻觉且耗时毫秒级",
                rightBadge: "首选默认",
                accent: "emerald",
              },
              {
                tag: "Tier 2 · DAG",
                title: "固定步骤 Workflow（Pipeline）",
                description: "抽取 → 摘要 → 质检等固定节点流水线，每步输入输出 Schema 可验证",
                rightBadge: "高可控",
                accent: "cyan",
              },
              {
                tag: "Tier 3 · Agent",
                title: "受控 Tool-Calling Agent",
                description: "仅用于步骤不可预知的多轮探索，必须设 maxSteps、预算上限与写操作 HITL",
                rightBadge: "需加护栏",
                accent: "purple",
              },
            ]}
          />

          <SlideBarChart
            title="行为可预测性与单次成本稳定性对比"
            items={[
              {
                label: "Tier 1 · 确定性脚本 / SQL 规则",
                value: 100,
                displayValue: "100% 可复现 · 0 Token",
                accent: "emerald",
              },
              {
                label: "Tier 2 · 固定 DAG Workflow",
                value: 82,
                displayValue: "约 82% 可预测 · 成本封顶",
                accent: "cyan",
              },
              {
                label: "Tier 3 · 受控 Agent（带步数/预算闸门）",
                value: 58,
                displayValue: "58% 路径可变 · 依赖 Eval",
                accent: "amber",
              },
              {
                label: "无护栏开放 Agent（无限循环风险）",
                value: 20,
                displayValue: "低可控 · 易失控烧费",
                accent: "rose",
              },
            ]}
          />
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
