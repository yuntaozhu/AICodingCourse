import Slide from "@/components/Slide";
import SlideBeforeAfterDiff from "@/components/slides/common/SlideBeforeAfterDiff";
import SlideCaseWalkthrough from "@/components/slides/common/SlideCaseWalkthrough";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const M10_PACK = `# M10 实操启动包：用离散设计令牌打造 Linear 级看板
1. 创建 tokens.css 锁定主色/边框/字体阶梯，禁止随机紫色渐变与无节制大圆角。
2. 强制实现 Loading / Empty / Error 三态占位组件。
3. 验收：对比度 >= 4.5:1 且手机/桌面双端零横向溢出。`;

export default function CaseSlide() {
  return (
    <Slide backgroundColor="#020205" notes="M10 实操案例：消灭紫色渐变 AI 味，打造杂志级数据看板。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m10" />
        <h2 className={slideType.title}>M10 实操产出：离散令牌 + 三态完备看板</h2>
        <SlideCaseWalkthrough
          moduleCode="M10"
          pillarLabel="规格为界"
          caseTitle="《用离散设计令牌把“紫色渐变 AI 模板”改造成 Linear 级数据看板》"
          debateQuestion="当生成 UI 零成本时，品味如何被编码成长期壁垒？"
          pitfall="刺眼紫蓝霓虹渐变、灰底浅字对比度不足 4.5:1、缺少加载/空/报错三态。"
          steps={[
            "编写 tokens.css 锁定色板、圆角与字阶白名单。",
            "用局部截图 + 明确结构约束改写列表卡与三态反馈。",
            "在桌面/手机视口检查对比度与零横向滚动溢出。",
          ]}
          deliverable="tokens.css 设计令牌 + 三态完备高信噪比看板"
          verifyCommand="npm run build"
          starterPackMarkdown={M10_PACK}
          visual={
            <SlideBeforeAfterDiff
              badTitle="AI Slop 模板味"
              badCode={`<div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl text-gray-300">`}
              goodTitle="离散令牌 + 高对比度"
              goodCode={`<div className="border border-slate-200 bg-white rounded-xl text-slate-900">`}
              terminalCommand="对比度 >= 4.5:1"
              terminalResult="三态完备 · 零横向溢出"
            />
          }
        />
      </SlideShell>
    </Slide>
  );
}
