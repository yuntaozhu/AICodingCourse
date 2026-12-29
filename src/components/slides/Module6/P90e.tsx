import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideTerminalReplay from "@/components/slides/common/SlideTerminalReplay";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M6 新增可视化页：提交前安检脚本拦下明文密钥的终端输出。
 */
export default function P90e() {
  return (
    <Slide backgroundColor="#020205" notes="M6 新增图 4：回放提交前安检脚本如何把明文 Key 拦在本地。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m6" activeEntityId="precision_review" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M6 图解 · 提交前安检
        </div>
        <h2 className={slideType.title}>别等推上 GitHub 再泄露：提交前 3 秒本地拦下明文密钥</h2>

        <SlideTerminalReplay
          title="npm run check:precommit"
          height={220}
          lines={[
            { text: "npm run check:precommit", tone: "cmd" },
            { text: "扫描 staged diff 中的 sk- / ghp_ / AKIA 模式...", tone: "info" },
            { text: "BLOCKED: src/seed.ts:14 发现疑似明文 API Key (sk-proj-xxxx)", tone: "fail" },
            { text: "已阻断 git commit！请改用 process.env.OPENAI_API_KEY 后重试", tone: "warn" },
            { text: "替换完成，重新运行 check:precommit → PASS (exit 0)", tone: "pass" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
