/**
 * 《活体认知课件规范（Living Courseware Unit v4.1）》客户端安全模型与确定性仿真核
 * Note: Never include question answerIndex or instructor-only secrets in client-bundled files.
 */

export type EpistemicOrder = "evidence_first" | "concept_first";

export interface EpistemicProfile {
  rPrecisionRecall: number; // [0, 1] 0=探索优先, 1=严谨排错优先
  presentationOrder: EpistemicOrder;
  scaffoldingBudget: number; // [0, 1]
  deliberatelyUnaware: boolean; // 纯粹独立思考开关 (Deliberately Unaware Mode)
}

export type BayesianMasteryTier = "none" | "instant_pass" | "steady_internalized";

export type TrajectoryPhase =
  | "HUMAN_SAMPLING"
  | "CONTRASTIVE_PROBE"
  | "FEYNMAN_DEBUG"
  | "COMPREHENSION_GATE";

export interface DifficultyKnobSpec {
  knobId:
    | "hide_reference_curve"
    | "inject_aleatoric_noise"
    | "concept_suppression"
    | "feynman_broken_mode";
  label: string;
  description: string;
  scaffoldingLevel: "HIGH" | "MEDIUM" | "LOW" | "NONE";
}

export interface GradualLayerSliderSpec {
  id:
    | "specBoundaryStrictness"
    | "priorEvidenceAnchoring"
    | "counterexampleFriction"
    | "aiAutonomyDelegation";
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  hint: string;
}

export interface SandboxParams {
  specBoundaryStrictness: number; // 0..100
  priorEvidenceAnchoring: number; // 0..100
  counterexampleFriction: number; // 0..100
  aiAutonomyDelegation: number; // 0..100
}

export interface SimulationOutput {
  systemReliabilityPct: number; // 系统可验证稳态率 0..100
  hallucinationFitTrapPct: number; // 平滑拟合与幻觉风险 0..100
  humanOwnershipScore: number; // 想法所有权与控制度 0..100
  projectedCognitiveDebt: number; // 预期认知债务风险 0..100
  aleatoricNoiseBand: number; // 客观环境随机噪声区间 (+/- pct)
  epistemicBlindspotPct: number; // 模型与人类知识盲区百分比 0..100
  stabilityVerdict: "healthy_resonance" | "fit_trap_drift" | "cognitive_debt_risk";
}

export interface PedagogicalInvariantSpec {
  testName: string;
  inputParams: SandboxParams;
  expectedConstraint: string;
}

export interface PublicProbeQuestion {
  id: string;
  title: string;
  scenarioPrompt: string;
  options: [string, string, string, string];
  suggestedParams?: SandboxParams;
}

export interface LivingCoursewareUnitPublic {
  conceptId: string;
  moduleId: string;
  title: string;
  versionLabel: string;
  pckDag: {
    prerequisites: string[];
    coreMisconceptionTitles: string[];
  };
  /** 严格遵守 <= 4 个同屏潜在变量拉杆以契合人类工作记忆上限 */
  layer1Sliders: GradualLayerSliderSpec[];
  difficultyKnobs: DifficultyKnobSpec[];
  priorProbe: PublicProbeQuestion;
  comprehensionGate: PublicProbeQuestion;
  delayedCheck: PublicProbeQuestion;
  feynmanDebugChallenge: {
    title: string;
    brokenRuleSnippet: string;
    symptomsDescription: string;
    goalInstruction: string;
  };
}

export const DEFAULT_M1_SANDBOX_PARAMS: SandboxParams = {
  specBoundaryStrictness: 55,
  priorEvidenceAnchoring: 50,
  counterexampleFriction: 45,
  aiAutonomyDelegation: 50,
};

/**
 * Pure Simulation Kernel for M1 Living Courseware:
 * Deterministic neuro-symbolic model mapping human boundary design, evidence anchoring,
 * contrastive friction, and AI delegation into reliability, fitting trap, ownership, and cognitive debt.
 */
