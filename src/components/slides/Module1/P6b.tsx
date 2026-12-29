import Slide from "@/components/Slide";
import SlideAppWindowMock from "@/components/slides/common/SlideAppWindowMock";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

export default function P6b() {
  return (
    <Slide backgroundColor="#020205" notes="案例 03 第 2 幕：展示带物理断网绿灯的本地检索界面。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className={`${slideType.eyebrow} font-mono text-emerald-400 tracking-[0.2em]`}>
          案例 03 · 第 2 幕 · 目标成品界面
        </div>
        <h2 className={slideType.title}>断网秒查历史笔记，每条结论必附本地原图路径</h2>

        <SlideAppWindowMock title="local-memory-twin — 个人记忆时空检索台" badge="物理离线已就绪 · 0 云流量">
          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-cyan-500/35 bg-black/50 px-3 py-2 flex items-center justify-between font-mono">
              <span className="text-slate-200">🔍 三个月前白板上的系统架构草图</span>
              <span className="text-emerald-300">命中 2 条 (18ms)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px] text-emerald-300">
                  <span>2026-09-18 · 白板照片</span>
                  <span>匹配度 94%</span>
                </div>
                <div className="text-white font-semibold">三层隔离 + SQLite 架构手绘稿</div>
                <div className="font-mono text-[10px] text-cyan-300 bg-black/40 rounded px-2 py-1 truncate">
                  file:///D:/my-notes/whiteboards/2026-09-18-arch.jpg
                </div>
              </div>

              <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-3 space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px] text-cyan-300">
                  <span>2026-09-19 · 语音转写</span>
                  <span>关联同一天</span>
                </div>
                <div className="text-white font-semibold">“权限校验必须留在后端 API 入口”</div>
                <div className="font-mono text-[10px] text-cyan-300 bg-black/40 rounded px-2 py-1 truncate">
                  file:///D:/my-notes/voice/2026-09-19-memo.md#L12
                </div>
              </div>
            </div>
          </div>
        </SlideAppWindowMock>
      </SlideShell>
    </Slide>
  );
}
