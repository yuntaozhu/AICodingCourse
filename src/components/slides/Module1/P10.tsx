import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P10() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="30 分钟跑出惊艳的 v0.1 只是起点。如果项目长到 50 个文件、几十条业务红线，AI 改着改着开始失忆怎么办？这就是 M2 和 M3 要教你的真本事。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-5">
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          第 4 幕 · 带走启动包，迈向下一站
        </div>
        <h2 className={slideType.title}>
          30 分钟做出 v0.1 之后，下一站为什么是 <span className="text-gemini-cyan">M2 与 M3</span>？
        </h2>

        <SlideColumns>
          <div className={`${slideLayout.card} border-cyan-500/35 space-y-2`}>
            <div className="text-xs font-mono text-cyan-300">今天带走的 3 份资产</div>
            <ul className={`space-y-1.5 ${slideType.body}`}>
              <li>1. 体验台里的 3 个未来软件启动指令包（一键复制即可本机开工）</li>
              <li>2. 「手·眼·脑·盾」15 项工具选型对照表</li>
              <li>3. 「提要求 → 看预览 → 测试报红让 AI 自修」的验收官工作法</li>
            </ul>
          </div>

          <div className={`${slideLayout.card} border-purple-500/35 space-y-2`}>
            <div className="text-xs font-mono text-purple-300">马上要面临的新问题（直通 M2 & M3）</div>
            <ul className={`space-y-1.5 ${slideType.body}`}>
              <li>
                • <strong className="text-white">M2 上下文与知识库治理：</strong>
                当项目长到 50 个文件、几十条业务红线，怎么防止 AI 改着改着失忆？
              </li>
              <li>
                • <strong className="text-white">M3 从蓝图到真实交付：</strong>
                怎么用轻量三层结构把原型变成能给团队或客户稳定使用的新作品？
              </li>
            </ul>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