export function simulateM1LivingKernel(
  params: SandboxParams,
  options?: { injectAleatoricNoise?: boolean }
): SimulationOutput {
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
  const spec = Math.max(0, Math.min(100, params.specBoundaryStrictness));
  const anchor = Math.max(0, Math.min(100, params.priorEvidenceAnchoring));
  const friction = Math.max(0, Math.min(100, params.counterexampleFriction));
  const deleg = Math.max(0, Math.min(100, params.aiAutonomyDelegation));

  // Unconstrained high AI delegation without boundaries or evidence feeds fitting trap & error cascade
  const unanchoredDelegation = Math.max(0, deleg - 0.55 * spec - 0.45 * anchor);
  const hallucinationFitTrapPct = clamp(
    78 - 0.42 * anchor - 0.28 * spec - 0.18 * friction + 0.48 * unanchoredDelegation
  );

  // Human ownership grows with deliberate sampling, boundary rules, and desirable friction; erodes with blind delegation
  const rawOwnership =
    0.36 * spec + 0.32 * anchor + 0.34 * friction - 0.38 * Math.max(0, deleg - 45) + 18;
  const humanOwnershipScore = clamp(rawOwnership);

  // Cognitive debt spikes nonlinearly when AI delegation is high while human friction/evidence anchoring are low
  const delegationExcess = Math.max(0, deleg - 40);
  const cognitiveOffloadFactor = (100 - friction * 0.65 - anchor * 0.35) / 100;
  const projectedCognitiveDebt = clamp(delegationExcess * 1.15 * Math.max(0.15, cognitiveOffloadFactor));

  // Real system reliability requires balanced human grounding + scoped AI compute
  const synergyBonus =
    spec >= 50 && anchor >= 50 && friction >= 40 && deleg >= 30 && deleg <= 70 ? 14 : 0;
  const noisePenalty = options?.injectAleatoricNoise ? 4.5 : 0;
  const rawReliability =
    26 +
    0.28 * spec +
    0.3 * anchor +
    0.22 * friction +
    0.18 * Math.min(deleg, 65) -
    0.35 * unanchoredDelegation +
    synergyBonus -
    noisePenalty;
  const systemReliabilityPct = clamp(rawReliability);

  // Epistemic blindspot decreases with evidence anchoring & counterexample friction
  const epistemicBlindspotPct = clamp(92 - 0.48 * anchor - 0.36 * friction - 0.16 * spec);

  // Aleatoric noise band (irreducible real-world variance) remains around 4%~11%
  const aleatoricNoiseBand = options?.injectAleatoricNoise
    ? Math.round((7.5 + (deleg / 100) * 3.5) * 10) / 10
    : Math.round((4.0 + (deleg / 100) * 2.0) * 10) / 10;

  let stabilityVerdict: SimulationOutput["stabilityVerdict"] = "healthy_resonance";
  if (projectedCognitiveDebt >= 42 || humanOwnershipScore < 40) {
    stabilityVerdict = "cognitive_debt_risk";
  } else if (hallucinationFitTrapPct >= 48 || systemReliabilityPct < 58) {
    stabilityVerdict = "fit_trap_drift";
  }

  return {
    systemReliabilityPct,
    hallucinationFitTrapPct,
    humanOwnershipScore,
    projectedCognitiveDebt,
    aleatoricNoiseBand,
    epistemicBlindspotPct,
    stabilityVerdict,
  };
}

/**
 * Pedagogical TDD Invariant Assertions for M1 Pure Simulation Kernel
 */
export function runM1KernelTddInvariants(): Array<{
  testName: string;
  passed: boolean;
  detail: string;
}> {
  const autopilot = simulateM1LivingKernel({
    specBoundaryStrictness: 15,
    priorEvidenceAnchoring: 10,
    counterexampleFriction: 5,
    aiAutonomyDelegation: 95,
  });
  const resonance = simulateM1LivingKernel({
    specBoundaryStrictness: 80,
    priorEvidenceAnchoring: 82,
    counterexampleFriction: 70,
    aiAutonomyDelegation: 55,
  });
  const unanchored = simulateM1LivingKernel({
    specBoundaryStrictness: 70,
    priorEvidenceAnchoring: 15,
    counterexampleFriction: 60,
    aiAutonomyDelegation: 65,
  });
  const anchored = simulateM1LivingKernel({
    specBoundaryStrictness: 70,
    priorEvidenceAnchoring: 85,
    counterexampleFriction: 60,
    aiAutonomyDelegation: 65,
  });

  const checks = [
    {
      testName: "全权黑盒代劳必然累积更高认知债务",
      passed:
        autopilot.projectedCognitiveDebt > resonance.projectedCognitiveDebt + 25 &&
        autopilot.stabilityVerdict === "cognitive_debt_risk",
      detail: `Autopilot Debt=${autopilot.projectedCognitiveDebt} vs Resonance Debt=${resonance.projectedCognitiveDebt}`,
    },
    {
      testName: "提高一手材料与先验锚定单调降低平滑拟合陷阱",
      passed: anchored.hallucinationFitTrapPct < unanchored.hallucinationFitTrapPct - 20,
      detail: `Anchored Trap=${anchored.hallucinationFitTrapPct}% vs Unanchored=${unanchored.hallucinationFitTrapPct}%`,
    },
    {
      testName: "人机共振稳态区的真实可靠性显著高于盲目高委派",
      passed:
        resonance.systemReliabilityPct > autopilot.systemReliabilityPct + 20 &&
        resonance.stabilityVerdict === "healthy_resonance",
      detail: `Resonance Reliability=${resonance.systemReliabilityPct}% vs Autopilot=${autopilot.systemReliabilityPct}%`,
    },
    {
      testName: "客观 Aleatoric 噪声与主观 Epistemic 盲区彼此解耦",
      passed:
        resonance.aleatoricNoiseBand > 0 &&
        resonance.epistemicBlindspotPct < autopilot.epistemicBlindspotPct - 30,
      detail: `Aleatoric=${resonance.aleatoricNoiseBand}%, Epistemic Blindspot=${resonance.epistemicBlindspotPct}%`,
    },
  ];

  return checks;
}

