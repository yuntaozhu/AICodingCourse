import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P1() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="欢迎来到免费第 1 课。今天不讲枯燥的工程概念，而是用 30 分钟带你亲手触摸 3 个过去需要 5-7 人专业研发团队才能做成的未来软件。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-5">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          免费第 1 课 · 30 分钟全景体验
        </div>
        <h1 className={slideType.title}>
          一个人，就是一支软件团队
          <br />
          <span className="text-gemini-purple">30 分钟造出你的第一版未来软件</span>
        </h1>
        <div className="h-1 w-24 bg-gemini-cyan" />

        <SlideColumns className="pt-1">
          <div className={`${slideLayout.card} border-rose-500/35 bg-rose-950/20`}>
            <div className="text-xs font-mono text-rose-300 mb-2">过去 · 养不起研发团队只能放弃</div>
            <p className={slideType.body}>
              想做私人虚拟董事会、可玩的交互仿真实验室、或者本地隐私记忆分身，过去需要 <strong className="text-white">5–6 人跨学科团队 + 2 个月 + 数十万研发费</strong>。
            </p>
          </div>
          <div className={`${slideLayout.card} border-emerald-500/35 bg-emerald-950/20`}>
            <div className="text-xs font-mono text-emerald-300 mb-2">今天 · 你 + Antigravity + 30 分钟</div>
            <p className={slideType.body}>
              用自然语言当指挥官，让 AI 住进你的电脑文件夹：<strong className="text-white">连磁盘、连数据库、跑测试自己修错</strong>，一个人跑出第一版真软件。
            </p>
          </div>
        </SlideColumns>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {[
            { tag: "案例 01", name: "会争辩的私人虚拟董事会", sub: "多角色对抗 + 本地决策档案" },
            { tag: "案例 02", name: "可玩的交互仿真实验室", sub: "教材变滑块实验 + 防错测试" },
            { tag: "案例 03", name: "本地个人记忆与数字分身", sub: "照片语音不出本机 + 原图溯源" },
          ].map((item) => (
            <div key={item.tag} className={`${slideLayout.card} border-cyan-500/30 p-3.5`}>
              <div className="text-[11px] font-mono text-gemini-cyan">{item.tag}</div>
              <div className="text-sm font-semibold text-white mt-0.5">{item.name}</div>
              <div className="text-xs text-slate-400 mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>
      </SlideShell>
    </Slide>
  );
}
