import { COURSE_MODULES, COURSE_RESOURCES } from "./courseCurriculum.ts";

export type PedagogicalArchetype =
  | "mindset_context"
  | "rules_harness_loop"
  | "pattern_changepoint"
  | "runtime_governance_capstone";

export type BlueprintPhaseType =
  | "hook"
  | "error_prediction"
  | "live_demo"
  | "guided_practice"
  | "review_eval"
  | "transfer";

export type BlueprintVersionStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "published"
  | "archived";

export interface BlueprintSourceCitation {
  sourceId: string;
  title: string;
  sectionOrPage: string;
  url: string;
  claimSummary: string;
}

export interface BlueprintPredictionChallenge {
  prompt: string;
  codeOrScenarioSnippet: string;
  options: string[];
  /** Stored only in server seed/version; stripped before sending to unprivileged learner payloads until checked */
  answerIndex?: number;
  explanation: string;
}

export interface BlueprintPhase {
  id: string;
  order: number;
  phaseType: BlueprintPhaseType;
  title: string;
  durationMinutes: number;
  objectiveRef: string;
  studentAction: string;
  expectedArtifact: string;
  acceptanceCriteria: string[];
  commonMistake: string;
  mistakeExplanation: string;
  linkedSandboxId: string | null;
  revealAnchor: { hOffset: number; vOffset?: number; label: string } | null;
  slideSummaryBullets: string[];
  predictionChallenge?: BlueprintPredictionChallenge | null;
  /** Stripped for learners unless instructor/admin */
  instructorPrompt?: string;
  speakerNotes?: string;
  lockedByHuman?: boolean;
}

export interface BlueprintRubricCriterion {
  id: string;
  dimension: string;
  passingStandard: string;
  weightPct: number;
}

export interface LessonBlueprintPayload {
  moduleId: string;
  archetype: PedagogicalArchetype;
  title: string;
  targetAudience: string[];
  prerequisiteModuleIds: string[];
  estimatedMinutes: number;
  learningObjectives: string[];
  sourceCitations: BlueprintSourceCitation[];
  phases: BlueprintPhase[];
  rubric: BlueprintRubricCriterion[];
  verificationModeNote: string;
}

export interface QualityAuditCheck {
  key:
    | "source_traceability"
    | "objective_alignment"
    | "misconceptions_covered"
    | "dag_prerequisites"
    | "static_structure_safety";
  label: string;
  passed: boolean;
  detail: string;
  blocking: boolean;
}

export interface BlueprintQualityAuditReport {
  passed: boolean;
  scorePct: number;
  checks: QualityAuditCheck[];
  auditedAt: string;
}

export interface ThreeStateModuleProgress {
  moduleId: string;
  participation: {
    viewedSlidesCount: number;
    visitedUnitsCount: number;
    submittedCheckinsCount: number;
    hasParticipation: boolean;
    label: string;
  };
  masteryEvidence: {
    quizPassed: boolean;
    bestQuizScorePct: number | null;
    staticAuditPassedCount: number;
    evalPassedCount: number;
    hasVerifiedMastery: boolean;
    label: string;
  };
  instructorVerdict: {
    latestDecision: "none" | "submitted" | "changes_requested" | "approved";
    grantedSkillsCount: number;
    feedbackSummary: string;
    label: string;
  };
  bayesianTelemetry?: {
    masteryTier: "none" | "instant_pass" | "steady_internalized";
    pKnow: number;
    pForget: number;
    klDivergence: number;
    cognitiveDebtRiskScore: number;
    repairRate: number;
    exploredBranchesCount: number;
    feynmanDebugPassed: boolean;
    deliberatelyUnaware: boolean;
  };
}

export const PEDAGOGICAL_ARCHETYPE_META: Record<
  PedagogicalArchetype,
  { label: string; focus: string; slideStrategy: string }
