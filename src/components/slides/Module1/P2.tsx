import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P2() {
  return (
    <Slide notes="平庸的用法把 Cursor 当成自动补全插件，或者无规则瞎改的 Vibe Coding；专业用法是用 Plan Mode、.cursor/rules 与 DoD 门禁把产品意图确定性落地。">
      <SlideShell className="max-w-6xl mx-auto justify-center">
        <h2 className={`${slideType.title} text-gemini-cyan italic`}>
          告别盲目 Vibe Coding：Cursor 意图工程
        </h2>
        <SlideColumns>
          <div className={slideLayout.stack}>
            <p className={slideType.body}>
              对于独立开发者与产品经理，Cursor 不是简单的“行内自动补全”，而是能同时管理需求拆解、全栈编码、终端测试与浏览器自检的研发搭档。
            </p>
            <ul className={`space-y-2 ${slideType.body}`}>
              <li className="flex items-start gap-2.5">
                <span className="text-gemini-cyan font-mono">01</span>
                <span>
                  <strong className="text-white">Cmd+I 统一工作台：</strong>
                  用 <code className="text-gemini-cyan">Shift+Tab</code> 先切到 Plan 模式出方案，再进 Agent 模式多文件改动
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-gemini-cyan font-mono">02</span>
                <span>
                  <strong className="text-white">拒绝“越改越乱”：</strong>
                  通过 <code className="text-gemini-cyan">.cursor/rules/*.mdc</code> 与 <code className="text-gemini-cyan">AGENTS.md</code> 锁定架构边界
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-gemini-cyan font-mono">03</span>
                <span>
                  <strong className="text-white">终端自愈闭环：</strong>
                  Agent 改完代码自动跑类型检查与构建，读报错自行修正后才交付
                </span>
              </li>
            </ul>
          </div>
          <div className={`${slideLayout.card} border-gemini-purple/35`}>
            <div className={`${slideType.eyebrow} font-mono text-gemini-purple tracking-wider mb-2`}>
              Cursor Cmd+I · Plan ➔ Agent 实战指令
            </div>
            <pre className={`${slideType.code} text-slate-200 whitespace-pre-wrap`}>{`# Context: @Codebase @AGENTS.md
# Mode: Plan Mode (Shift+Tab) -> 确认后 Build

Intent:
为 SaaS 产品上线 Stripe 月度订阅与会员权限校验

Guardrails (.cursor/rules):
- 密钥与 Webhook 签名校验仅留存服务端路由
- 必须使用 Zod 校验请求参数并处理失败回退

DoD:
- npx tsc --noEmit 0 errors
- Playwright MCP 验证支付成功跳转与空状态`}</pre>
            <div className={`mt-3 pt-2.5 border-t border-white/10 ${slideType.meta}`}>
              <span className="font-mono text-gemini-cyan">个人域迁移（Case 07 AI 壁球教练）：</span>
              先精读运动科学论文定义 <code className="text-white">T-Dominance</code> KPI，再在 Plan 中锁定单应性标定与 <code className="text-white">0 BLOB</code> 物理边界。
            </div>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
