import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P2() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="很多学员会问：我已经在用 gemini.google.com/app 或豆包了，为什么还要装 Antigravity？把真正想做的复杂软件丢进网页聊天框，它会立刻撞上三道硬墙。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-5">
        <div className={`${slideType.eyebrow} font-mono text-rose-400 tracking-[0.2em]`}>
          第 1 幕 · 先看清网页聊天框的边界
        </div>
        <h2 className={slideType.title}>
          为什么 <span className="text-gemini-cyan">gemini.google.com/app</span> / 豆包
          <br />
          造不出你的梦想软件？
        </h2>
        <p className={`${slideType.body} max-w-4xl text-slate-300`}>
          做“单页 HTML 小游戏”或“个人主页”，网页版一句话就能画出来；但只要碰到下面三件事，网页聊天框立刻停在原地：
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className={`${slideLayout.card} border-rose-500/35 bg-rose-950/15 space-y-2`}>
            <div className="text-xs font-mono text-rose-300">撞墙 01 · 碰不到真实电脑</div>
            <h3 className="text-base font-bold text-white">只能单文件上传临时沙盒</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              网页端碰不到你硬盘里的几千张截图、成套方案或课程视频，也调不动本机视觉、音视频与编译工具。
            </p>
          </div>
          <div className={`${slideLayout.card} border-amber-500/35 bg-amber-950/15 space-y-2`}>
            <div className="text-xs font-mono text-amber-300">撞墙 02 · 刷新即丢数据</div>
            <h3 className="text-base font-bold text-white">单文件孤岛，留不住长期记忆</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Canvas 只是单页预览，没有本地 SQLite 数据库；关掉标签页数据归零，几个角色混在一条对话里很快串台。
            </p>
          </div>
          <div className={`${slideLayout.card} border-purple-500/35 bg-purple-950/15 space-y-2`}>
            <div className="text-xs font-mono text-purple-300">撞墙 03 · 改多必崩</div>
            <h3 className="text-base font-bold text-white">靠嘴说“没问题”，报错人肉搬运</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              连续加两三个新功能就把旧页面改坏；运行报错要人截图贴回对话框让 AI 猜，没有自动化测试兜底。
            </p>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
