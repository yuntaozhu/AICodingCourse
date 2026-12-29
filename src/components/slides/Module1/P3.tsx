import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideRadarChart from "@/components/slides/common/SlideRadarChart";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P3() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="把 Antigravity 与网页聊天框的 15 项差距浓缩成手、眼、脑、盾四维雷达覆盖。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          手 · 眼 · 脑 · 盾 15 项跃迁
        </div>
        <h2 className={slideType.title}>
          为什么 <span className="text-gemini-purple">Antigravity</span> 能一人成团？
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5">
            <SlideRadarChart
              title="四维工程能力覆盖对比"
              size={260}
              axes={[
                { label: "手 · 控本机", primary: 95, baseline: 15 },
                { label: "眼 · 真感知", primary: 90, baseline: 25 },
                { label: "脑 · 存记忆", primary: 92, baseline: 20 },
                { label: "盾 · 跑验收", primary: 96, baseline: 10 },
              ]}
            />
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { title: "手 · 操控本机 (4 项)", accent: "border-cyan-500/40 text-cyan-300", desc: "直连项目目录改码、读写磁盘文件、跑本机命令行与后台调度。" },
              { title: "眼 · 真实感知 (2 项)", accent: "border-emerald-500/40 text-emerald-300", desc: "驱动真实 Chrome 截图核验，并安全直连私有库与外部服务。" },
              { title: "脑 · 复杂工程 (4 项)", accent: "border-purple-500/40 text-purple-300", desc: "前后端分层架构、SQLite 持久化、规则写死与多角色隔离。" },
              { title: "盾 · 工程验收 (5 项)", accent: "border-amber-500/40 text-amber-300", desc: "跨文件自动测试保护、读堆栈自愈、Git 一秒回退与本地主权。" },
            ].map((g) => (
              <div key={g.title} className={`${slideLayout.card} ${g.accent} p-3.5 space-y-1.5`}>
                <div className="text-sm font-bold">{g.title}</div>
                <p className="text-slate-300 leading-relaxed">{g.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}
