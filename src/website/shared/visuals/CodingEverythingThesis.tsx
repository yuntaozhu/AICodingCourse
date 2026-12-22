import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

interface ThesisBand {
  id: string;
  index: string;
  codeFormula: string;
  title: string;
  axiom: string;
  body: string;
  shift: string;
}

const THESES: ThesisBand[] = [
  {
    id: "order",
    index: "01",
    codeFormula: "code(intent) => order",
    title: "语言与秩序的分野",
    axiom: "自然语言用于说服与抒情，Code 用于建立不可违背的秩序。",
    body: "只靠口头语言和 AI 交流，每一句约定都暴露在歧义与遗忘之下。把工作中的隐性直觉写成可执行规则，思考才第一次具备可复现、可核验的形态。",
    shift: "认知跃迁：从“反复解释意图” → “一次写清不可越过的边界”",
  },
  {
    id: "exoskeleton",
    index: "02",
    codeFormula: "code(judgment) => skeleton",
    title: "思维的外部骨骼",
    axiom: "把一次性灵感，锻造成可反复调用的判断结构。",
    body: "审阅一份商业协议、推演一组数理模型，或是整理十年的阅读笔记，只要把原则结构化为规则与边界，你的判断就不再受当天情绪与记忆衰减的影响。",
    shift: "认知跃迁：从“凭感觉临场发挥” → “带确定性核验清单的个人方法论”",
  },
  {
    id: "legislation",
    index: "03",
    codeFormula: "code(domain) => sovereignty",
    title: "语法门槛消失之后",
    axiom: "过去只有程序员能立法，现在每个人都能。",
    body: "AI 接管了繁琐的语法翻译。人终于可以从死记硬背的编码细节中抽身，站回真正关键的立法位置，专注定义自己所在领域的规律、边界与事实。",
    shift: "认知跃迁：从“工具的追随者” → “规则与秩序的制定者”",
  },
];

interface EverythingDomain {
  id: string;
  tag: string;
  domain: string;
  vagueIntent: string;
  codedLaw: string;
  outcome: string;
}

const EVERYTHING_DOMAINS: EverythingDomain[] = [
  {
    id: "decision",
    tag: "CODING DECISIONS",
    domain: "商业与风控判断",
    vagueIntent: "“帮我审审这份合同，注意回款风险”",
    codedLaw: "rule: 账期 > 60 天且无履约担保 -> 自动标红拦截并附条款页码",
    outcome: "把模糊经验转化为零漏报的审查法条",
  },
  {
    id: "inquiry",
    tag: "CODING INQUIRY",
    domain: "学术与深度研究",
    vagueIntent: "“总结这三十篇论文，引用一定要严谨”",
    codedLaw: "rule: 每条结论绑定原文段落 ID + 强制并列反方证据，缺出处即拒答",
    outcome: "把考据纪律转化为防幻觉的准入制度",
  },
  {
    id: "taste",
    tag: "CODING TASTE",
    domain: "审美与写作表达",
    vagueIntent: "“文风要克制自然，别写得像营销软文”",
    codedLaw: "rule: 禁用浮夸词表 + 句长节奏自动校验脚本，违规行定点打回重写",
    outcome: "把个人品味转化为可批处理的质量标尺",
  },
  {
    id: "system",
    tag: "CODING SYSTEMS",
    domain: "产品与系统架构",
    vagueIntent: "“加个导出功能，千万别改坏原来的页面”",
    codedLaw: "rule: 共享 Schema 类型契约 + 核心目录只读白名单 + 回归断言门禁",
    outcome: "把架构意图转化为五十文件零漂移的护栏",
  },
];

const CIVILIZATION_CHAIN = [
  {
    step: "01",
    en: "LANGUAGE",
    zh: "语言",
    transform: "经验 → 知识",
    desc: "将散落的个体经验凝结为可记录、可传播的知识。",
    pastMachine: false,
  },
  {
    step: "02",
    en: "MATHEMATICS",
    zh: "数学",
    transform: "知识 → 结构",
    desc: "将自然语言知识提炼为严密、可推演的形式结构。",
    pastMachine: false,
  },
  {
    step: "03",
    en: "CODING",
    zh: "编码",
    transform: "结构 → 现实行动",
    desc: "将形式结构直接编译为现实世界中可运行的行动。",
    pastMachine: true,
  },
];

