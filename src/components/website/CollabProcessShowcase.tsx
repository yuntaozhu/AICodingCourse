import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BrainCircuit,
  Check,
  Compass,
  GitBranch,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { computeDualTomKlDivergence } from "@/data/livingCourseware";

export interface CollabProcessShowcaseProps {
  activeStageIdx: number;
  onSelectStage: (idx: number) => void;
  onEnterWorkspace: (moduleId?: string) => void;
}

interface PracticalTrack {
  id: string;
  label: string;
  headline: string;
  realGoal: string;
  stageDetails: {
    blackBoxFailure: string;
    blackBoxCost: string;
    humanAction: string;
    aiExecution: string;
    courseAssist: string;
    tangibleArtifact: string;
  }[];
}

const COLLAB_STAGES = [
  {
    step: "01",
    tag: "定边界",
    title: "先定真问题与人机边界",
    summary: "不用抽象大词开局，先用白话写清要解决的真问题与“绝不能编造/乱改”的底线。",
    courseModules: "M1–M2 分步梳理",
  },
  {
    step: "02",
    tag: "建底座",
    title: "搭建可协同的活体知识底座",
    summary: "不做一次性的死文档，而是用结构化目录锚定一手资料与规则，让 AI 每步有据可查。",
    courseModules: "M3–M5 辅助构建",
  },
  {
    step: "03",
    tag: "加阻尼",
    title: "间歇反例校对与双边校准",
    summary: "拆开黑盒按步推进：在盲区触发对比反例与合意困难，找不到依据立刻叫停纠偏。",
    courseModules: "M6–M11 辅助核验",
  },
  {
    step: "04",
    tag: "深交付",
    title: "在真实项目中持续演进",
    summary: "跨过“只能看不能改的 Demo”，通过延迟回访与真实反馈把认知沙盒做深做稳。",
    courseModules: "M12–M14 深入打磨",
  },
] as const;

