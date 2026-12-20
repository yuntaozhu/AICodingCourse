import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P31() {
  return (
    <Slide
      backgroundColor="#050510"
      notes="Module 4: Cursor 工程底座——Plan 模式 SDD、.cursor/rules (.mdc) 与 AGENTS.md 治理、MCP 外部工具链与安全边界。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className="text-gemini-cyan text-xs font-mono uppercase tracking-widest mb-2">
            Module 4 · 规则护栏与外部工具链
          </div>
          <h1 className={`${slideType.title} leading-tight text-white font-bold`}>
            Cursor Agent 工程架构：<span className="text-gemini-purple">Rules · MCP · 自主协同</span>
          </h1>
          <p className="text-sm sm:text-base font-mono text-gemini-purple/90 mt-2">
            .cursor/rules (.mdc) · AGENTS.md · .cursor/mcp.json (Figma / GitHub / DB / Browser)
          </p>
        </div>

        <SlideColumns>
          <SlideLayerStack
            title="规则生效优先级与最小权限分层"
            layers={[
              {
                tag: "AGENTS.md",
                title: "全仓通用架构与目录约定",
                description: "声明项目技术栈、目录职责与不可触碰红线，所有会话默认继承",
                rightBadge: "全局基线",
                accent: "cyan",
              },
              {
                tag: ".mdc Rules",
                title: "按路径 Globs 精准触发的领域规范",
                description: "仅在编辑 server/** 或 eval/** 时注入对应安全与校验规则，避免上下文膨胀",
                rightBadge: "按需挂载",
                accent: "purple",
              },
              {
                tag: "MCP JSON",
                title: "受控外部工具调用（只读 / 写隔离）",
                description: "通过 ${env:...} 注入凭据，禁止硬编码密钥与无审批生产写操作",
                rightBadge: "最小权限",
                accent: "emerald",
              },
            ]}
          />

          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-between gap-3">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
              MCP 工具调用安全链路
            </div>
            <SlideFlowDiagram
              steps={[
                {
                  step: "01 · 意图触发",
                  title: "读取 .mdc 规则",
                  detail: "确认当前目录是否允许调用外部工具",
                  accent: "cyan",
                },
                {
                  step: "02 · 沙箱执行",
                  title: "只读优先探测",
                  detail: "先查 Schema / PR Diff，写操作需人工确认",
                  accent: "purple",
                },
                {
                  step: "03 · 审计留痕",
                  title: "回写验证结果",
                  detail: "记录工具输出作为 DoD 验收依据",
                  accent: "emerald",
                },
              ]}
            />
            <p className="text-xs text-slate-400 leading-relaxed">
              后续页提供可交互沙盘：在线配置 <code className="text-cyan-300">.mdc</code> 触发路径与装配 <code className="text-violet-300">.cursor/mcp.json</code>。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
