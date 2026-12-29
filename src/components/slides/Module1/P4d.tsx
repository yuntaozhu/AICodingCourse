import { useState } from "react";
import { Check, Copy } from "lucide-react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

const CASE1_PACK = `# 案例 01 启动包：私人战略虚拟董事会
1. 初始化目录：docs/cashflow.csv, agents/{investor,legal,competitor,customer,cfo}.md, server/debateEngine.ts, data/decisions.db, tests/isolation.test.ts
2. 约束规则：每位董事独立上下文，每条财务反驳必须引用 cashflow.csv 具体行号。
3. 验收命令：npm test`;

export default function P4d() {
  const [copied, setCopied] = useState(false);

  return (
    <Slide backgroundColor="#020205" notes="案例 01 第 4 幕：现场带学生跟跑 3 步指令。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
              案例 01 · 第 4 幕 · 3 分钟跟跑指令
            </div>
            <h2 className={slideType.title}>照着这 3 步，把董事会搭在自己电脑里</h2>
          </div>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(CASE1_PACK).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "已复制启动包" : "复制本案启动包 (.md)"}</span>
          </button>
        </div>

        <SlideFlowDiagram
          steps={[
            { step: "Step 01", title: "放入真实预算表", detail: "在 docs/cashflow.csv 填入存款、月固定算力与人力成本。", accent: "cyan" },
            { step: "Step 02", title: "生成 5 份隔离角色卡", detail: "在 agents/ 分别写死 5 位董事的目标函数与禁用顺从语。", accent: "purple" },
            { step: "Step 03", title: "启引擎 + 落盘建库", detail: "运行 debateEngine.ts，强制标注行号并存入 decisions.db。", accent: "emerald" },
          ]}
        />
        <SlideLayerStack
          title="执行后在本地自动落盘的多文件工程产物"
          layers={[
            { tag: "DATA", title: "docs/cashflow.csv", description: "真实现金流与算力成本表（董事反驳必须引用行号）", accent: "cyan" },
            { tag: "ROLE", title: "agents/{investor,legal,competitor,customer,cfo}.md", description: "5 份隔离角色卡与禁用顺从语规则", accent: "purple" },
            { tag: "CORE", title: "server/debateEngine.ts + data/decisions.db", description: "多轮辩论引擎、SQLite 持久化与 tests/isolation.test.ts", accent: "emerald" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
