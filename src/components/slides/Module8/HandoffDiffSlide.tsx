import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M8 新增可视化页：不写交接文件时第二天重写已做完模块的失忆现场。
 */
export default function HandoffDiffSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M8 新增图 4：对比不写交接卡导致重复劳动 vs 读交接卡直接推进。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m8" activeEntityId="handoff_protocol" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M8 图解 · 失忆现场
        </div>
        <h2 className={slideType.title}>没有交接文件，新窗口第二天就把昨天写好的鉴权推翻重来</h2>

        <SlideBeforeAfterDiff
          badTitle="无交接卡：新会话盲目重写"
          goodTitle="读 handoff.md：接着第 4 步走"
          badCode={`// 新会话不知道昨天已做完 JWT 校验
+ 重写 src/auth.ts（覆盖掉昨天的限流逻辑）
+ 破坏已通过的 4 条集成测试`}
          goodCode={`// 读取 handoff.md: auth 已过测，禁区勿动
只修改 src/radar/verify.ts 完成第 4 步核真`}
          terminalCommand="git log -n 3 --oneline"
          terminalResult="有交接卡：0 次返工重写，直接推进下一步"
        />
      </SlideShell>
    </Slide>
  );
}
