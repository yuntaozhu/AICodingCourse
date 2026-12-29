import Slide from "@/components/Slide";
import SlideFileTreeDiff from "@/components/slides/common/SlideFileTreeDiff";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M10 新增可视化页：tokens.ts 与 .mdc 如何从源头约束 AI 生成的界面。
 */
export default function TokensTreeSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M10 新增图 4：点击右侧设计令牌文件，看品味怎么写进代码仓库。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m10" activeEntityId="design_tokens" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-300 tracking-[0.2em]`}>
          M10 图解 · 设计令牌文件
        </div>
        <h2 className={slideType.title}>把审美写成 tokens.ts，而不是在聊天框里喊“高级一点”</h2>

        <SlideFileTreeDiff
          leftTitle="口头喊“高质感”（每页风格飘）"
          rightTitle="令牌驱动（全站一致）"
          left={[
            { path: "src/PageA.tsx", change: "modified", note: "硬编码 #7c3aed 渐变与 19px 圆角" },
            { path: "src/PageB.tsx", change: "modified", note: "换成另一种蓝色阴影，全站像两家公司做的" },
          ]}
          right={[
            { path: "src/styles/tokens.ts", change: "added", note: "唯一色板、字阶与 4/8/16 间距刻度" },
            { path: ".cursor/rules/10-ui-tokens.mdc", change: "added", note: "禁止硬编码十六进制色值与任意间距" },
            { path: "tests/contrast.test.ts", change: "highlight", note: "自动检查所有令牌组合对比度 ≥ 4.5:1" },
          ]}
        />
      </SlideShell>
    </Slide>
  );
}
