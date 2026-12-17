import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P1() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="欢迎来到基于 Cursor IDE 的 AI Coding 实战课。无论你是独立开发者还是产品经理，核心不再是死记语法，而是通过 Plan 模式、.cursor/rules 与 MCP 把想法从 0 到 1 确定性上线。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          Cursor AI Coding · 独立开发者 &amp; 产品经理实战课
        </div>
        <h1 className={slideType.title}>
          AI Coding
          <br />
          <span className="text-gemini-purple">Cursor 确定性研发范式革命</span>
        </h1>
        <p className={`${slideType.section} font-mono text-gemini-cyan/85 max-w-3xl`}>
          从模糊创意 ➔ Plan 规格蓝图 ➔ Rules 上下文工程 ➔ Agent &amp; MCP 全栈上线
        </p>
        <div className="h-1 w-24 bg-gemini-cyan" />
        <SlideColumns columns={3} className="max-w-4xl">
          <div className={slideLayout.card}>
            <div className={`${slideType.meta} font-mono text-gemini-cyan mb-1`}>01 · 核心引擎</div>
            <div className={`${slideType.cardTitle} text-white`}>Cmd+I Plan/Agent 与 Tab 连击</div>
          </div>
          <div className={slideLayout.card}>
            <div className={`${slideType.meta} font-mono text-gemini-purple mb-1`}>02 · 确定性护栏</div>
            <div className={`${slideType.cardTitle} text-white`}>.cursor/rules (.mdc) &amp; AGENTS.md</div>
          </div>
          <div className={slideLayout.card}>
            <div className={`${slideType.meta} font-mono text-emerald-400 mb-1`}>03 · 异步上线闭环</div>
            <div className={`${slideType.cardTitle} text-white`}>MCP 联调 · Background Agents · Bugbot</div>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
