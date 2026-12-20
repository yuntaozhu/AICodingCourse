import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideFlowDiagram, SlideLayerStack } from "@/components/slides/common/SlideVisuals";
import { slideType } from "@/components/slides/slideTypography";

export default function P11b() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="把 Karpathy 知识库六步循环（Ingest -> Compile -> Lint -> View -> Query -> Enhance）落到日常工作流中，核心是让确定性脚本承担编译与体检，人只做高价值判断。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            KARPATHY KB WORKFLOW · 知识库持续演进闭环
          </div>
          <h2 className={`${slideType.title} text-white`}>
            六步知识库循环：<span className="text-gemini-purple">零 Token 维护高信噪外脑</span>
          </h2>
        </div>

        <SlideFlowDiagram
          steps={[
            { step: "1 · INGEST", title: "网页剪藏入库", detail: "URL 抓取存入 raw/ 只读快照", accent: "cyan" },
            { step: "2 · COMPILE", title: "编译 INDEX.md", detail: "按模块与类型生成目录", accent: "purple" },
            { step: "3 · LINT", title: "kb-lint 体检", detail: "扫描断链、孤岛与重名", accent: "amber" },
          ]}
        />

        <SlideFlowDiagram
          steps={[
            { step: "4 · VIEW", title: "D3 双链图谱", detail: "定位孤岛与核心概念簇", accent: "cyan" },
            { step: "5 · QUERY", title: "索引精准检索", detail: "生成带 [[引用]] 的上下文", accent: "purple" },
            { step: "6 · ENHANCE", title: "人工审阅增补", detail: "绝不自动覆盖手写批注", accent: "emerald" },
          ]}
        />

        <SlideColumns>
          <SlideLayerStack
            title="职责分工：确定性脚本 vs 人类专家"
            layers={[
              {
                tag: "脚本自动",
                title: "INDEX.md 编译 / kb-lint / ZIP 打包",
                description: "零大模型 Token 消耗，离线即可秒级校验全部 [[双链]] 完整性",
                rightBadge: "0 Token",
                accent: "cyan",
              },
              {
                tag: "人机协同",
                title: "个人批注（personalNotes）与疑问（personalQuestions）",
                description: "任何自动抓取或更新只能追加建议，严禁静默覆盖用户手写内容",
                rightBadge: "非破坏性",
                accent: "emerald",
              },
            ]}
          />
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 flex flex-col justify-center gap-2 text-xs">
            <div className="font-mono text-emerald-300 font-semibold">站内可直接实操</div>
            <p className="text-slate-200 leading-relaxed">
              打开站内「我的知识库」即可直接体验：<strong>网页剪藏</strong>（Ingest）→ <strong>导出 Karpathy 目录 (.zip)</strong>（Compile）→ <strong>知识库体检</strong>（Lint）→ <strong>双链图谱</strong>（View）→ <strong>索引问答</strong>（Query）。
            </p>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}

