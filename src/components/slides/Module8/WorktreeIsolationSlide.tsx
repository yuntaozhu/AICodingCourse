import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function WorktreeIsolationSlide() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="当多个 Coding Agent 同时改同一个工作目录时，极易发生文件覆盖与测试互相干扰。通过 Git Worktree 与目录写权限所有权隔离，才能安全并发。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            MULTI-AGENT ISOLATION · 并发隔离与目录所有权
          </div>
          <h2 className={`${slideType.title} text-white`}>
            多 Coding Agent 并行：<span className="text-gemini-purple">Git Worktree + 目录白名单</span>
          </h2>
        </div>

        <SlideColumns>
          <SlideLayerStack
            title="Worktree 隔离与写权限所有权划分"
            layers={[
              {
                tag: "Agent A",
                title: "worktree-ui 分支（仅限前端目录）",
                description: "allowedGlobs: [src/components/**]，禁止触碰服务端与测试契约",
                rightBadge: "独立目录",
                accent: "cyan",
              },
              {
                tag: "Agent B",
                title: "worktree-api 分支（仅限服务端目录）",
                description: "allowedGlobs: [src/server/**]，禁止修改前端组件与公共样式",
                rightBadge: "独立目录",
                accent: "purple",
              },
              {
                tag: "Gatekeeper",
                title: "main 分支合并门禁",
                description: "合入前统一运行 tsc --noEmit + eslint + 契约单测，冲突由人裁决",
                rightBadge: "人工终裁",
                accent: "emerald",
              },
            ]}
          />

          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-between gap-3">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
              并发交接与合入流水线
            </div>
            <SlideFlowDiagram
              steps={[
                {
                  step: "1 · 派生",
                  title: "git worktree add",
                  detail: "每个 Agent 独占分支与目录",
                  accent: "cyan",
                },
                {
                  step: "2 · 交接",
                  title: "ACC 摘要卡",
                  detail: "只传已验证接口与 Diff 摘要",
                  accent: "purple",
                },
                {
                  step: "3 · 合并",
                  title: "DoD 全绿合入",
                  detail: "跑通全量测试才清理 worktree",
                  accent: "emerald",
                },
              ]}
            />
            <p className="text-xs text-slate-400 leading-relaxed">
              核心原则：同一时间绝不让两个 Agent 写入同一个文件；共享契约（如 API Schema）先定稿锁定，再各自并行实现。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
