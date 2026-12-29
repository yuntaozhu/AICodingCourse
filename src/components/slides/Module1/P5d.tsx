import { useState } from "react";
import { Check, Copy } from "lucide-react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

const CASE2_PACK = `# 案例 02 启动包：前沿论文动态仿真实验室
1. 规则先定：所有物理/经济公式写在 sim/formulas.ts 纯函数中，禁止出现负数速度或 NaN。
2. 先写测试：tests/bounds.test.ts 覆盖 100 组极值输入。
3. 再建界面：使用 Mafs 渲染双参数对比滑块，并将练习记录存入 data/mistakes.db。`;

export default function P5d() {
  const [copied, setCopied] = useState(false);

  return (
    <Slide backgroundColor="#020205" notes="案例 02 第 4 幕：现场跟跑 3 步指令。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-[0.2em]`}>
              案例 02 · 第 4 幕 · 3 分钟跟跑指令
            </div>
            <h2 className={slideType.title}>把一章干巴巴的教材变成交互实验室</h2>
          </div>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(CASE2_PACK).catch(() => {});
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
            { step: "Step 01", title: "导入论文/教材章节", detail: "先提取核心公式、自变量区间与物理/经济边界条件。", accent: "cyan" },
            { step: "Step 02", title: "先写纯函数与 100 组测试", detail: "锁死 bounds.test.ts，极端输入严禁输出 NaN 或负数。", accent: "purple" },
            { step: "Step 03", title: "生成滑块画布 + 错题库", detail: "用 Mafs 画双曲线对比，并把误区写入 mistakes.db。", accent: "emerald" },
          ]}
        />
        <SlideLayerStack
          title="执行后在本地自动落盘的多文件工程产物"
          layers={[
            { tag: "MATH", title: "sim/formulas.ts", description: "数学/物理纯函数推导与自变量边界约束", accent: "cyan" },
            { tag: "TEST", title: "tests/bounds.test.ts", description: "100 组极值断言，严禁输出 NaN 或负数", accent: "purple" },
            { tag: "VIEW", title: "ui/LabCanvas.tsx + data/mistakes.db", description: "Mafs 双曲线对比画布与错题持久化库", accent: "emerald" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
