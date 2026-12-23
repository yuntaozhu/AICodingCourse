import React, { useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, GripVertical } from "lucide-react";

interface SplitScenario {
  id: string;
  label: string;
  domainTag: string;
  vibeMetrics: string;
  lawMetrics: string;
  vibeSteps: { round: string; text: string; note: string }[];
  lawSteps: { gate: string; text: string; note: string }[];
}

const SCENARIOS: SplitScenario[] = [
  {
    id: "scale",
    label: "01 系统工程（50 文件扩展）",
    domainTag: "CODING SOFTWARE ARCHITECTURE",
    vibeMetrics: "口径分裂 9 处 · 返工 3.5 小时",
    lawMetrics: "50 文件零漂移 · 12 分钟一次通过",
    vibeSteps: [
      { round: "ROUND 01", text: "“帮我加上新导出格式，顺便别动原来的解析逻辑。”", note: "口头祈求无契约" },
      { round: "FILE 18", text: "上下文塞满历史片段，模型顺手改写公共函数，旧字段静默丢失。", note: "隐性假设漂移" },
      { round: "FILE 37", text: "模型为掩盖报错，擅自放宽类型检查并删掉异常分支。", note: "静默吞错" },
      { round: "FILE 50", text: "第 70% 处修一处坏三处，人被迫熬夜逐行通读生成结果。", note: "祈求概率破产" },
    ],
    lawSteps: [
      { gate: "01 SPEC", text: "先写清目标、红线与禁止触碰的目录白名单。", note: "边界先行锁定" },
      { gate: "02 SCHEMA", text: "把输入输出写进共享类型与 Schema，拒绝各写一套。", note: "单一事实来源" },
      { gate: "03 ASSERT", text: "每次改动自动运行静态检查与确定性断言，越界当场拦截。", note: "机器客观裁决" },
      { gate: "04 DELIVER", text: "边界之外寸步不让，边界之内放手让算力高速推进。", note: "规模化稳态交付" },
    ],
  },
  {
    id: "business",
    label: "02 商业与风控（条款研判）",
    domainTag: "CODING BUSINESS JUDGMENT",
    vibeMetrics: "漏审免责陷阱 3 处 · 前后结论打架",
    lawMetrics: "红线清单 100% 核验 · 风险零漏报",
    vibeSteps: [
      { round: "PROMPT 01", text: "“帮我看看这份四十页合作协议有没有风险。”", note: "标准模糊不清" },
      { round: "PROMPT 02", text: "模型给出通顺摘要，却漏掉附件里致命的连带赔偿条款。", note: "注意力滑坡" },
      { round: "PROMPT 03", text: "换一种问法再审一遍，模型竟给出截然相反的修改建议。", note: "随机采样摇摆" },
      { round: "PROMPT 04", text: "表面省了十分钟，最后还得人从第一页重头人工排雷。", note: "无法承担责任" },
    ],
    lawSteps: [
      { gate: "01 REDLINE", text: "把过往踩坑经验写成二十条不可退让的审查红线规则。", note: "把直觉写成法条" },
      { gate: "02 EXTRACT", text: "强制模型按结构化字段提取违约、管辖与赔偿上限。", note: "消除模糊概括" },
      { gate: "03 DIFF", text: "自动比对提取结果与我方底线阈值，超标项高亮报警。", note: "规则自动验真" },
      { gate: "04 DECIDE", text: "AI 交出带页码证据的风险清单，人只聚焦最终商业拍板。", note: "判断主权在握" },
    ],
  },
  {
    id: "research",
    label: "03 学术与考据（三十篇文献综述）",
    domainTag: "CODING RESEARCH RIGOR",
    vibeMetrics: "幻觉引用 ×4 · 失效旧规混入结论",
    lawMetrics: "条条结论可溯源 · 缺证据即显式拒答",
    vibeSteps: [
      { round: "STEP 01", text: "把新旧混合的三十份论文与报告一股脑塞进对话框。", note: "信源未经准入" },
      { round: "STEP 02", text: "模型把三年前已推翻的旧数据拼进核心论点，语气笃定。", note: "顺滑编造事实" },
      { round: "STEP 03", text: "追问出处时，模型顺手拼凑出一条并不存在的文献编号。", note: "二次幻觉掩饰" },
      { round: "STEP 04", text: "研究者花一下午逐句核查原文，信任感彻底归零。", note: "核查成本倒挂" },
    ],
    lawSteps: [
      { gate: "01 ADMIT", text: "入库前标记发表年份、样本量与有效状态，淘汰过期信源。", note: "准入前硬过滤" },
      { gate: "02 GROUND", text: "每条论断强制绑定原文段落定位，无出处禁止生成。", note: "证据强绑定" },
      { gate: "03 COUNTER", text: "同时检索支持证据与反方边界，禁止单边迎合提问者。", note: "正反双向校准" },
      { gate: "04 REFUSE", text: "证据不足时触发诚实拒答，把未知空白清晰留给人去探索。", note: "严守学术诚实" },
    ],
  },
];

