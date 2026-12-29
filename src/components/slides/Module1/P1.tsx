import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { SlideBarChart } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P1() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="欢迎来到第 1 课。今天不背语法，用 30 分钟亲手造出过去需要 5-6 人团队的 3 款未来软件。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m1" activeEntityId="local_workspace" />
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          免费第 1 课 · 30 分钟全景体验
        </div>
        <h1 className={slideType.title}>
          一个人，就是一支软件团队
          <br />
          <span className="text-gemini-purple">30 分钟造出你的第一版未来软件</span>
        </h1>

        <SlideBarChart
          title="研发方式对比 · 从 6 人 2 个月到 1 人 30 分钟"
          maxValue={100}
          items={[
            {
              label: "过去：5–6 人跨学科团队（前端 + 后端 + 算法 + 测试）",
              value: 100,
              displayValue: "2 个月 · 数十万成本",
              accent: "rose",
            },
            {
              label: "现在：1 人 + Antigravity 本地控制面",
              value: 18,
              displayValue: "30 分钟 · 首版可运行",
              accent: "emerald",
            },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { tag: "案例 01 · 编码决策", name: "私人战略虚拟董事会", sub: "5 角色对抗 + 风险雷达 + SQLite" },
            { tag: "案例 02 · 编码认知", name: "论文动态仿真实验室", sub: "实时滑块 + 100 组边界测试" },
            { tag: "案例 03 · 编码记忆", name: "断网个人数字分身", sub: "本地只读索引 + 原图路径溯源" },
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
