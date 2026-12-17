import { useState } from "react";
import Slide from "@/components/Slide";
import { stopRevealKey, stopRevealWheel } from "@/components/sandboxes/revealEvents";
import { AlertTriangle, CheckCircle2, PauseCircle } from "lucide-react";

const ECE_CASE_OPTIONS = [
  "先用确定性状态机锁死议程阶段，再用责任链逐级检查权限与发言门槛",
  "交给自由循环 Agent 同时判断会议阶段、决定插话时机并直接改写数据库",
  "把全部状态拆成 5 个布尔标志位，通过长串 if-else 在前端直接触发模型",
];

export default function WorkflowVsAgentSlide() {
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);

  return (
    <section>
      <Slide
        backgroundColor="#050814"
        notes="通过决策树对照说明何时采用固定 Workflow、何时引入受控 Agent 循环，以及高风险动作的 HITL 挂起审批设计。"
      >
        <div className="max-w-6xl mx-auto h-full flex flex-col justify-center">
          <div className="text-xs font-mono text-gemini-cyan mb-2">
            01. WORKFLOW VS AGENT DECISION TREE · 确定性编排与自主边界
          </div>
          <h2 className="slide-section font-bold text-white mb-5">
            能用确定性 Workflow 解决的任务，绝不上自由循环 Agent
          </h2>

          <div className="grid grid-cols-12 gap-5 items-stretch text-xs">
            <div className="col-span-6 p-5 rounded-2xl bg-emerald-500/[0.06] border border-emerald-400/30 space-y-3">
              <div className="flex items-center gap-2 font-mono text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>优先选择 Workflow（步骤可枚举 · 强合规）</span>
              </div>
              <ul className="space-y-2 text-slate-200 leading-relaxed">
                <li>
                  · <strong className="text-white">判据 1：</strong>流程分支可在白板上穷举（如“提取发票 → 校验字段 → 查库存 → 生成审批单”）。
                </li>
                <li>
                  · <strong className="text-white">判据 2：</strong>每一步延迟、Token 成本与错误率必须可预测且可审计回放。
                </li>
                <li>
                  · <strong className="text-white">典型落地：</strong>Router + Prompt Chaining + 并行分片汇总，LLM 仅作受约束的结构化 JSON 转换器。
                </li>
              </ul>
            </div>

            <div className="col-span-6 p-5 rounded-2xl bg-gemini-purple/10 border border-gemini-purple/35 space-y-3">
              <div className="flex items-center gap-2 font-mono text-purple-200 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-300" />
                <span>启用受控 Agent（动态工具路由 · 必须加熔断）</span>
              </div>
              <ul className="space-y-2 text-slate-200 leading-relaxed">
                <li>
                  · <strong className="text-white">判据 1：</strong>需要依据上一步工具返回结果决定下一步检索关键词或调用序列（如跨表排障 / 复杂问答）。
                </li>
                <li>
                  · <strong className="text-white">判据 2：</strong>必须显式写死 <code className="text-white">maxSteps</code>（例 ≤ 6 步）、单请求费用上限与只读工具默认集。
                </li>
                <li>
                  · <strong className="text-white">反模式：</strong>“为了显得智能”给固定审批流强塞自主 Agent，导致延迟翻 4 倍且偶发跳过校验步骤。
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-5 p-4 rounded-2xl bg-[#0b0f19] border border-amber-400/35 text-xs space-y-2">
            <div className="flex items-center gap-2 font-mono text-amber-300 font-semibold">
              <PauseCircle className="w-4 h-4" />
              <span>高风险写操作 Human-in-the-Loop (HITL) 门禁分级矩阵</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-slate-300">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="font-semibold text-emerald-300 mb-1">Tier 0 · 只读检索（自动放行）</div>
                查询带 <code className="text-white">tenantId + role</code> 过滤后的知识切片、只读订单详情。
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="font-semibold text-amber-300 mb-1">Tier 1 · 草稿生成（二次确认）</div>
                生成退款草稿、待发邮件、数据库更新预览，由人类点确认后再提交。
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="font-semibold text-rose-300 mb-1">Tier 2 · 资金/权限/删除（硬阻断）</div>
                禁止自主执行删库、改权限或直接放款；必须人工独立鉴权审批。
              </div>
            </div>
            <div className="text-[11px] text-sky-300 font-mono pt-1">
              ↓ 下滑进入 ECE-Brain 真实案例设计模式先验判断演练
            </div>
          </div>
        </div>
      </Slide>

      {/* Vertical Sub-Slide: Case-Driven Pattern Prediction for ECE-Brain */}
      <Slide
        backgroundColor="#040711"
        notes="设计模式试点衔接：结合 ECE-Brain 会议系统案例追问为什么只在真实变化点引入状态机与责任链，避免过度抽象。"
      >
        <div
          className="max-w-5xl mx-auto h-full flex flex-col justify-center"
          onWheel={stopRevealWheel}
          onKeyDown={stopRevealKey}
        >
          <div className="text-xs font-mono text-sky-300 mb-2">
            CASE 03 · ECE-BRAIN AI 会议系统 × 反过度设计先验判断
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">
            课堂追问：如何约束会议 AI 不在“待表决/已归档”阶段乱插话？
          </h3>

          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-white/15 space-y-4 text-xs">
            <p className="text-slate-200 leading-relaxed">
              在 ECE-Brain-Meeting 工程拆解中，变化点集中在“议程状态流转 + 多级发言门槛 + 模型 Provider 切换”。请选择唯一可靠的架构决策：
            </p>

            <div className="space-y-2">
              {ECE_CASE_OPTIONS.map((opt, idx) => {
                const picked = pickedChoice === idx;
                const correct = idx === 0;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPickedChoice(idx)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      picked
                        ? correct
                          ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                          : "border-rose-400 bg-rose-500/15 text-rose-100"
                        : "border-white/10 bg-black/40 text-slate-200 hover:border-white/25"
                    }`}
                  >
                    <span className="font-mono text-sky-300 mr-2">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {pickedChoice !== null && (
              <div
                className={`p-3.5 rounded-xl border text-[11px] leading-relaxed ${
                  pickedChoice === 0
                    ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
                    : "border-amber-400/40 bg-amber-500/10 text-amber-100"
                }`}
              >
                {pickedChoice === 0
                  ? "判断正确！状态机把合法议程转换锁死在服务端，责任链按“议程允许 → ACL 权限 → 静默阈值”顺序短路拦截；只有真正存在多分支流转或可插拔需求时才引入模式。"
                  : "再对照四问反思：散落 boolean 会出现“已归档仍发言”的非法组合，自由 Agent 则无法保证 100% 不跳过 ACL 权限校验。"}
              </div>
            )}
          </div>
        </div>
      </Slide>
    </section>
  );
}
