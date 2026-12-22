import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P6() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="案例 03：《真正懂你的本地个人记忆与数字分身》。把几千张截图、白板照片、语音和笔记指向一个本地文件夹，断网也能按时间线与原图溯源，且数据 100% 不出本机。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`${slideType.eyebrow} font-mono text-emerald-400`}>
            案例 03 · 记忆与分身
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] font-mono text-amber-200">
            过去需 6 人多模态检索团队 × 2 个月
          </span>
        </div>
        <h2 className={slideType.title}>
          《真正懂你的“本地个人记忆与数字分身”》
        </h2>

        <SlideColumns>
          <div className={`${slideLayout.card} border-rose-500/30`}>
            <div className="text-xs font-mono text-rose-300 mb-2">网页聊天框做不到的两件事</div>
            <ul className={`space-y-2 ${slideType.body}`}>
              <li>• <strong className="text-white">隐私与体量：</strong>不可能把几千张私人截图、白板照、语音备忘录全传到公共网页聊天室。</li>
              <li>• <strong className="text-white">持续索引与溯源：</strong>网页聊完就忘，找不到“三个月前拍的那张白板原图”。</li>
            </ul>
          </div>

          <div className={`${slideLayout.card} border-emerald-500/35`}>
            <div className="text-xs font-mono text-emerald-300 mb-2">Local-First 个人数字分身</div>
            <ul className={`space-y-2 ${slideType.body}`}>
              <li>• <strong className="text-white">增量解析入库：</strong>只读扫描本地文件夹，提取图片文字与语音转写，写入本地 SQLite。</li>
              <li>• <strong className="text-white">断网可查 + 原图溯源：</strong>按时空时间轴检索，每条结果必附本地原图路径。</li>
            </ul>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