/**
 * 第一幕：50/50 通栏可拖拽裂屏对照舞台
 * 通过系统工程、商业风控、学术考据三大跨界现场，反复印证 Coding Everything 的立法哲学
 */
export default function SplitLegislativeStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [splitPct, setSplitPct] = useState(46);
  const [dragging, setDragging] = useState(false);
  const [mobileTab, setMobileTab] = useState<"law" | "vibe">("law");

  const current = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const orderDominance = 100 - splitPct;

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(16, Math.min(84, Math.round(pct))));
  };

  return (
    <div className="w-full border-y border-white/12 bg-[#050507] select-none">
      {/* 顶部跨界现场切换栏：体现万物皆可 Coding */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto pb-0.5 md:pb-0">
          {SCENARIOS.map((item) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScenarioId(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-[#bef264] text-black font-bold shadow-[0_0_20px_rgba(190,242,100,0.25)]"
                    : "text-white/65 hover:text-white border border-white/14 bg-white/[0.03]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="text-[#bef264]/85 hidden lg:inline">{current.domainTag}</span>
          <div className="hidden md:inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.03] p-0.5">
            {[
              { label: "看祈求失控", pct: 82 },
              { label: "50/50", pct: 50 },
              { label: "看立法秩序", pct: 18 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSplitPct(preset.pct)}
                className={`px-2.5 py-1 rounded-full text-[10px] transition-colors cursor-pointer ${
                  Math.abs(splitPct - preset.pct) <= 4
                    ? "bg-white/18 text-white font-semibold"
                    : "text-white/55 hover:text-white"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <span className="text-white/45 hidden xl:inline">
            ⇄ 可拖动分割线 · 秩序视野 {orderDominance}%
          </span>
        </div>
      </div>

      {/* 桌面端 50/50 高对比可拖拽裂屏 */}
      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        className="relative w-full min-h-[520px] hidden md:block overflow-hidden"
      >
        {/* 底层右侧：Coding Everything · 为算力立法 */}
        <div className="absolute inset-0 ce-architectural-grid bg-[radial-gradient(circle_at_74%_26%,rgba(190,242,100,0.16),transparent_60%)] flex justify-end">
          <div className="w-1/2 h-full pl-8 pr-6 lg:pl-14 lg:pr-10 py-10 flex flex-col justify-between gap-6">
            <div className="space-y-2.5 max-w-lg mr-auto w-full">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[#bef264]/35 bg-[#bef264]/10 text-[11px] font-mono tracking-widest text-[#bef264]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>LEGISLATE · CODING EVERYTHING</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
                  先立边界，再放行算力
                </h3>
                <span className="font-[family-name:var(--font-display)] text-3xl tracking-wider text-[#bef264]/40">
                  ORDER
                </span>
              </div>
              <div className="text-xs font-mono text-[#bef264]">{current.lawMetrics}</div>
            </div>

            <div className="space-y-2.5 max-w-lg mr-auto w-full">
              {current.lawSteps.map((row) => (
                <div
                  key={row.gate}
                  className="border-l-2 border-[#bef264] bg-[#08100a]/85 backdrop-blur-xs px-4 py-3 space-y-1 shadow-sm"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#bef264] font-bold">{row.gate}</span>
                    <span className="text-sky-300/80">{row.note}</span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed">{row.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 上层左侧：Vibe Chat · 向黑盒祈求 */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          className="absolute inset-0 bg-[#0d0606] bg-[radial-gradient(circle_at_26%_28%,rgba(255,107,0,0.22),transparent_58%)]"
        >
          <div className="w-1/2 h-full pr-8 pl-6 lg:pr-14 lg:pl-10 py-10 flex flex-col justify-between gap-6">
            <div className="space-y-2.5 max-w-lg ml-auto w-full">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[#ff6b00]/40 bg-[#ff6b00]/10 text-[11px] font-mono tracking-widest text-[#ff8c38]">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>PRAY · 自然语言碰运气</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-2xl lg:text-3xl font-bold text-white/90 tracking-tight">
                  把约定留在聊天框，终究失控
                </h3>
                <span className="font-[family-name:var(--font-display)] text-3xl tracking-wider text-[#ff6b00]/40 line-through">
                  LUCK
                </span>
              </div>
              <div className="text-xs font-mono text-[#ff8c38]">{current.vibeMetrics}</div>
            </div>

            <div className="space-y-2.5 max-w-lg ml-auto w-full">
              {current.vibeSteps.map((row) => (
                <div
                  key={row.round}
                  className="border-l-2 border-[#ff6b00]/80 bg-black/70 px-4 py-3 space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#ff8c38] font-semibold">{row.round}</span>
                    <span className="text-white/45">{row.note}</span>
                  </div>
                  <p className="text-xs text-white/75 leading-relaxed">{row.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 中央激光“立法分界线” */}
        <div
          style={{ left: `${splitPct}%` }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateFromClientX(e.clientX);
          }}
          role="slider"
          aria-label="左右拖动立法分割线以对比向黑盒祈求与为算力立法"
          aria-valuemin={16}
          aria-valuemax={84}
          aria-valuenow={splitPct}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setSplitPct((p) => Math.max(16, p - 4));
            if (e.key === "ArrowRight") setSplitPct((p) => Math.min(84, p + 4));
          }}
          className="absolute top-0 bottom-0 -translate-x-1/2 w-10 flex flex-col items-center justify-center cursor-ew-resize z-20 group focus-visible:outline-none"
        >
          <div className="w-[2px] flex-1 bg-gradient-to-b from-white/15 via-[#bef264] to-white/15 shadow-[0_0_14px_rgba(190,242,100,0.65)]" />
          <div className="my-2 px-2.5 py-2 rounded-full border border-[#bef264]/60 bg-black/95 text-white shadow-[0_0_24px_rgba(190,242,100,0.35)] flex items-center gap-1 group-hover:scale-105 transition-transform">
            <GripVertical className="w-3.5 h-3.5 text-[#bef264]" />
            <span className="text-[10px] font-mono text-[#bef264] pr-0.5">立法线</span>
          </div>
          <div className="w-[2px] flex-1 bg-gradient-to-b from-white/15 via-[#bef264] to-white/15 shadow-[0_0_14px_rgba(190,242,100,0.65)]" />
        </div>
      </div>

      {/* 移动端紧凑分段对比视图 */}
      <div className="md:hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-[#080a0f] flex items-center justify-between gap-2">
          <div className="grid grid-cols-2 gap-1.5 w-full rounded-full border border-white/12 bg-black/60 p-1 text-xs font-mono">
            <button
              type="button"
              onClick={() => setMobileTab("law")}
              className={`py-2 px-3 rounded-full transition-colors cursor-pointer ${
                mobileTab === "law"
                  ? "bg-[#bef264] text-black font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              先立边界（秩序）
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("vibe")}
              className={`py-2 px-3 rounded-full transition-colors cursor-pointer ${
                mobileTab === "vibe"
                  ? "bg-[#ff8c38] text-black font-bold"
                  : "text-white/70 hover:text-white"
              }`}
            >
              靠聊天猜（失控）
            </button>
          </div>
        </div>

        {mobileTab === "vibe" ? (
          <div className="p-5 space-y-4 bg-[#0d0606]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#ff8c38]">
              <span>PRAY · 向黑盒祈求</span>
              <span>{current.vibeMetrics}</span>
            </div>
            <div className="space-y-2.5">
              {current.vibeSteps.map((row) => (
                <div key={row.round} className="border-l-2 border-[#ff6b00]/80 bg-black/50 pl-3 pr-2.5 py-2 space-y-0.5">
                  <div className="text-[11px] font-mono text-[#ff8c38]">
                    {row.round} · {row.note}
                  </div>
                  <div className="text-xs text-white/80 leading-relaxed">{row.text}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4 bg-[#050806]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#bef264]">
              <span>LEGISLATE · CODING EVERYTHING</span>
              <span>{current.lawMetrics}</span>
            </div>
            <div className="space-y-2.5">
              {current.lawSteps.map((row) => (
                <div key={row.gate} className="border-l-2 border-[#bef264] bg-[#08100a]/85 pl-3 pr-2.5 py-2 space-y-0.5">
                  <div className="text-[11px] font-mono text-[#bef264]">
                    {row.gate} · {row.note}
                  </div>
                  <div className="text-xs text-white/90 leading-relaxed">{row.text}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
