import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P4() {
  return (
    <Slide
      backgroundColor="#020205"
      notes="案例 01：《会争辩的私人虚拟董事会》。网页聊天框总是顺着你夸，而私人董事会让 5 位立场相反的角色隔离读取本地资料、多轮激辩并存进本地数据库。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`${slideType.eyebrow} font-mono text-gemini-cyan`}>
            案例 01 · 决策与博弈
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] font-mono text-amber-200">
            过去需 5 人研发团队 × 2 个月
          </span>
        </div>
        <h2 className={slideType.title}>
          《会争辩的“私人虚拟董事会”》
        </h2>

        <SlideColumns>
          <div className={slideLayout.stack}>
            <div className={`${slideLayout.card} border-rose-500/30`}>
              <div className="text-xs font-mono text-rose-300 mb-1">网页聊天框的硬伤</div>
              <p className={slideType.body}>
                你说想创业或买房，网页 AI 往往顺着你的思路夸；5 个角色挤在同一条对话里很快串台，也没法读取本地成套预算表并记录历史胜率。
              </p>
            </div>
            <div className={`${slideLayout.card} border-emerald-500/30`}>
              <div className="text-xs font-mono text-emerald-300 mb-1">Antigravity 一人造出的未来软件</div>
              <p className={slideType.body}>
                5 位立场相反的 AI 董事（严苛投资人 / 法务风控 / 竞品 CEO / 挑剔客户 / 财务审计）各自独立读取本地资料、联网核验数据、多轮互驳，最后生成风险雷达图并存入 SQLite 复盘库。
              </p>
            </div>
          </div>

          <div className={`${slideLayout.card} border-cyan-500/35 bg-slate-950/90`}>
            <div className="text-xs font-mono text-cyan-300 mb-2">多文件工程结构（virtual-boardroom/）</div>
            <pre className={`${slideType.code} text-slate-200 leading-relaxed`}>{`virtual-boardroom/
├── docs/              # 本地商业方案、合同与预算表
├── agents/            # 5 位董事独立角色规则与隔离切片
├── server/            # 多轮辩论状态机与引用出处校验
├── data/decisions.db  # 本地 SQLite 历史决策与胜率库
├── frontend/          # 辩论时间轴与 5 维风险雷达图
└── tests/             # 防角色串台与虚构数字拦截测试`}</pre>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}
