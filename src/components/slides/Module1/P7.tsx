import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideFlowDiagram } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P7() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="30 分钟现场手搓环节：你不需要写一行代码，你的新身份是“产品指挥官 + 验收官”。用 3 句大白话就能指挥 Antigravity 跑通第一版真软件。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-5">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          第 3 幕 · 30 分钟现场手搓
        </div>
        <h2 className={slideType.title}>
          不写一行代码，三步指挥出第一版真软件
        </h2>
        <p className={`${slideType.body} max-w-4xl text-slate-300`}>
          现场从 3 个未来软件里任选 1 个跑通 v0.1（推荐主跑《私人虚拟董事会》或《个人记忆分身》），你只做三件事：
        </p>

        <SlideFlowDiagram
          className="max-w-5xl"
          steps={[
            {
              step: "第 1 步 · 说清边界",
              title: "用大白话立规矩",
              detail: "指定本地文件夹，写明“只读原文件”或“5 位角色互相隔离”",
              accent: "cyan",
            },
            {
              step: "第 2 步 · 搭真软件",
              title: "多文件 + 本地 SQLite",
              detail: "建起前端看板、后端接口与本地数据库，重启电脑数据仍在",
              accent: "purple",
            },
            {
              step: "第 3 步 · 连改需求",
              title: "追加规则并看验收",
              detail: "当场追加 2 个高难度要求，让 AI 同步改代码并跑自动化测试",
              accent: "emerald",
            },
          ]}
        />

        <div className={`${slideLayout.card} border-cyan-500/30 p-3.5 text-xs text-slate-200`}>
          <strong className="text-gemini-cyan">身份跃迁：</strong>
          过去你是网页聊天框里的“人工复制粘贴工”；今天你是只管提要求、看预览、盯红绿灯验收的项目负责人。
        </div>
      </SlideShell>
    </Slide>
  );
}