const PRACTICAL_TRACKS: PracticalTrack[] = [
  {
    id: "knowledge-system",
    label: "实践 1 · 可协同的专业知识库",
    headline: "从“让 AI 打印一堆静态笔记” → “人机共享、可反事实推演的活体知识系统”",
    realGoal: "让个人或团队积累的案例、研究原典与业务规则真正能被 AI 准确调用，并随项目推进持续长出新结构。",
    stageDetails: [
      {
        blackBoxFailure: "直接丢给高度封装的第三方 AI 工具“帮我建个知识库”，瞬间吐出看似工整的分类目录和概括，实则把关键细节全部平滑抹掉。",
        blackBoxCost: "看似省事，后续每次提问都要重新解释背景，知识库成了不会生长的“静态死文件夹”。",
        humanAction: "人用 50 字定义知识库的真实使用场景（例如：每次写方案/做决策前要调哪三类证据），写明禁止 AI 脑补未核实结论。",
        aiExecution: "AI 按你的业务问题理出字段结构、标签约定与溯源格式，给出可审阅的骨架方案。",
        courseAssist: "课程 M1–M2 提供《真问题梳理表》与边界模板，帮你跳过盲目堆资料的无效开局。",
        tangibleArtifact: "产出《知识库结构与边界契约》：后续所有录入与检索都按同一张表运转。",
      },
      {
        blackBoxFailure: "把几十份 PDF 或纪要打包塞进聊天窗口或第三方黑盒空间，检索全靠算法碰运气，引用经常张冠李戴。",
        blackBoxCost: "你不知道 AI 到底读到了哪一段、遗漏了哪一页，人被迫花大量时间肉眼排雷。",
        humanAction: "筛选核心一手文档、业务规则与典型反例，确立“每条结论必须附原始出处与版本”的锚定规则。",
        aiExecution: "借助 AI Coding 轻量脚本完成原文切片、结构化索引和术语表建立，过程全部留在你本地/可控目录里。",
        courseAssist: "课程 M3–M5 手把手带你用 AI Coding 建立透明检索底座与本地笔记目录，零代码基础也能看懂改得动。",
        tangibleArtifact: "产出《可协同知识索引底座》：既能给人阅读复盘，也能让 AI 精准定位原文段落。",
      },
      {
        blackBoxFailure: "多聊几轮后模型遗忘前文约束，开始用漂亮套话掩盖证据不足，或者自造一串看似高级但无实际含义的新词。",
        blackBoxCost: "表面看似字字珠玑，真拿到现实决策或汇报中一追问就露馅。",
        humanAction: "开启“反拟合核查”：强制要求列明推理断层与反例；遇到“材料未覆盖”直接触发停机，人亲自补入一手资料。",
        aiExecution: "AI 严格区分“原文直接支持”与“待人核查的推论”，并自动标注前后矛盾处等待拍板。",
        courseAssist: "课程 M6–M11 提供反谄媚校验清单与分步检查流程，把原本藏在黑盒里的漂移错误提前拦下。",
        tangibleArtifact: "产出《带出处与置信分级的结论简报》：每一步推演都能追到具体文档依据。",
      },
      {
        blackBoxFailure: "项目换个季度或换个任务，之前的聊天记录和临时摘要全部作废，只能从零重开对话。",
        blackBoxCost: "人在不同聊天框之间疲于搬运，零散经验攒不成长期资料。",
        humanAction: "把每次实战中验证过的新案例、新规则、纠偏记录写回底座，主导整个知识系统的版本更新。",
        aiExecution: "AI 自动比对新旧规则冲突、生成增量更新提案，并在下一轮实战中直接复用最新共识。",
        courseAssist: "课程 M12–M14 结合真实知识系统案例与导师异步审校，陪你跑通“越用越准”的长期协同流程。",
        tangibleArtifact: "建成《活体人机协同知识库》：换任何新模型或新任务，你的核心知识系统依然握在手里。",
      },
    ],
  },
  {
    id: "custom-tool",
    label: "实践 2 · 打破黑盒的工具自建",
    headline: "从“凑合用高度封装的黑盒软件” → “用 AI Coding 掌管专属活体工具”",
    realGoal: "不再受限于第三方工具的固定模板与黑盒定价，把自己的工作流真正做成一个看得见内部逻辑、随时能调能改的实用工具。",
    stageDetails: [
      {
        blackBoxFailure: "把需求直接扔进一键生成工具，1 分钟做出漂亮界面，但字段含义、计算逻辑和数据流向全被封装在背后。",
        blackBoxCost: "Demo 看起来很惊艳，真正投入业务使用时想改一个小规则都要全盘推翻重来。",
        humanAction: "先把核心业务流画成“输入 → 规则判断 → 结果确认”三段白话说明，明确哪些数据绝不能外泄或误改。",
        aiExecution: "AI 先输出一份人能看懂的数据结构与功能边界清单，经过你点头再动工写任何逻辑。",
        courseAssist: "课程 M1–M2 带你用非程序员视角读懂“边界清单”，从第一天起就把工具主导权留给自己。",
        tangibleArtifact: "产出《工具输入输出与红线清单》：先把规则谈清，再让 AI 动手实现。",
      },
      {
        blackBoxFailure: "数据随便存在第三方平台临时内存或单一庞大文件里，一旦修改功能就把老数据冲乱。",
        blackBoxCost: "项目做到 70% 时越改越慌，不知道 AI 刚才顺手改动了哪一块。",
        humanAction: "将个人规则、模板与业务记录分门别类放进清晰目录，把历史经验整理成 AI 必须读取的参考底座。",
        aiExecution: "AI Coding 依据你的目录契约生成独立、互不干扰的数据读写模块，每次只改你允许的那一小块。",
        courseAssist: "课程 M3–M5 教你分开组织“功能逻辑”与“知识/数据存储”，再复杂的实用工具也能条理清晰。",
        tangibleArtifact: "产出《清晰分层的工作区与规则库》：结构一目了然，换规则不用动底层架构。",
      },
      {
        blackBoxFailure: "功能出错时 AI 只会反复安慰“已修复”，实际上可能悄悄改坏了其它正常页面或删掉了校验逻辑。",
        blackBoxCost: "靠人肉点十遍测试十分疲惫，始终不敢把工具真正用到关键工作里。",
        humanAction: "设置必过检查项（如边界空值、权限核对、错误提示），不通过就拒绝进入下一步。",
        aiExecution: "AI 在固定检验标准下自查边界情况，把潜在故障直接暴露给你，不再用“一切正常”敷衍交差。",
        courseAssist: "课程 M6–M11 提供可直接套用的质量巡检动作，帮非技术背景的你守住工具稳定性底线。",
        tangibleArtifact: "产出《关键流程自检报告》：每个按钮与每条计算结果都有明确核对记录。",
      },
      {
        blackBoxFailure: "做完一个“一次性展示品”发完朋友圈就结束，面对真实客户或复杂业务变化立刻卡壳。",
        blackBoxCost: "工具变成了无法继续改动的半成品，最后还是退回手工处理。",
        humanAction: "结合真实使用中的卡点继续扩展模块、调整判断规则，真正把工具嵌入日常工作流。",
        aiExecution: "AI 根据新反馈精准做局部增强，同时复用已有检查项确保老功能零破坏。",
        courseAssist: "课程 M12–M14 配合真实项目剖析与导师针对性点评，帮你跨过从“做着玩”到“真能用”的最后一公里。",
        tangibleArtifact: "交付《可控、可扩展的专属数字工具》：彻底摆脱对黑盒代工工具的依赖。",
      },
    ],
  },
  {
    id: "deep-research",
    label: "实践 3 · 反拟合的深度研究与决策",
    headline: "从“帮机器筛选百万字平滑废话” → “有依据、有对抗的深度分析系统”",
    realGoal: "彻底跳出大模型“高分套话”与“表面逻辑自洽”的拟合陷阱，在长周期研究、策展、商业分析与严肃写作中做出真正立得住的成果。",
    stageDetails: [
      {
        blackBoxFailure: "让 AI 直接分析复杂命题，它立刻调用“不仅……而且……”的修辞模板，拼出似是而非的宏大结论。",
        blackBoxCost: "读起来顺滑流利，但拿掉装饰术语后，根本没有解决任何现实中的具体矛盾。",
        humanAction: "开局立下“表达禁用清单”与核心假设，明确规定每条新判断必须写明适用前提与失效条件。",
        aiExecution: "AI 收起迎合姿态与修饰泡沫，只围绕你限定的真实矛盾提出可证伪的分析路径。",
        courseAssist: "课程 M1–M2 将反谄媚约束编成开局规则，让你告别被 AI 漂亮废话牵着走的旧习惯。",
        tangibleArtifact: "产出《去泡沫命题卡与禁用词边界》：逼迫分析从第一句就落到实处。",
      },
      {
        blackBoxFailure: "引用文献、数据案例全靠模型参数记忆发挥，真去核对时发现一半页码和出处都是模型编出来的。",
        blackBoxCost: "审稿人或领导一核查就暴露硬伤，最后反而比不用 AI 更耗费精力。",
        humanAction: "将原始史料、行业报告与一手调研记录导入协同底座，下达“找不到依据即停机”铁律。",
        aiExecution: "AI Coding 搭建引用优先的对照台，每句关键推论后必须挂载明确的材料坐标。",
        courseAssist: "课程 M3–M5 教你建立“材料先行”的人机协同流，把幻觉从源头锁死。",
        tangibleArtifact: "产出《一手材料锚定库》：所有观点与论据双向可追溯。",
      },
      {
        blackBoxFailure: "让单一 AI 顺着自己的话往下写，或者在同一个窗口扮演几个角色“演双簧吵架”，看似犀利实则仍是顺从。",
        blackBoxCost: "看似经历了深度推演，其实全程在同一个概率回音室里自我循环。",
        humanAction: "引入不同视角的交叉挑刺与反向反例测试，把最难啃的逻辑断点留给人亲自思考裁决。",
        aiExecution: "AI 按不同检验维度批量列出“可能推翻本结论的三个脆弱点”，充当高强度逻辑探针。",
        courseAssist: "课程 M6–M11 训练你用“异构对照 + 停机复盘”机制，让机器帮你排雷而非替你敷衍。",
        tangibleArtifact: "产出《漏洞排查与反例校验清单》：把经不起推敲的伪因果提前清零。",
      },
      {
        blackBoxFailure: "交出终稿就散场，下次做关联课题时之前核查过的材料、排查过的盲区全部归零重来。",
        blackBoxCost: "每次研究都像重新搬一次砖，零散收获留不下可复用的方法体系。",
        humanAction: "人类学者或决策者握紧最终裁决权，将本次攻克的认知误区与一手论证记入长期协同库。",
        aiExecution: "AI 协助归档决策脉络、保留人机接缝与关键判断依据，服务下一阶段研究推进。",
        courseAssist: "课程 M12–M14 依托深度实战方法论与导师审校，助你建立个人专属的“认知外骨骼”。",
        tangibleArtifact: "完成《经得起现实检验的深度研究系统》：既出可靠成果，更留下方法论资产。",
      },
    ],
  },
];

