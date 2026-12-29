import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideVisualSplit from "@/components/slides/common/SlideVisualSplit";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P6a() {
  return (
    <Slide backgroundColor="#020205" notes="案例 03 第 1 幕：私人白板照、截图与语音备忘录的隐私与遗忘冲突。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="web_chat_wall" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          案例 03 · 第 1 幕 · 编码记忆主权
        </div>
        <h2 className={slideType.title}>《本地个人数字分身》：隐私与遗忘的死结</h2>

        <SlideVisualSplit
          visualFallback={
            <svg viewBox="0 0 420 240" className="w-full max-h-[260px]" role="img" aria-label="本地加密记忆保险箱示意">
              <rect x="20" y="25" width="210" height="190" rx="16" fill="#07131a" stroke="#34d399" strokeWidth="2" />
              <text x="125" y="52" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">本机私有存储区（不出机）</text>
              <rect x="38" y="72" width="174" height="36" rx="8" fill="#0f172a" stroke="#38bdf8" />
              <text x="125" y="94" textAnchor="middle" fill="#e2e8f0" fontSize="11">白板照片 &amp; 报错截图 (2,400+)</text>
              <rect x="38" y="120" width="174" height="36" rx="8" fill="#0f172a" stroke="#a78bfa" />
              <text x="125" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="11">会议语音转写 &amp; Markdown</text>
              <rect x="38" y="168" width="174" height="32" rx="8" fill="#052e2b" stroke="#34d399" />
              <text x="125" y="188" textAnchor="middle" fill="#6ee7b7" fontSize="11">SQLite memory.db (离线秒查)</text>
              <path d="M 245 120 L 295 120" stroke="#fb7185" strokeWidth="2.5" strokeDasharray="5 4" />
              <rect x="305" y="75" width="96" height="90" rx="12" fill="#2a0a18" stroke="#fb7185" strokeWidth="1.8" />
              <text x="353" y="114" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700">公共云端</text>
              <text x="353" y="134" textAnchor="middle" fill="#fda4af" fontSize="10">禁止上传原件</text>
            </svg>
          }
        >
          <div className={`${slideLayout.card} border-rose-500/35 bg-rose-950/20 p-3.5 space-y-1`}>
            <div className="text-xs font-mono text-rose-300">公共网页端的硬伤</div>
            <p className="text-xs text-slate-200 leading-relaxed">
              不敢把几千张私人白板照、账单截图与笔记传上网，关掉对话框后明天又找不到原图。
            </p>
          </div>
          <div className={`${slideLayout.card} border-emerald-500/35 bg-emerald-950/20 p-3.5 space-y-1`}>
            <div className="text-xs font-mono text-emerald-300">前沿探讨议题</div>
            <p className="text-xs text-slate-200 leading-relaxed">
              Local-First 架构如何在物理断网环境下，既秒搜十年积累又 100% 不外传数据？
            </p>
          </div>
        </SlideVisualSplit>
      </SlideShell>
    </Slide>
  );
}
