import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P94() {
  return (
    <Slide backgroundColor="#020205" notes="M7 第 6 页：单轮 3 文件小切片接入新模型 + Git 存档点。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m7" activeEntityId="rule_compounding" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          Module 7 · 第 6 幕 · 抢救手术三
        </div>
        <h2 className={slideType.title}>单轮只改 3 个文件接入新模型，跑绿立刻打 Git 存档</h2>

        <SlideBeforeAfterDiff
          badTitle="失控做法：一次性全仓改界面、路由与存储"
          badCode={`// 同时改动 14 个文件，新模型超时把整页弄白屏
// 找不到哪一行破坏了原有 Token 计费`}
          goodTitle="受控切片：仅改 providers.ts + 回归测试"
          goodCode={`// 白名单：router/providers.ts, tests/router.test.ts
export const PROVIDERS = { ...EXISTING, geminiFlash: { pricePer1k: 0.075 } };
// 100% 保留原有存储键名与超时降级纯函数`}
          terminalCommand="npm test && git tag v1.1-clean"
          terminalResult="PASS 5/5 · 已安全存档，随时可一键回退"
        />
      </SlideShell>
    </Slide>
  );
}