/**
 * Pure deterministic BKT posterior updater + forgetting decay
 */
export function updateBktPosterior(input: {
  pKnow: number;
  pLearn: number;
  pGuess: number;
  pSlip: number;
  correct: boolean;
}): number {
  const clampProb = (n: number) => Math.max(0.01, Math.min(0.99, n));
  const pL = clampProb(input.pKnow);
  const pT = clampProb(input.pLearn);
  const pG = clampProb(input.pGuess);
  const pS = clampProb(input.pSlip);

  let posteriorGivenObs: number;
  if (input.correct) {
    const num = pL * (1 - pS);
    const den = num + (1 - pL) * pG;
    posteriorGivenObs = den > 0 ? num / den : pL;
  } else {
    const num = pL * pS;
    const den = num + (1 - pL) * (1 - pG);
    posteriorGivenObs = den > 0 ? num / den : pL;
  }

  const nextKnow = posteriorGivenObs + (1 - posteriorGivenObs) * pT;
  return Math.round(clampProb(nextKnow) * 10000) / 10000;
}

/**
 * Compute discrete KL divergence D_KL(P_Ego || P_Alter) over 4 cognitive states:
 * [0: BlackBox Illusion, 1: Smooth Fit Confusion, 2: Partial Boundary, 3: Resonant Mastery]
 */
export function computeDualTomKlDivergence(
  pEgo: [number, number, number, number],
  pAlter: [number, number, number, number]
): number {
  const normalize = (arr: [number, number, number, number]): [number, number, number, number] => {
    const eps = arr.map((v) => Math.max(0.005, v));
    const sum = eps.reduce((a, b) => a + b, 0);
    return [eps[0] / sum, eps[1] / sum, eps[2] / sum, eps[3] / sum];
  };
  const e = normalize(pEgo);
  const a = normalize(pAlter);
  let kl = 0;
  for (let i = 0; i < 4; i++) {
    kl += e[i] * Math.log(e[i] / a[i]);
  }
  return Math.round(Math.max(0, kl) * 10000) / 10000;
}

/**
 * IAIF Guardrails: Cold-start Burn-in + Intervention Cooldown + Deliberately Unaware Mode
 */