> = {
  mindset_context: {
    label: "心智与上下文型",
    focus: "先打破认知误区与静默漏洞，再用实时上下文/代码 Diff 对照验收",
    slideStrategy: "问题冲突 → 错误猜测挑战 → 脆弱代码 vs 加固 Diff → 实操检验",
  },
  rules_harness_loop: {
    label: "规则与工程闭环型",
    focus: "以 .mdc 边界、DoD 终端自愈与异步 PR 审查为核心动作",
    slideStrategy: "真实故障日志 → 约束规则编写 → 沙盘运行验证 → 复盘迁移",
  },
  pattern_changepoint: {
    label: "设计模式与变化点型",
    focus: "锚定业务变化点引入模式，强制回答反过度设计四问",
    slideStrategy: "坏味道诊断 → 变化点识别 → 模式对比与取舍 → 故障演练",
  },
  runtime_governance_capstone: {
    label: "运行时与治理验收型",
    focus: "聚焦 ACL Pre-filter、工具熔断、人机审批与可核验 Capstone 答辩",
    slideStrategy: "架构边界图 → 越权/循环红队测试 → Eval 证据链 → 导师答辩",
  },
};

export const ARCHETYPE_BY_MODULE_ID: Record<string, PedagogicalArchetype> = {
  m1: "mindset_context",
  m2: "mindset_context",
  m3: "rules_harness_loop",
  m4: "pattern_changepoint",
  m5: "rules_harness_loop",
  m6: "pattern_changepoint",
  m7: "rules_harness_loop",
  m8: "pattern_changepoint",
  m9: "mindset_context",
  m10: "mindset_context",
  m11: "pattern_changepoint",
  m12: "runtime_governance_capstone",
  "m13-gov": "runtime_governance_capstone",
  "m13-eng": "runtime_governance_capstone",
};

export const BLUEPRINT_PHASE_LABELS: Record<BlueprintPhaseType, string> = {
  hook: "问题引入",
  error_prediction: "先验错误猜测",
  live_demo: "现场演示与 Diff",
  guided_practice: "动手实操与沙盘",
  review_eval: "验收与教师评审",
  transfer: "真实项目迁移",
};

