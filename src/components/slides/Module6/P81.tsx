import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P81() {
  return (
    <Slide
      backgroundColor="#050510"
      notes="Module 6: 当代码库具备完整的 AGENTS.md、.cursor/rules 与自动化 DoD，独立开发者就可以把重复改动交给 Background Agents、Cursor CLI 与 Bugbot，实现从 Issue 到可合入 PR 的异步流水线。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className="text-gemini-cyan text-xs font-mono uppercase tracking-widest mb-2">
            Module 6 · 异步交付与独立审查
          </div>
          <h1 className={`${slideType.title} leading-tight font-bold text-white`}>
            异步交付流水线：<span className="text-gemini-cyan">Background Agents · CLI · Bugbot</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl">
            把边缘缺陷修复、依赖升级与测试补全交给云端异步 Agent，人类把精力留给产品架构与最终合并审批。
          </p>
        </div>

        <SlideFlowDiagram
          steps={[
            {
              step: "1 · 任务派发",
              title: "Issue / Todo 定界",
              detail: "明确允许修改目录与验收命令",
              accent: "cyan",
            },
            {
              step: "2 · 云端并行",
              title: "Background Agent 开分支",
              detail: "在隔离环境执行修改并跑测试",
              accent: "purple",
            },
            {
              step: "3 · 独立审查",
              title: "Bugbot 扫安全与竞态",
              detail: "用独立上下文审查，拒绝自写自审",
              accent: "amber",
            },
            {
              step: "4 · 人类签收",
              title: "2 分钟复核并合入",
              detail: "人工确认风险分级与生产门禁",
              accent: "emerald",
            },
          ]}
        />

        <SlideColumns>
          <SlideLayerStack
            title="三层敏感信息与权限防护网"
            layers={[
              {
                tag: "本地拦截",
                title: "Pre-commit 密钥与规则扫描",
                description: "提交前阻断 .env、私钥与硬编码 Token",
                rightBadge: "第一道门",
                accent: "cyan",
              },
              {
                tag: "CI 审查",
                title: "Bugbot 并发竞态与越权检测",
                description: "独立评审视角识别鉴权遗漏与状态竞争",
                rightBadge: "独立上下文",
                accent: "purple",
              },
              {
                tag: "分支保护",
                title: "禁止异步 Agent 直接合并 main",
                description: "所有 PR 必须经过人工审批后方可发布",
                rightBadge: "人工终裁",
                accent: "emerald",
              },
            ]}
          />
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-center gap-2 text-xs">
            <div className="font-mono text-amber-300 font-semibold">为什么独立审查上下文至关重要？</div>
            <p className="text-slate-200 leading-relaxed">
              让写代码的同一个对话去“自查有没有 Bug”，往往会延续相同的盲区；用独立的 Bugbot / 审查上下文读取 Diff，才能真正暴露边界漏洞。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