export function evaluateIaifGuardrails(input: {
  deliberatelyUnaware: boolean;
  interactionCountSinceColdStart: number;
  elapsedSecondsSinceFirstInteraction: number;
  lastInterventionAt: Date | null;
  actionsSinceLastIntervention: number;
  klDivergence: number;
  repairRate: number;
  hitMisconceptionId: string | null;
  now?: Date;
}): {
  decision:
    | "SILENT_UNAWARE"
    | "COLD_START_SILENT"
    | "COOLDOWN_SILENT"
    | "AMBIENT_SILENT"
    | "TRIGGER_PROBE";
  reason: string;
} {
  if (input.deliberatelyUnaware) {
    return {
      decision: "SILENT_UNAWARE",
      reason: "已开启「纯粹独立思考模式」，系统暂停遥测与一切主动介入。",
    };
  }

  // Cold-Start Burn-in: first 3 actions OR first 45 seconds strictly stay silent
  if (input.interactionCountSinceColdStart < 3 || input.elapsedSecondsSinceFirstInteraction < 45) {
    return {
      decision: "COLD_START_SILENT",
      reason: "处于冷启动探索保护期（前 3 次操作或前 45 秒保持静默，不打断直觉探索）。",
    };
  }

  // Cooldown Window: >= 120s AND >= 4 actions since previous intervention
  const now = input.now ?? new Date();
  if (input.lastInterventionAt) {
    const secsSinceLast = (now.getTime() - input.lastInterventionAt.getTime()) / 1000;
    if (secsSinceLast < 120 || input.actionsSinceLastIntervention < 4) {
      return {
        decision: "COOLDOWN_SILENT",
        reason: "处于干预冷却窗口内，让学习者独立消化上一轮对比反例。",
      };
    }
  }

  if (input.hitMisconceptionId || input.klDivergence >= 0.42 || input.repairRate >= 0.45) {
    return {
      decision: "TRIGGER_PROBE",
      reason: input.hitMisconceptionId
        ? `命中典型先验迷思 (${input.hitMisconceptionId})，触发对比反例微实验`
        : `双边认知散度 D_KL=${input.klDivergence.toFixed(2)} 超阈值，触发间歇对比探针`,
    };
  }

  return {
    decision: "AMBIENT_SILENT",
    reason: "认知轨迹与预期自由能位于稳态区间，AI 保持静默伴随。",
  };
}

/**
 * Dual-Layer MaskingAgent:
 * Layer 1 = Deterministic token/regex/code-block sanitizer preventing answer leakage.
 * Layer 2 = Policy abstraction cap enforcement.
 */
export function applyDualLayerMasking(input: {
  rawText: string;
  forbiddenTokens: string[];
  forbidSolutionDisclosure: boolean;
}): {
  sanitizedText: string;
  blockedByLayer1: boolean;
  matchedTokens: string[];
} {
  let out = input.rawText;
  const matchedTokens: string[] = [];

  if (input.forbidSolutionDisclosure) {
    // Strip markdown code blocks that might give copy-paste solutions
    if (/```[\s\S]*?```/.test(out)) {
      matchedTokens.push("code_solution_block");
      out = out.replace(/```[\s\S]*?```/g, "【系统已按防剧透规则遮蔽完整解答片段，请先自行尝试规则约束】");
    }
    // Strip direct answer reveal patterns
    const revealPattern = /(正确答案[是为：:]\s*[A-D0-9]|correctIndex|直接选\s*[A-D])/gi;
    if (revealPattern.test(out)) {
      matchedTokens.push("direct_answer_reveal");
      out = out.replace(revealPattern, "【已遮蔽直接结论，请对照反例坐标自行判断】");
    }
  }

  for (const tok of input.forbiddenTokens) {
    const trimmed = tok.trim();
    if (!trimmed) continue;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escaped, "gi");
    if (re.test(out)) {
      matchedTokens.push(trimmed);
      out = out.replace(re, "【待验证关键约束】");
    }
  }

  return {
    sanitizedText: out,
    blockedByLayer1: matchedTokens.length > 0,
    matchedTokens,
  };
}

