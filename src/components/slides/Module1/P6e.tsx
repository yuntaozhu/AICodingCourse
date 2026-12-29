import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P6e() {
  return (
    <Slide backgroundColor="#020205" notes="案例 03 第 5 幕：无约束 AI 编造回忆 vs 锚点拒答拦截。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="self_healing_test" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          案例 03 · 第 5 幕 · 翻车现场与拒答拦截
        </div>
        <h2 className={slideType.title}>搜一个本地不存在的主题，AI 竟然编出了“上周白板”？</h2>

        <SlideBeforeAfterDiff
          badTitle="翻车：无锚点约束，大模型顺滑编造回忆"
          badCode={`const hits = searchDb(query); // hits = []
return await llm.ask("根据笔记回答：" + query);
// 编造：“你上周三白板写过 A/B 测试方案…”`}
          goodTitle="修复：零命中直接拒答 + 原件路径强制校验"
          goodCode={`const hits = searchDb(query).filter((h) => fs.existsSync(h.sourcePath));
if (hits.length === 0) {
  return { status: "REFUSED", reason: "本地库无对应原件" };
}`}
          terminalCommand="npm test -- tests/grounding.test.ts"
          terminalResult="PASS 6/6 · 未知查询 100% 拒答，无幻觉捏造"
        />
      </SlideShell>
    </Slide>
  );
}
