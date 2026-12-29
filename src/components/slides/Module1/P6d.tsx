import { useState } from "react";
import { Check, Copy } from "lucide-react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

const CASE3_PACK = `# 案例 03 启动包：本地个人数字分身
1. 规则先定：对 my-notes/ 仅做只读扫描，严禁修改原文件；每条检索回答必须附带 sourcePath。
2. 存储索引：使用本地 SQLite memory.db (FTS5) 持久化。
3. 拒答测试：查询不存在主题时必须返回 EMPTY_NO_EVIDENCE。`;

export default function P6d() {
  const [copied, setCopied] = useState(false);

  return (
    <Slide backgroundColor="#020205" notes="案例 03 第 4 幕：现场跟跑 3 步指令。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
              案例 03 · 第 4 幕 · 3 分钟跟跑指令
            </div>
            <h2 className={slideType.title}>3 步建好你自己的离线记忆引擎</h2>
          </div>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(CASE3_PACK).catch(() => {});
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
            { step: "Step 01", title: "准备 15 份示例素材", detail: "将白板照、报错截图与笔记放进本地 my-notes/。", accent: "cyan" },
            { step: "Step 02", title: "运行只读增量入库", detail: "提取文件名、时间与摘要写入本地 memory.db。", accent: "purple" },
            { step: "Step 03", title: "启动溯源检索页面", detail: "搜出结果附带原图路径，无锚点立即拒答。", accent: "emerald" },
          ]}
        />
        <SlideLayerStack
          title="执行后在本地自动落盘的多文件工程产物"
          layers={[
            { tag: "READ", title: "my-notes/", description: "本地白板照、报错截图与笔记（只读扫描，绝不改写原件）", accent: "cyan" },
            { tag: "FTS5", title: "data/memory.db", description: "SQLite FTS5 全文与文件路径索引", accent: "purple" },
            { tag: "GATE", title: "tests/noHallucination.test.ts", description: "无溯源锚点立即返回 EMPTY_NO_EVIDENCE", accent: "emerald" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
