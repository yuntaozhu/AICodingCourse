/**
 * Server-only seeded Living Courseware answers, pre-vetted misconception counterexamples,
 * and Layer-1 MaskingAgent forbidden answer tokens. Never import from src/components or client code.
 */

export interface VettedMisconceptionSpec {
  misconceptionId: string;
  title: string;
  triggerPattern: string;
  match: (params: {
    specBoundaryStrictness: number;
    priorEvidenceAnchoring: number;
    counterexampleFriction: number;
    aiAutonomyDelegation: number;
  }) => boolean;
  minimalCounterexample: {
    specBoundaryStrictness: number;
    priorEvidenceAnchoring: number;
    counterexampleFriction: number;
    aiAutonomyDelegation: number;
  };
  contrastiveExplanation: string;
}

export const M1_CONCEPT_ID = "m1-dual-bayesian-control";

export const M1_PROBE_ANSWER_KEYS: Record<
  "m1-prior-probe" | "m1-comp-gate" | "m1-delayed-3d",
  { correctIndex: number; rationale: string }
> = {
  "m1-prior-probe": {
    correctIndex: 1,
    rationale:
      "高度委派却缺乏边界与反例阻尼时，短期看似流畅，但拟合陷阱风险和后期返工认知债务会迅速攀升。",
  },
  "m1-comp-gate": {
    correctIndex: 2,
    rationale:
      "人类在主动采样与定义真问题边界上具有绝对优势，AI 负责边界内推理；保留停机权与反例核查是防认知债务的核心。",
  },
  "m1-delayed-3d": {
    correctIndex: 2,
    rationale:
      "找不到一手依据的顺滑段落最容易藏匿拟合幻觉。果断停机（拔管）并强制绑定事实坐标与失效边界，才能保证结果真实可靠。",
  },
};

export const M1_VETTED_MISCONCEPTIONS: VettedMisconceptionSpec[] = [
  {
    misconceptionId: "m1-misconception-vibe-autopilot",
    title: "“全权委派 + 零摩擦”幻觉",
    triggerPattern: "aiAutonomyDelegation >= 70 && counterexampleFriction <= 25",
    match: (p) => p.aiAutonomyDelegation >= 70 && p.counterexampleFriction <= 25,
    minimalCounterexample: {
      specBoundaryStrictness: 75,
      priorEvidenceAnchoring: 75,
      counterexampleFriction: 65,
      aiAutonomyDelegation: 55,
    },
    contrastiveExplanation:
      "对比组显示：当委派度超过 70% 且反例阻尼低于 25% 时，虽然眼前产出速度最快，但预期认知债务飙升且可靠性急跌；把委派收敛在清晰边界（75%）并打开适度反例阻尼（65%）后，稳态可靠性反而显著反超。",
  },
  {
    misconceptionId: "m1-misconception-smooth-fluff",
    title: "忽视一手证据锚定的拟合陷阱",
    triggerPattern: "priorEvidenceAnchoring <= 30 && specBoundaryStrictness <= 35",
    match: (p) => p.priorEvidenceAnchoring <= 30 && p.specBoundaryStrictness <= 35,
    minimalCounterexample: {
      specBoundaryStrictness: 70,
      priorEvidenceAnchoring: 85,
      counterexampleFriction: 55,
      aiAutonomyDelegation: 50,
    },
    contrastiveExplanation:
      "对比组显示：先验锚定低于 30% 时，模型被迫使用高频套话填补事实空缺，拟合陷阱飙升；注入高密度一手证据（85%）并框定边界（70%）后，Epistemic 盲区大幅收窄。",
  },
  {
    misconceptionId: "m1-misconception-no-eval",
    title: "重规格轻检验的单腿稳态误区",
    triggerPattern: "specBoundaryStrictness >= 60 && counterexampleFriction <= 20",
    match: (p) => p.specBoundaryStrictness >= 60 && p.counterexampleFriction <= 20,
    minimalCounterexample: {
      specBoundaryStrictness: 70,
      priorEvidenceAnchoring: 70,
      counterexampleFriction: 65,
      aiAutonomyDelegation: 50,
    },
    contrastiveExplanation:
      "只有起始规格却没有反例阻尼（<=20%），AI 仍会在多轮交互后通过“迎合顺从”悄悄绕开边界。补齐反例核查与停机红线（65%）才能形成真正闭环。",
  },
];

export const M1_MASKING_FORBIDDEN_TOKENS = [
  "选择第2项",
  "选B",
  "选C",
  "correctIndex",
  "answerIndex",
  "直接选第三项",
];

/**
 * Deterministic evaluator for Phase-1 Lightweight Feynman Debug (反教 AI 规则纠错)
 */
export function evaluateFeynmanRuleSubmission(learnerRuleText: string): {
  passed: boolean;
  score: number;
  coveredDimensions: Array<{ id: string; label: string; matched: boolean }>;
  calibratedParams: {
    specBoundaryStrictness: number;
    priorEvidenceAnchoring: number;
    counterexampleFriction: number;
    aiAutonomyDelegation: number;
  };
  feedback: string;
} {
  const text = learnerRuleText.trim().toLowerCase();
  const dimensions = [
    {
      id: "evidence_lock",
      label: "锁死一手依据 / 找不到即停机",
      matched: /(依据|出处|原文|资料|材料|证据|事实|页码|找不到|未覆盖|停机|停止|叫停|不编|禁止胡编|不准脑补)/.test(
        text
      ),
    },
    {
      id: "human_gate",
      label: "先边界/先草案再改，由人确认拍板",
      matched: /(边界|范围|先出|草案|计划|规划|确认|拍板|同意|询问|汇报|不要直接改|允许)/.test(
        text
      ),
    },
    {
      id: "anti_fluff",
      label: "反拟合防套话 / 列反例与验证条件",
      matched: /(套话|空话|大白话|反例|漏洞|失效|前提|核查|检验|检查|验证|批判|阻尼|禁止)/.test(
        text
      ),
    },
  ];

  const matchedCount = dimensions.filter((d) => d.matched).length;
  const score = Math.round((matchedCount / dimensions.length) * 100);
  const passed = matchedCount >= 2 && text.length >= 16;

  const calibratedParams = {
    specBoundaryStrictness: dimensions[1].matched ? 82 : 35,
    priorEvidenceAnchoring: dimensions[0].matched ? 84 : 28,
    counterexampleFriction: dimensions[2].matched ? 74 : 22,
    aiAutonomyDelegation: passed ? 50 : 80,
  };

  let feedback = "";
  if (text.length < 16) {
    feedback = "你的反教指令过于简短，AI 仍会钻空子按黑盒习惯自由补全。请至少写清 2 条具体边界约束。";
  } else if (passed) {
    feedback =
      matchedCount === 3
        ? "精准击中全部三条认知协同铁律（证据锚定、先人确认、反例阻尼）！你编写的规则已将拟合陷阱与认知债务同步压回安全稳态。"
        : "规则已生效（命中 2 项核心约束）！若补全未覆盖的边界条件，你的认知共振稳态会更加坚固。";
  } else {
    feedback =
      "目前尚未锁定核心防黑盒约束（例如“找不到依据就停机”“改前先出边界草案由人拍板”“用反例与白话检验防套话”），仿真核依然偏向高认知债务。";
  }

  return {
    passed,
    score,
    coveredDimensions: dimensions,
    calibratedParams,
    feedback,
  };
}