const PARADIGM_TRAITS = [
  { label: "可执行", en: "EXECUTABLE", detail: "脱离一次性口头沟通与手工搬运" },
  { label: "可验证", en: "VERIFIABLE", detail: "直接接受环境反馈与确定性校验" },
  { label: "可复用", en: "REUSABLE", detail: "在低边际成本下持续演进与规模化调用" },
];

/**
 * 第三幕：高反差象牙白哲学宣言核心舞台
 * 以文明符号认知链（语言→数学→Coding）、LLM 全链贯通图解、精密天体仪与万物转译台，讲透 Coding Everything 范式
 */
export default function CodingEverythingThesis() {
  const [activeId, setActiveId] = useState<string>(THESES[0].id);
  const [domainId, setDomainId] = useState<string>(EVERYTHING_DOMAINS[0].id);

  const activeDomain =
    EVERYTHING_DOMAINS.find((d) => d.id === domainId) ?? EVERYTHING_DOMAINS[0];

  return (
    <div className="space-y-14 text-slate-950">
      {/* 新增核心视觉：人类文明的符号认知链（语言 → 数学 → Coding）与 LLM 历史性贯通 */}
      <div className="border-y border-slate-900/15 py-9 space-y-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="text-[11px] font-mono tracking-[0.2em] uppercase text-emerald-700 font-bold">
            CIVILIZATIONAL COGNITIVE CHAIN // 文明认知链与非人类计算主体的诞生
          </div>
          <div className="text-xs font-mono text-slate-500">
            EXPERIENCE → KNOWLEDGE → STRUCTURE → ACTION
          </div>
        </div>

        {/* 三阶符号转化链 */}
        <div className="grid md:grid-cols-3 border border-slate-900/15 bg-white/75 divide-y md:divide-y-0 md:divide-x divide-slate-900/15">
          {CIVILIZATION_CHAIN.map((stage, idx) => (
            <div key={stage.step} className="p-6 space-y-3 relative">
              <div className="flex items-center justify-between gap-2">
                <span className="font-[family-name:var(--font-display)] text-4xl leading-none text-slate-900/20">
                  {stage.step}
                </span>
                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-slate-500">
                  {stage.en}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-950">{stage.zh}</h3>
                <div className="text-xs font-mono font-semibold text-emerald-700">
                  {stage.transform}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{stage.desc}</p>

              {idx < CIVILIZATION_CHAIN.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden md:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full border border-slate-900/20 bg-[#f4f3ef] items-center justify-center text-slate-700"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 过去 vs LLM 时代：机器参与范围的跨度对比条 */}
        <div className="space-y-3">
          <div className="grid md:grid-cols-3 gap-2 items-center">
            <div className="hidden md:block text-[11px] font-mono text-slate-400">
              过去：机器缺席语言与数学抽象层
            </div>
            <div className="hidden md:block" />
            <div className="rounded-lg border border-slate-900/15 bg-slate-200/75 px-3.5 py-2 text-[11px] font-mono text-slate-700 flex items-center justify-between">
              <span className="font-semibold">PAST · 传统机器</span>
              <span>仅停留在末端执行层</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-950 text-white px-5 py-4 border border-slate-900 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-full bg-[#bef264] text-black text-[10px] font-mono font-bold shrink-0">
                LLM 时代 · 全链贯通
              </span>
              <span className="text-sm font-medium text-white">
                人类历史上第一次拥有能够大规模生产、重组并探索科学符号的非人类计算主体。
              </span>
            </div>
            <span className="text-[11px] font-mono text-[#bef264] shrink-0">
              LANGUAGE ━━━ MATH ━━━ CODING
            </span>
          </div>
        </div>

        {/* Coding Everything 行动范式与三大显性结构价值 */}
        <div className="grid lg:grid-cols-12 gap-6 items-start pt-2">
          <p className="lg:col-span-6 text-sm sm:text-[15px] text-slate-700 leading-relaxed ce-body-pretty">
            随着这一能力向现实世界延伸，<strong className="text-slate-950 font-semibold">Coding Everything（万物皆可编码）</strong>正在成为它的核心行动范式。它将模糊的意图、隐性的经验与复杂的协作规则，转化为可执行、可验证、可复用的显性结构。
          </p>

          <div className="lg:col-span-6 grid sm:grid-cols-3 gap-3">
            {PARADIGM_TRAITS.map((trait) => (
              <div
                key={trait.en}
                className="border-l-2 border-emerald-700 bg-white/75 pl-3.5 pr-3 py-2.5 space-y-1"
              >
                <div className="text-[10px] font-mono tracking-wider text-emerald-700 font-bold">
                  {trait.en}
                </div>
                <div className="text-sm font-bold text-slate-950">{trait.label}</div>
                <div className="text-xs text-slate-600 leading-relaxed">{trait.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 顶部通栏哲学对比铭文带 */}
      <div className="grid md:grid-cols-2 border-y border-slate-900/15 divide-y md:divide-y-0 md:divide-x divide-slate-900/15">
        <div className="py-6 md:pr-8 space-y-1.5">
          <div className="text-[10px] font-mono tracking-[0.22em] uppercase text-slate-500">
            NARROW VIEW // 狭义误解
          </div>
          <div className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl tracking-[0.05em] text-slate-400 line-through decoration-[#ea580c]/80">
            CODING = WRITING SOFTWARE ONLY
          </div>
          <p className="text-xs text-slate-600">
            把代码窄化为程序员敲网页、写接口的手艺。
          </p>
        </div>

        <div className="py-6 md:pl-8 space-y-1.5">
          <div className="text-[10px] font-mono tracking-[0.22em] uppercase text-emerald-700 font-semibold">
            OUR PHILOSOPHY // 核心哲学
          </div>
          <div className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl tracking-[0.05em] text-slate-950">
            CODING EVERYTHING = LEGISLATING ORDER FOR ALL THOUGHT
          </div>
          <p className="text-xs text-slate-700">
            把人类一切领域的判断、品味、红线与记忆，写成机器必须遵守的秩序。
          </p>
        </div>
      </div>

      {/* 中部：三段核心命题 + 精密几何天体仪 */}
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 divide-y divide-slate-900/12 border-y border-slate-900/12">
          {THESES.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                onMouseEnter={() => setActiveId(item.id)}
                className={`w-full text-left py-7 px-4 -mx-4 transition-colors cursor-pointer ${
                  active ? "bg-slate-950/[0.045]" : "hover:bg-slate-950/[0.02]"
                }`}
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className={`font-[family-name:var(--font-display)] text-3xl leading-none ${
                      active ? "text-emerald-700" : "text-slate-300"
                    }`}
                  >
                    {item.index}
                  </span>
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-950">
                        {item.title}
                      </h3>
                      <span
                        className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${
                          active
                            ? "border-emerald-700/40 text-emerald-800 bg-emerald-600/10 font-semibold"
                            : "border-slate-900/15 text-slate-500"
                        }`}
                      >
                        {item.codeFormula}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        active ? "text-emerald-800" : "text-slate-700"
                      }`}
                    >
                      {item.axiom}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-[58ch] ce-body-pretty">
                      {item.body}
                    </p>
                    <div className="text-xs font-mono text-sky-800 pt-1">{item.shift}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 右侧：高对比建筑墨线天体仪 */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center py-2">
          <svg
            viewBox="0 0 380 380"
            className="w-full max-w-[380px] h-auto"
            aria-label="Coding Everything 哲学几何天体仪图解"
          >
            <defs>
              <radialGradient id="ceCoreGlowLight" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#15803d" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#0284c7" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#f4f3ef" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="190" cy="190" r="168" fill="url(#ceCoreGlowLight)" />

            <line x1="18" y1="190" x2="362" y2="190" stroke="rgba(15,23,42,0.12)" strokeWidth="1" />
            <line x1="190" y1="18" x2="190" y2="362" stroke="rgba(15,23,42,0.12)" strokeWidth="1" />

            {/* 外环刻度盘：模糊意图空间 */}
            <motion.circle
              cx="190"
              cy="190"
              r="154"
              fill="none"
              stroke={activeId === "order" ? "#15803d" : "rgba(15,23,42,0.28)"}
              strokeWidth={activeId === "order" ? "1.8" : "1.1"}
              strokeDasharray={activeId === "order" ? "8 4" : "3 7"}
              animate={{ rotate: activeId === "order" ? 0 : activeId === "exoskeleton" ? 90 : 180 }}
              transition={{ duration: 0.95, ease: "easeInOut" }}
              style={{ transformOrigin: "190px 190px" }}
            />

            {/* 中环六边形：外部思维骨骼 */}
            <motion.polygon
              points="190,56 306,123 306,257 190,324 74,257 74,123"
              fill="rgba(2,132,199,0.04)"
              stroke={activeId === "exoskeleton" ? "#15803d" : "#0369a1"}
              strokeWidth={activeId === "exoskeleton" ? 2.4 : 1.5}
              animate={{
                scale: activeId === "exoskeleton" ? 1.05 : 1,
                rotate: activeId === "exoskeleton" ? 30 : 0,
              }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              style={{ transformOrigin: "190px 190px" }}
            />

            {/* 内核正方形：可执行立法契约 */}
            <motion.rect
              x="124"
              y="124"
              width="132"
              height="132"
              fill="rgba(21,128,61,0.08)"
              stroke="#0f172a"
              strokeWidth={activeId === "legislation" ? 2.6 : 1.6}
              animate={{
                rotate: activeId === "legislation" ? 45 : 0,
                scale: activeId === "legislation" ? 1.08 : 1,
              }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              style={{ transformOrigin: "190px 190px" }}
            />

            {/* 核心主权锚点 */}
            <motion.circle
              cx="190"
              cy="190"
              r="7"
              fill="#ea580c"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: "190px 190px" }}
            />
            <circle cx="190" cy="190" r="18" fill="none" stroke="rgba(234,88,12,0.4)" strokeWidth="1.2" />

            <text x="190" y="24" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="monospace">
              RAW INTENT · 模糊直觉
            </text>
            <text x="190" y="96" textAnchor="middle" fill="#0369a1" fontSize="10" fontFamily="monospace" fontWeight="600">
              EXOSKELETON · 规则骨骼
            </text>
            <text x="190" y="162" textAnchor="middle" fill="#15803d" fontSize="10" fontFamily="monospace" fontWeight="700">
              CODING EVERYTHING
            </text>
            <text x="190" y="224" textAnchor="middle" fill="#0f172a" fontSize="10" fontFamily="monospace" fontWeight="700">
              人掌立法主权
            </text>
            <text x="190" y="366" textAnchor="middle" fill="#15803d" fontSize="10" fontFamily="monospace" fontWeight="600">
              {activeId === "order"
                ? "01 // 从口头祈求到可执行秩序"
                : activeId === "exoskeleton"
                  ? "02 // 不随情绪衰减的判断结构"
                  : "03 // 语法消失后人人皆可立法"}
            </text>
          </svg>
        </div>
      </div>

      {/* 底部：万物编码实时转译台 */}
      <div className="border-t border-b border-slate-900/15 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-mono tracking-[0.2em] uppercase text-emerald-700 font-semibold">
              EVERYTHING → CODE TRANSLATOR // 万物如何被编码
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-950">
              切换任意脑力领域，看“一句口头叮嘱”如何变成“可执行秩序”
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {EVERYTHING_DOMAINS.map((d) => {
              const active = d.id === domainId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDomainId(d.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
                    active
                      ? "bg-slate-950 text-white font-bold shadow-sm"
                      : "border border-slate-900/20 bg-white/70 text-slate-700 hover:bg-white hover:text-slate-950"
                  }`}
                >
                  {d.domain}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid md:grid-cols-11 gap-4 items-center pt-1">
          <div className="md:col-span-4 border-l-2 border-[#ea580c] pl-4 py-1 space-y-1">
            <div className="text-[10px] font-mono tracking-wider text-[#c2410c] font-semibold">
              BEFORE · 口头模糊意图
            </div>
            <div className="text-sm text-slate-700 font-medium">{activeDomain.vagueIntent}</div>
          </div>

          <div className="md:col-span-1 flex items-center justify-center text-emerald-700">
            <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
          </div>

          <div className="md:col-span-6 border-l-2 border-emerald-700 bg-slate-950 text-white px-5 py-3.5 space-y-1.5 rounded-r-xl shadow-sm">
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-wider">
              <span className="text-[#bef264] font-bold">{activeDomain.tag}</span>
              <span className="text-sky-300">{activeDomain.outcome}</span>
            </div>
            <div className="text-xs sm:text-sm font-mono text-white leading-relaxed">
              {activeDomain.codedLaw}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