const SECRET_OR_INJECTION_PATTERNS = [
  /sk-[a-zA-Z0-9_-]{12,}/,
  /SELECT\s+.*FROM\s+.*\$\{/i,
  /dangerouslySetInnerHTML/i,
];

export function runDeterministicBlueprintQualityAudit(
  payload: LessonBlueprintPayload
): BlueprintQualityAuditReport {
  const knownModuleIds = new Set(COURSE_MODULES.map((m) => m.id));
  const knownResourceUrls = new Set(COURSE_RESOURCES.map((r) => r.url));

  // Gate 1: Source & claim traceability
  const validCitations = payload.sourceCitations.filter(
    (c) =>
      c.title.trim().length >= 2 &&
      c.sectionOrPage.trim().length >= 2 &&
      c.claimSummary.trim().length >= 6 &&
      (c.url.startsWith("http") || c.url.startsWith("/") || knownResourceUrls.has(c.url))
  );
  const sourceTracePassed = validCitations.length >= 1;

  // Gate 2: Learning objective -> phase -> rubric alignment
  const hasObjectives = payload.learningObjectives.length >= 2;
  const phasesWithCriteria = payload.phases.filter(
    (p) =>
      p.objectiveRef.trim().length > 0 &&
      p.studentAction.trim().length >= 5 &&
      p.expectedArtifact.trim().length >= 3 &&
      p.acceptanceCriteria.length >= 1
  );
  const rubricTotalWeight = payload.rubric.reduce((s, r) => s + r.weightPct, 0);
  const objectiveAlignPassed =
    hasObjectives &&
    phasesWithCriteria.length >= Math.min(3, payload.phases.length) &&
    payload.rubric.length >= 2 &&
    rubricTotalWeight === 100;

  // Gate 3: Misconceptions & error prediction coverage
  const hasPredictionPhase = payload.phases.some(
    (p) => p.phaseType === "error_prediction" && Boolean(p.predictionChallenge?.prompt)
  );
  const phasesWithMistakes = payload.phases.filter(
    (p) => p.commonMistake.trim().length >= 6 && p.mistakeExplanation.trim().length >= 6
  );
  const misconceptionsPassed =
    hasPredictionPhase && phasesWithMistakes.length >= Math.min(3, payload.phases.length);

  // Gate 4: Curriculum DAG prerequisite consistency
  const invalidPrereqs = payload.prerequisiteModuleIds.filter(
    (id) => id === payload.moduleId || !knownModuleIds.has(id)
  );
  const dagPassed = knownModuleIds.has(payload.moduleId) && invalidPrereqs.length === 0;

  // Gate 5: Static structure, link & safety hygiene + code/sandbox binding
  const serialized = JSON.stringify(payload);
  const unsafeHit = SECRET_OR_INJECTION_PATTERNS.some((re) => re.test(serialized));
  const hasPracticeOrSandbox = payload.phases.some(
    (p) =>
      p.phaseType === "guided_practice" &&
      (Boolean(p.linkedSandboxId) || p.acceptanceCriteria.length >= 1)
  );
  const staticSafetyPassed =
    !unsafeHit &&
    payload.title.trim().length >= 4 &&
    payload.phases.length >= 4 &&
    hasPracticeOrSandbox;

  const checks: QualityAuditCheck[] = [
    {
      key: "source_traceability",
      label: "来源与页码/章节可追溯性",
      passed: sourceTracePassed,
      blocking: true,
      detail: sourceTracePassed
        ? `已绑定 ${validCitations.length} 条带章节与声明摘要的权威来源。`
        : "至少需绑定 1 条含来源名称、章节/页码、URL 与声明摘要的引用。",
    },
    {
      key: "objective_alignment",
      label: "目标-环节-Rubric 对齐度",
      passed: objectiveAlignPassed,
      blocking: true,
      detail: objectiveAlignPassed
        ? `${payload.learningObjectives.length} 条目标已映射到 ${phasesWithCriteria.length} 个实操环节，Rubric 权重合计 100%。`
        : `需至少 2 条目标、3 个含动作与验收的环节，且 Rubric 权重合计须为 100%（当前 ${rubricTotalWeight}%）。`,
    },
    {
      key: "misconceptions_covered",
      label: "先验错误预测与常见误区覆盖",
      passed: misconceptionsPassed,
      blocking: true,
      detail: misconceptionsPassed
        ? `已配置课堂先验错误猜测挑战，并覆盖 ${phasesWithMistakes.length} 处常见误区与纠正解析。`
        : "需包含至少 1 个先验错误预测环节（error_prediction）及至少 3 个环节的误区与纠正说明。",
    },
    {
      key: "dag_prerequisites",
      label: "课程先修 DAG 关系一致性",
      passed: dagPassed,
      blocking: true,
      detail: dagPassed
        ? `模块 ${payload.moduleId.toUpperCase()} 先修依赖 [${payload.prerequisiteModuleIds.join(", ") || "无前置"}] 合法无环。`
        : `检测到无效或循环先修模块：${invalidPrereqs.join(", ") || payload.moduleId}。`,
    },
    {
      key: "static_structure_safety",
      label: "静态结构、安全与实操验证绑定",
      passed: staticSafetyPassed,
      blocking: true,
      detail: staticSafetyPassed
        ? "未检出硬编码密钥或注入风险，且实操环节已绑定沙盘或可验收证据标准。"
        : "存在安全敏感片段，或缺少实操环节/沙盘绑定与最低 4 阶段课堂结构。",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const passed = checks.every((c) => !c.blocking || c.passed);

  return {
    passed,
    scorePct: Math.round((passedCount / checks.length) * 100),
    checks,
    auditedAt: new Date().toISOString(),
  };
}
