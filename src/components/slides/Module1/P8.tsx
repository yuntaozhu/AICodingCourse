import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P8() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="全课最震撼的 60 秒：追加新需求后自动化测试先报红，不要跳过报错，围观 Antigravity 自己读终端报错、定位源码、修改并重跑全绿。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          全课最高光 · 告别人工搬运报错
        </div>
        <h2 className={slideType.title}>
          别跳过报错：围观 AI <span className="text-emerald-400">自己跑测试修绿</span>
        </h2>

        <SlideColumns>
          <div className={`${slideLayout.card} border-rose-500/40 bg-slate-950`}>
            <div className="text-xs font-mono text-rose-400 mb-2">第 1 轮 · 自动化测试拦截异常（红灯）</div>
            <pre className={`${slideType.code} text-rose-200 whitespace-pre-wrap leading-relaxed`}>{`FAIL tests/boardroom.test.ts
× 检测到「财务审计」引用了未在 docs/ 出现的虚构金额
× Round 2 上下文混入了 Round 1 投资人发言

(如果是网页聊天框，现在需要你人肉截图贴回对话框)`}</pre>
          </div>

          <div className={`${slideLayout.card} border-emerald-500/40 bg-slate-950`}>
            <div className="text-xs font-mono text-emerald-400 mb-2">第 2 轮 · Antigravity 读日志自修（绿灯）</div>
            <pre className={`${slideType.code} text-emerald-200 whitespace-pre-wrap leading-relaxed`}>{`→ AI 自动读取终端堆栈，定位 agents/contextGuard.ts
→ 补充角色隔离切片与原文数字校验，重跑测试：

PASS tests/boardroom.test.ts (6/6 passed)
✓ 5 位董事隔离通过 · 0 虚构数字 · SQLite 写入正常`}</pre>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
