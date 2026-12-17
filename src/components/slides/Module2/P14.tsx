import Slide from "@/components/Slide";
import SourceKbCallout from "@/components/slides/common/SourceKbCallout";

export default function P14() {
  return (
    <section>
      {/* Main Slide */}
      <Slide notes="全量代码库理解让技术债分析从盲人摸象变为全景扫描；AI 可识别异味、量化耦合，并输出可审阅的债务审计卡。">
        <div className="flex flex-col justify-center h-full max-w-6xl mx-auto gap-4">
          <h2 className="slide-title tracking-tight text-white mb-0">
            技术债分析：把「感觉欠债」变成可验收的审计产物
          </h2>
          <div className="grid grid-cols-12 gap-4 items-stretch">
            <div className="col-span-5 space-y-3">
              <p className="slide-body text-slate-200 leading-snug mb-0">
                全量索引 + 精准 <code className="text-gemini-cyan">@Files</code> 让技术债分析从印象变成证据：异味、耦合、测试空洞都能落到文件路径与优先级。
              </p>
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="slide-meta font-mono text-gemini-cyan mb-1">01 · 代码异味</div>
                  <div className="slide-meta text-white font-semibold leading-snug">冗余逻辑 / 过长函数 / 循环依赖</div>
                  <p className="slide-meta text-slate-400 leading-snug mb-0 mt-1">
                    要求 AI 输出「路径 + 行号区间 + 为何算债」，禁止只给形容词。
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="slide-meta font-mono text-gemini-purple mb-1">02 · 耦合与边界</div>
                  <div className="slide-meta text-white font-semibold leading-snug">量化模块依赖强度</div>
                  <p className="slide-meta text-slate-400 leading-snug mb-0 mt-1">
                    识别「Auth 直接绑死 DB」这类架构腐化，优先抽接口而非大面积重写。
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="slide-meta font-mono text-emerald-300 mb-1">03 · 验收口径</div>
                  <div className="slide-meta text-white font-semibold leading-snug">Debt Level + Priority + 验证命令</div>
                  <p className="slide-meta text-slate-400 leading-snug mb-0 mt-1">
                    每条债必须能对照 DoD：抽接口后 <code className="text-slate-300">tsc</code> / 相关单测仍绿。
                  </p>
                </div>
              </div>
            </div>

            <div className="col-span-7 slide-card border-gemini-purple/35 !p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 shrink-0">
                <span className="slide-meta font-mono text-gemini-purple">DEBT_AUDIT.md · 可审阅模板</span>
                <span className="slide-meta font-mono text-slate-500">P0 阻断项优先</span>
              </div>
              <pre className="flex-1 p-3 rounded-xl bg-black/55 border border-white/10 font-mono slide-meta text-slate-200 whitespace-pre-wrap leading-snug mb-0">{`# Technical Debt Audit
Module: Auth
Issue: High coupling with Database (direct ORM calls in route handlers)
Evidence: server/routes/auth.ts ↔ db/schema.ts 紧耦合；无端口抽象
Debt Level: High
Recommendation: Extract AuthRepository interface; keep handlers free of SQL/ORM
Priority: P0 (Blocker)
Verify: npx tsc --noEmit && npm test -- --grep auth
Do NOT: rewrite whole auth module in one PR`}</pre>
              <div className="slide-meta font-mono text-slate-400 shrink-0">
                课堂用法：先让 Agent 产出上述卡片 → 人删掉无路径/无验证的条目 → 再开 Plan 拆 P0。
              </div>
              <SourceKbCallout moduleCode="M2" className="mt-0 mb-0" maxItems={2} />
            </div>
          </div>
        </div>
      </Slide>

      {/* Sub Slide 1: Debt Visualization */}
      <Slide backgroundColor="#050505" notes="可视化技术债能帮助团队达成共识：红黄绿分区对应处置节奏，而不是情绪化争论。">
        <div className="flex flex-col justify-center h-full max-w-6xl mx-auto gap-4">
          <div className="slide-eyebrow font-mono text-gemini-purple">DEBT VISUALIZATION</div>
          <h3 className="slide-title text-white mb-0">技术债全景：红黄绿对应处置节奏</h3>
          <div className="slide-grid-3">
            <div className="slide-card bg-red-500/10 border-red-500/25 !p-3.5 space-y-2">
              <h4 className="slide-card-title text-red-300 mb-0">红色 · Critical</h4>
              <p className="slide-meta text-slate-200 leading-snug mb-0">
                核心路径高耦合、低覆盖、可导致安全/资金事故。本迭代必须拆出接口或加硬门禁。
              </p>
              <div className="slide-meta font-mono text-red-200/80">处置：P0 Plan → 小步 PR → 探针测试</div>
            </div>
            <div className="slide-card bg-amber-500/10 border-amber-400/25 !p-3.5 space-y-2">
              <h4 className="slide-card-title text-amber-300 mb-0">黄色 · Warning</h4>
              <p className="slide-meta text-slate-200 leading-snug mb-0">
                重复代码、边界模糊、轻微违背约定。跟需求顺手还，不单独开史诗。
              </p>
              <div className="slide-meta font-mono text-amber-200/80">处置：挂在相关功能 PR 的 Checklist</div>
            </div>
            <div className="slide-card bg-emerald-500/10 border-emerald-400/25 !p-3.5 space-y-2">
              <h4 className="slide-card-title text-emerald-300 mb-0">绿色 · Healthy</h4>
              <p className="slide-meta text-slate-200 leading-snug mb-0">
                边界清晰、测试完备。作为后续生成代码的正例 @ 引用，而不是「整仓重写」。
              </p>
              <div className="slide-meta font-mono text-emerald-200/80">处置：写入 .mdc 正例路径</div>
            </div>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full flex overflow-hidden">
            <div className="w-1/4 bg-red-500" />
            <div className="w-1/3 bg-amber-400" />
            <div className="w-5/12 bg-emerald-500" />
          </div>
          <div className="slide-meta font-mono text-slate-400">
            示意比例：先标红区阻断项，再谈「全面重构」叙事。
          </div>
        </div>
      </Slide>

      {/* Sub Slide 2: Automated Remediation */}
      <Slide backgroundColor="#050505" notes="AI 不仅发现问题，还要给出可验证修复方案；人负责范围锁与验收。">
        <div className="flex flex-col justify-center h-full max-w-6xl mx-auto gap-4">
          <div className="slide-meta font-mono text-gemini-purple">AUTOMATED REMEDIATION</div>
          <h3 className="slide-title text-white mb-0">修复不是「再生成一遍」，而是带闸门的小步改造</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="slide-meta font-mono text-gemini-cyan">Step A · 锁范围</div>
              <p className="slide-meta text-slate-200 leading-snug mb-0">
                Plan 写明只改接口层与 1–2 个调用点；禁止顺手改鉴权策略。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="slide-meta font-mono text-gemini-purple">Step B · 抽抽象</div>
              <p className="slide-meta text-slate-200 leading-snug mb-0">
                Agent 起草 Repository/Port；人审 Diff 确认无行为漂移。
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="slide-meta font-mono text-emerald-300">Step C · 验真</div>
              <p className="slide-meta text-slate-200 leading-snug mb-0">
                <code className="text-slate-300">tsc</code> + 相关单测 +（可选）耦合探针必须绿才合入。
              </p>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[#0b0f19] border border-white/15 slide-meta text-slate-300 leading-snug">
            冷却口述：为什么「全量重写 Auth」通常比「抽接口」更贵、更难回滚？
          </div>
        </div>
      </Slide>
    </section>
  );
}