const GUARDRAIL_SWITCHES = [
  {
    id: "anti-fluff",
    label: "开启「反平滑拟合」：禁用空洞套话，要求直击真问题与前提边界",
  },
  {
    id: "living-kb",
    label: "挂载「可协同知识库」：所有分析与改动锚定一手材料，并随过程持续更新",
  },
  {
    id: "human-stop",
    label: "启用「停机与反例核查」：找不到依据立刻停下，由人做最终判断拍板",
  },
] as const;

const PRIOR_HYPOTHESES = [
  {
    id: "autopilot_fast",
    label: "A. 一键全权代劳且零摩擦才最快、效果最好",
    isResonant: false,
    counterexample:
      "反例实证：当 AI 代劳度升至 90% 且无反例阻尼时，M1 确定性核测得「拟合陷阱风险 76%，预期认知债务 81%」——脱离 AI 后人自己无法排查任何真故障。",
  },
  {
    id: "human_boundary",
    label: "B. 人先立边界并主动采样，仅在盲区用反例校准",
    isResonant: true,
    counterexample:
      "稳态共振验证：保留人的边界设定与适度「合意困难」（Spec 80% / Anchor 82% / Friction 70%），系统稳态率可达 87%+，且脱离辅助工具后独立判断力持续上升。",
  },
] as const;

