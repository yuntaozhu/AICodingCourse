import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideVisualSplit from "@/components/slides/common/SlideVisualSplit";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P2() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="很多学员会问：既然有了网页聊天框，为什么还要用 Antigravity？因为一做真软件，网页端立刻撞上三道硬墙。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="web_chat_wall" />
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          第 1 幕 · 网页聊天框的三道硬墙
        </div>
        <h2 className={slideType.title}>
          为什么 <span className="text-gemini-cyan">网页聊天框</span> 撑不起真软件？
        </h2>

        <SlideVisualSplit
          imageSrc="/assets/slides/m1-three-walls.jpg"
          imageAlt="网页聊天框三道硬墙 vs 本地智能体直连"
        >
          <div className={`${slideLayout.card} border-rose-500/35 bg-rose-950/20 p-3`}>
            <div className="text-xs font-mono text-rose-300">墙 01 · 碰不到真实电脑</div>
            <div className="text-xs text-slate-200 mt-1">
              摸不到硬盘里的成套资料与截图，也调不动本机命令行与计算库。
            </div>
          </div>
          <div className={`${slideLayout.card} border-amber-500/35 bg-amber-950/20 p-3`}>
            <div className="text-xs font-mono text-amber-300">墙 02 · 刷新即丢数据</div>
            <div className="text-xs text-slate-200 mt-1">
              没有本地 SQLite 持久化，关掉网页历史清零，多角色很快串台。
            </div>
          </div>
          <div className={`${slideLayout.card} border-purple-500/35 bg-purple-950/20 p-3`}>
            <div className="text-xs font-mono text-purple-300">墙 03 · 改多必崩</div>
            <div className="text-xs text-slate-200 mt-1">
              连改三轮就把旧页面改坏，没有自动化测试替你拦截报错。
            </div>
          </div>
        </SlideVisualSplit>
      </SlideShell>
    </Slide>
  );
}