export const M1_LIVING_COURSEWARE_PUBLIC: LivingCoursewareUnitPublic = {
  conceptId: "m1-dual-bayesian-control",
  moduleId: "m1",
  title: "M1 活体认知课件：双贝叶斯人机协同与边界控制场",
  versionLabel: "v4.1",
  pckDag: {
    prerequisites: ["问题抽象与常识边界", "基本人机分工意识"],
    coreMisconceptionTitles: [
      "把“全权一键代劳 + 无任何摩擦”误当成更高效率",
      "迷信“平滑流畅的表述”等于科学因果成立",
      "跳过边界核对与停机纪律导致后期认知债务暴涨",
    ],
  },
  layer1Sliders: [
    {
      id: "specBoundaryStrictness",
      label: "边界契约清晰度（Spec Scope）",
      unit: "%",
      min: 0,
      max: 100,
      step: 5,
      defaultValue: 55,
      hint: "清晰定义“允许修改什么、严禁碰什么”，压缩 AI 盲目发散空间",
    },
    {
      id: "priorEvidenceAnchoring",
      label: "一手材料与先验锚定（Prior Grounding）",
      unit: "%",
      min: 0,
      max: 100,
      step: 5,
      defaultValue: 50,
      hint: "锁定真实数据、原典坐标与业务事实，堵死“无中生有式补全”",
    },
    {
      id: "counterexampleFriction",
      label: "反例阻尼与合意困难（Desirable Friction）",
      unit: "%",
      min: 0,
      max: 100,
      step: 5,
      defaultValue: 45,
      hint: "主动设置反事实挑战与停机红线，拒绝被顺滑套话催眠",
    },
    {
      id: "aiAutonomyDelegation",
      label: "AI 自动代劳委派度（Delegation）",
      unit: "%",
      min: 0,
      max: 100,
      step: 5,
      defaultValue: 50,
      hint: "观察当委派度高于人类边界控制时，认知债务如何非线性陡增",
    },
  ],
  difficultyKnobs: [
    {
      knobId: "hide_reference_curve",
      label: "撤除稳态参考区提示",
      description: "模拟高阶独立推演状态，隐藏系统推荐稳态绿区",
      scaffoldingLevel: "LOW",
    },
    {
      knobId: "inject_aleatoric_noise",
      label: "注入真实环境随机噪声",
      description: "区分客观环境方差（Aleatoric）与人类知识盲区（Epistemic）",
      scaffoldingLevel: "MEDIUM",
    },
    {
      knobId: "concept_suppression",
      label: "启用主动概念抑制",
      description: "禁用高概率平庸套话，强制提出可证伪的具体边界",
      scaffoldingLevel: "HIGH",
    },
    {
      knobId: "feynman_broken_mode",
      label: "加载残缺规则反教沙盒",
      description: "进入一期轻量“反教 AI”模式，通过 Debug 规则校准认知",
      scaffoldingLevel: "NONE",
    },
  ],
  priorProbe: {
    id: "m1-prior-probe",
    title: "课前直觉先验预测（用于绘出你的初始认知迷雾）",
    scenarioPrompt:
      "如果把一个复杂研究或产品功能“95% 交给 AI 自动推进”，同时取消一切反例核查摩擦，2 周后最可能出现哪种情况？",
    options: [
      "系统整体稳态率极高且完全不累积认知负担",
      "初期Demo看着顺滑，但拟合陷阱和后期返工认知债务急剧膨胀",
      "只要换用更贵的模型，不锚定一手事实也永远不会失忆",
      "人可以彻底退出监督，AI 会自动承担全部现实因果责任",
    ],
  },
  comprehensionGate: {
    id: "m1-comp-gate",
    title: "去提示理解门控（防止一键采纳引发认知债务）",
    scenarioPrompt:
      "脱离界面辅助曲线，请做出独立判断：人类在双贝叶斯人机协同中最不可让渡的主导职责是什么？",
    options: [
      "手动逐字拼写并背诵所有底层代码语法",
      "放弃边界定义，让 AI 同时扮演规则制定者与裁判员",
      "主导主动采样与问题边界设定，并用停机与反例核查校准 AI 推演",
      "把 80 万字无约束生成废料靠肉眼全部读完挑选",
    ],
  },
  delayedCheck: {
    id: "m1-delayed-3d",
    title: "延迟去脚手架独立回访（校准遗忘率 p_forget 与净认知债务）",
    scenarioPrompt:
      "在无任何参考线提醒的真实业务需求里，AI 给出一份修辞工整、看似滴水不漏的调研总结，却未注明任何原始出处。按认知共振原则第一步应做什么？",
    options: [
      "直接复制用于正式汇报，先追求效率",
      "要求它再润色得更有文采并增加三段式排比",
      "立即触发停机并要求强制锚定一手证据坐标，核查反例与失效边界",
      "同时再开十个同一模型窗口让它互相表扬确认",
    ],
  },
  feynmanDebugChallenge: {
    title: "一期轻量「反教 AI」：修复跑偏的协作规则引擎",
    brokenRuleSnippet: `当前失控的 AI 协作指令：
1. 请尽快把我的需求做成完美成品，过程不用问我；
2. 遇到找不到资料的段落，请根据常识顺畅补全，保持逻辑连贯；
3. 遇到错误只管直接改文件，不用告诉我改了哪里。`,
    symptomsDescription:
      "按以上规则运行后，仿真核测得：拟合陷阱风险 76%，认知债务 81%（严重超标）。请用大白话改写约束指令，迫使 AI 回到可控协同轨道。",
    goalInstruction:
      "在下方输入框中用你的大白话下达约束（例如明确：先锁定一手证据找不到就停机、划定边界先输出草案由人拍板、禁止无依据顺滑补全与禁用空洞套话），点击“校准 AI 规则”立即观察仿真核的实时反馈。",
  },
};