export default function CollabProcessShowcase({
  activeStageIdx,
  onSelectStage,
  onEnterWorkspace,
}: CollabProcessShowcaseProps) {
  const [activeTrackId, setActiveTrackId] = useState<string>(PRACTICAL_TRACKS[0].id);
  const [enabledSwitches, setEnabledSwitches] = useState<Record<string, boolean>>({
    "anti-fluff": true,
    "living-kb": true,
    "human-stop": true,
  });

  // Interactive Dual-Bayesian Prior Prediction + Ordered Probit Confidence (1-5)
  const [priorHypothesisId, setPriorHypothesisId] = useState<"autopilot_fast" | "human_boundary">(
    "autopilot_fast"
  );
  const [priorConfidence, setPriorConfidence] = useState<number>(4);

  const activeTrack =
    PRACTICAL_TRACKS.find((t) => t.id === activeTrackId) ?? PRACTICAL_TRACKS[0];
  const stageMeta = COLLAB_STAGES[activeStageIdx] ?? COLLAB_STAGES[0];
  const stageDetail = activeTrack.stageDetails[activeStageIdx] ?? activeTrack.stageDetails[0];
  const selectedPrior =
    PRIOR_HYPOTHESES.find((h) => h.id === priorHypothesisId) ?? PRIOR_HYPOTHESES[0];

  const activeSwitchCount = Object.values(enabledSwitches).filter(Boolean).length;

  const klPreview = useMemo(() => {
    const confWeight = (priorConfidence - 1) / 4;
    const pEgo: [number, number, number, number] = [0.08, 0.14, 0.24, 0.54];
    const pAlter: [number, number, number, number] = selectedPrior.isResonant
      ? [
          0.08 * (1 - confWeight * 0.4),
          0.14 * (1 - confWeight * 0.3),
          0.26,
          0.52 + confWeight * 0.2,
        ]
      : [
          0.42 + confWeight * 0.22,
          0.32,
          0.18 - confWeight * 0.1,
          0.08 - confWeight * 0.04,
        ];
    return computeDualTomKlDivergence(pEgo, pAlter);
  }, [priorConfidence, selectedPrior.isResonant]);

  const toggleSwitch = (id: string) => {
    setEnabledSwitches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* 4-Stage Interactive Human-AI Collaboration Loop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {COLLAB_STAGES.map((stage, idx) => {
          const isActive = activeStageIdx === idx;
          return (
            <button
              key={stage.step}
              type="button"
              onClick={() => onSelectStage(idx)}
              className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                isActive
                  ? "border-sky-600 bg-sky-50/70 shadow-sm"
                  : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={isActive ? "text-sky-700 font-semibold tabular-nums" : "text-sky-700 tabular-nums"}>
                  STEP {stage.step} · {stage.tag}
                </span>
                <span className="text-slate-500">{stage.courseModules}</span>
              </div>
              <div className="text-[14.5px] font-bold text-slate-900 leading-snug">{stage.title}</div>
              <p className="text-[13px] text-slate-600 leading-[1.6]">{stage.summary}</p>
            </button>
          );
        })}
      </div>

      {/* Deep Practical Project Walkthrough */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6 space-y-5 shadow-sm">
        {/* Track Selector Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-sky-700 font-semibold">
              PRACTICAL SYSTEM LAB · 看课程如何陪你把真实项目做深
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {activeTrack.headline}
            </h3>
            <p className="text-[13.5px] text-slate-600 leading-[1.65] max-w-3xl">
              {activeTrack.realGoal}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {PRACTICAL_TRACKS.map((track) => {
              const selected = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveTrackId(track.id)}
                  className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "border-sky-700 bg-sky-700 text-white font-semibold shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950"
                  }`}
                >
                  {track.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Collaboration Contrast: Black Box vs Coding Everything Human-AI System */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Black-Box Failure Mode */}
          <div className="lg:col-span-5 rounded-xl border border-rose-200 bg-rose-50/65 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-rose-700 font-semibold inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>若只用高度封装黑盒工具 / 纯聊天</span>
                </span>
                <span className="text-slate-500">STEP {stageMeta.step}</span>
              </div>
              <div className="text-[15px] font-bold text-slate-900">为什么往往做不到深入就卡住？</div>
              <p className="text-[13.5px] text-slate-700 leading-[1.65]">
                {stageDetail.blackBoxFailure}
              </p>
            </div>

            <div className="rounded-lg border border-rose-200 bg-white p-3.5 space-y-1">
              <div className="text-[11px] font-mono text-rose-700 font-semibold">隐形代价与认知债务</div>
              <p className="text-[13px] text-slate-700 leading-[1.6]">
                {stageDetail.blackBoxCost}
              </p>
            </div>
          </div>

          {/* Right: Transparent Coding Everything Human-AI Process */}
          <div
            className={`lg:col-span-7 rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors bg-white ${
              activeSwitchCount === 3
                ? "border-sky-200"
                : activeSwitchCount >= 1
                ? "border-amber-300"
                : "border-rose-300"
            }`}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-sky-700 font-semibold inline-flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>CODING EVERYTHING · 人机协同白盒解法</span>
                </span>
                <span
                  className={
                    activeSwitchCount === 3
                      ? "text-emerald-700 font-semibold"
                      : "text-amber-700 font-semibold"
                  }
                >
                  {stageMeta.courseModules} · 主导权锁紧：{activeSwitchCount}/3
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                  <div className="text-[11px] font-mono text-emerald-700 font-semibold">
                    人的主导动作（拿回控制权）
                  </div>
                  <p className="text-[13px] text-slate-700 leading-[1.6]">
                    {stageDetail.humanAction}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                  <div
                    className={`text-[11px] font-mono font-semibold ${
                      activeSwitchCount === 3 ? "text-sky-700" : "text-amber-700"
                    }`}
                  >
                    AI 协同执行（{activeSwitchCount === 3 ? "在边界内发力" : "缺约束时的偏航风险"}）
                  </div>
                  <p className="text-[13px] text-slate-700 leading-[1.6]">
                    {activeSwitchCount === 3
                      ? stageDetail.aiExecution
                      : [
                          !enabledSwitches["anti-fluff"]
                            ? "未关「反平滑拟合」：AI 倾向用顺耳但空洞的高分套话跳过关键机制分析。"
                            : null,
                          !enabledSwitches["living-kb"]
                            ? "未挂「可协同知识库」：模型只能靠通用记忆猜测，跨轮次后忘记既有共识。"
                            : null,
                          !enabledSwitches["human-stop"]
                            ? "未设「停机与反例核查」：遇到材料缺口时 AI 会自行脑补伪造依据凑出完整答复。"
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                  <div className="text-[11px] font-mono text-violet-700 font-semibold inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>课程如何辅助你完成这一步</span>
                  </div>
                  <p className="text-[13px] text-slate-700 leading-[1.6]">
                    {stageDetail.courseAssist}
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1">
                  <div className="text-[11px] font-mono text-emerald-700 font-semibold inline-flex items-center gap-1.5">
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>本阶段可留存的实际成果</span>
                  </div>
                  <p className="text-[13px] text-emerald-950 leading-[1.6]">
                    {stageDetail.tangibleArtifact}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Human Agency Switches */}
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-mono text-slate-500">
                <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-sky-700" />
                  <span>点击开关，体验“人机主导权约束”关闭与开启时的直接差异：</span>
                </span>
                <span className={activeSwitchCount === 3 ? "text-sky-700 font-semibold" : "text-amber-700 font-semibold"}>
                  {activeSwitchCount === 3
                    ? "人机系统就绪：边界清晰、依据可查、可随项目持续深入"
                    : activeSwitchCount >= 1
                    ? "部分失控：缺少关键阻尼，深入到后期易出现漂移"
                    : "退回黑盒模式：AI 开始自由拟合套话与幻觉，建议恢复主导"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {GUARDRAIL_SWITCHES.map((sw) => {
                  const checked = Boolean(enabledSwitches[sw.id]);
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => toggleSwitch(sw.id)}
                      className={`text-left px-3 py-2.5 rounded-lg border text-xs leading-snug transition-colors cursor-pointer flex items-start gap-2 ${
                        checked
                          ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                          : "border-rose-300 bg-rose-50 text-rose-900 hover:border-rose-400"
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center ${
                          checked
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-rose-400 bg-white"
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span>{sw.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Dual-Bayesian Micro-Preview: Prior Prediction + 1-5 Confidence + IAIF Contrastive Probe */}
        <div className="rounded-xl border border-violet-200 bg-white p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-violet-700">
              <BrainCircuit className="w-4 h-4" />
              <span>双贝叶斯微体验 · 先验直觉预估 × IAIF 对比式反例预览</span>
            </div>
            <span
              className={`font-mono text-xs tabular-nums px-2.5 py-0.5 rounded-md border ${
                klPreview >= 0.42
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800"
              }`}
            >
              D_KL(P_Ego || P_Alter) = {klPreview.toFixed(3)} ·{" "}
              {klPreview >= 0.42 ? "触发对比反例探针" : "先验稳态吻合"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="text-xs font-medium text-slate-700">
                选择你的直觉先验假设（点击切换对比 AI 静默探针反馈）：
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRIOR_HYPOTHESES.map((hyp) => {
                  const active = hyp.id === priorHypothesisId;
                  return (
                    <button
                      key={hyp.id}
                      type="button"
                      onClick={() => setPriorHypothesisId(hyp.id)}
                      className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        active
                          ? "border-violet-600 bg-violet-50 text-violet-950 font-semibold"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {hyp.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-slate-600 font-medium">你的先验信心评级（Ordered Probit 1–5）：</span>
                {[1, 2, 3, 4, 5].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setPriorConfidence(lv)}
                    className={`w-7 h-7 rounded-md font-mono tabular-nums text-xs border transition-colors cursor-pointer ${
                      priorConfidence === lv
                        ? "border-sky-700 bg-sky-700 text-white font-semibold"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`lg:col-span-5 rounded-lg border p-3.5 text-xs leading-[1.65] ${
                selectedPrior.isResonant
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                  : "border-amber-200 bg-amber-50/80 text-amber-950"
              }`}
            >
              <div className="font-mono text-[11px] font-semibold mb-1">
                {selectedPrior.isResonant
                  ? "IAIF 引擎状态：AMBIENT_SILENT（静默护航）"
                  : "IAIF 引擎触发：CONTRASTIVE_PROBE（高信心盲区校准）"}
              </div>
              {selectedPrior.counterexample}
            </div>
          </div>
        </div>

        {/* Footer CTA bridging into Course Workbench (where Cursor sandbox lives) & Section 3 */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              具体工具实操（含 Cursor 提示词与 M1 双贝叶斯活体沙盒）均已放在课程工作台内部，按你的节奏逐步解锁。
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onEnterWorkspace("m1")}
              className="inline-flex items-center gap-1.5 text-sky-700 font-semibold hover:underline cursor-pointer"
            >
              <span>去第 1 课工作台实操活体认知沙盒</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href="#custom-project"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>去下方定制你的实践项目路径 ↓</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
