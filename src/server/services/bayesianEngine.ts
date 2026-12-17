import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "../../db/index.ts";
import {
  bayesianTelemetryLogs,
  cohortEnrollments,
  learnerBayesianStates,
  pedagogicalConceptNodes,
  sandboxMutationPatches,
  users,
} from "../../db/schema.ts";
import {
  M1_LIVING_COURSEWARE_PUBLIC,
  applyDualLayerMasking,
  computeDualTomKlDivergence,
  evaluateIaifGuardrails,
  runM1KernelTddInvariants,
  simulateM1LivingKernel,
  updateBktPosterior,
  type EpistemicProfile,
  type SandboxParams,
} from "../../data/livingCourseware.ts";
import {
  M1_CONCEPT_ID,
  M1_MASKING_FORBIDDEN_TOKENS,
  M1_PROBE_ANSWER_KEYS,
  M1_VETTED_MISCONCEPTIONS,
  evaluateFeynmanRuleSubmission,
} from "../data/livingCoursewareSeeds.ts";
import { COGNITIVE_DEBT_HIGH_RISK_THRESHOLD } from "../../lib/cognitiveDebt.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

export { COGNITIVE_DEBT_HIGH_RISK_THRESHOLD };

let conceptSeedPromise: Promise<void> | null = null;

export async function ensureLivingCoursewareSeeded(): Promise<void> {
  if (conceptSeedPromise) return conceptSeedPromise;
  conceptSeedPromise = (async () => {
    const existing = await db
      .select({ conceptId: pedagogicalConceptNodes.conceptId })
      .from(pedagogicalConceptNodes)
      .where(eq(pedagogicalConceptNodes.conceptId, M1_CONCEPT_ID))
      .limit(1);

    if (existing.length > 0) return;

    const invariants = runM1KernelTddInvariants().map((chk) => ({
      testName: chk.testName,
      inputParams: { specBoundaryStrictness: 80, priorEvidenceAnchoring: 82, counterexampleFriction: 70, aiAutonomyDelegation: 55 },
      expectedConstraint: chk.detail,
    }));

    await db
      .insert(pedagogicalConceptNodes)
      .values({
        conceptId: M1_CONCEPT_ID,
        moduleId: "m1",
        title: M1_LIVING_COURSEWARE_PUBLIC.title,
        versionLabel: M1_LIVING_COURSEWARE_PUBLIC.versionLabel,
        prerequisitesJson: M1_LIVING_COURSEWARE_PUBLIC.pckDag.prerequisites,
        invariantsJson: invariants,
        misconceptionsJson: M1_VETTED_MISCONCEPTIONS.map((m) => ({
          misconceptionId: m.misconceptionId,
          title: m.title,
          triggerPattern: m.triggerPattern,
          minimalCounterexample: m.minimalCounterexample,
          contrastiveExplanation: m.contrastiveExplanation,
        })),
        difficultyKnobsJson: M1_LIVING_COURSEWARE_PUBLIC.difficultyKnobs.map((k) => ({
          knobId: k.knobId,
          label: k.label,
          scaffoldingLevel: k.scaffoldingLevel,
        })),
        maskingForbiddenTokensJson: M1_MASKING_FORBIDDEN_TOKENS,
        manifestJson: M1_LIVING_COURSEWARE_PUBLIC as unknown as Record<string, unknown>,
      })
      .onConflictDoNothing();
  })().finally(() => {
    conceptSeedPromise = null;
  });

  return conceptSeedPromise;
}

export async function getOrCreateLearnerBayesianState(userId: number, conceptId = M1_CONCEPT_ID, moduleId = "m1") {
  await ensureLivingCoursewareSeeded();
  const rows = await db
    .select()
    .from(learnerBayesianStates)
    .where(and(eq(learnerBayesianStates.userId, userId), eq(learnerBayesianStates.conceptId, conceptId)))
    .limit(1);

  if (rows.length > 0) {
    return rows[0];
  }

  const [created] = await db
    .insert(learnerBayesianStates)
    .values({
      userId,
      conceptId,
      moduleId,
      pKnow: 0.25,
      pLearn: 0.22,
      pGuess: 0.18,
      pSlip: 0.1,
      pForget: 0.05,
      klDivergenceEgoAlter: 0.65,
      cognitiveDebtRiskScore: 0.12,
      masteryTier: "none",
    })
    .returning();

  return created;
}

function buildBeliefDistributions(input: {
  pKnow: number;
  confidenceRating: number;
  correct: boolean;
  hitMisconception: boolean;
}): {
  pEgo: [number, number, number, number];
  pAlter: [number, number, number, number];
} {
  // Ego model reflects objective ground-truth trajectory posterior
  const masteryMass = Math.max(0.08, Math.min(0.88, input.pKnow));
  const pEgo: [number, number, number, number] = input.hitMisconception
    ? [0.45, 0.35, 0.15, 0.05]
    : [
        (1 - masteryMass) * 0.25,
        (1 - masteryMass) * 0.35,
        (1 - masteryMass) * 0.4,
        masteryMass,
      ];

  // Alter model combines learner's ordered probit confidence & observed outcome
  const confWeight = (Math.max(1, Math.min(5, input.confidenceRating)) - 1) / 4; // 0..1
  let pAlter: [number, number, number, number];
  if (input.correct) {
    // High confidence + correct pushes Alter toward resonant mastery; low confidence retains partial spread
    const confidentMass = 0.35 + 0.52 * confWeight;
    pAlter = [
      (1 - confidentMass) * 0.2,
      (1 - confidentMass) * 0.3,
      (1 - confidentMass) * 0.5,
      confidentMass,
    ];
  } else {
    // Wrong with high confidence creates sharp overconfident miscalibration -> high KL divergence
    const misfitMass = 0.35 + 0.5 * confWeight;
    pAlter = [misfitMass * 0.6, misfitMass * 0.4, (1 - misfitMass) * 0.6, (1 - misfitMass) * 0.4];
  }

  return { pEgo, pAlter };
}

export async function getLearnerLivingStateBundle(userId: number, conceptId = M1_CONCEPT_ID) {
  const state = await getOrCreateLearnerBayesianState(userId, conceptId);
  const recentPatches = await db
    .select()
    .from(sandboxMutationPatches)
    .where(and(eq(sandboxMutationPatches.userId, userId), eq(sandboxMutationPatches.conceptId, conceptId)))
    .orderBy(desc(sandboxMutationPatches.id))
    .limit(5);

  const now = new Date();
  const delayedDue =
    state.masteryTier === "instant_pass" &&
    state.delayedDueAt3d !== null &&
    now.getTime() >= new Date(state.delayedDueAt3d).getTime();

  return {
    state,
    recentPatches,
    delayedCheckDueNow: delayedDue,
    tddInvariants: runM1KernelTddInvariants(),
  };
}

export async function updateLearnerEpistemicProfile(input: {
  userId: number;
  conceptId?: string;
  epistemicProfile: Partial<EpistemicProfile>;
}) {
  const conceptId = input.conceptId || M1_CONCEPT_ID;
  const current = await getOrCreateLearnerBayesianState(input.userId, conceptId);
  const nextProfile: EpistemicProfile = {
    ...current.epistemicProfileJson,
    ...input.epistemicProfile,
    rPrecisionRecall: Math.max(
      0,
      Math.min(1, input.epistemicProfile.rPrecisionRecall ?? current.epistemicProfileJson.rPrecisionRecall)
    ),
    scaffoldingBudget: Math.max(
      0,
      Math.min(1, input.epistemicProfile.scaffoldingBudget ?? current.epistemicProfileJson.scaffoldingBudget)
    ),
  };

  const [updated] = await db
    .update(learnerBayesianStates)
    .set({
      epistemicProfileJson: nextProfile,
      updatedAt: new Date(),
    })
    .where(eq(learnerBayesianStates.id, current.id))
    .returning();

  return updated;
}

export async function submitPriorProbeAssessment(input: {
  userId: number;
  conceptId?: string;
  selectedOptionIndex: number;
  confidenceRating: number; // 1..5 ordered probit
  hesitationMs?: number;
}) {
  const conceptId = input.conceptId || M1_CONCEPT_ID;
  const current = await getOrCreateLearnerBayesianState(input.userId, conceptId);
  const key = M1_PROBE_ANSWER_KEYS["m1-prior-probe"];
  const isCorrect = input.selectedOptionIndex === key.correctIndex;
  const conf = Math.max(1, Math.min(5, Math.round(input.confidenceRating)));

  const nextPKnow = updateBktPosterior({
    pKnow: current.pKnow,
    pLearn: current.pLearn,
    pGuess: current.pGuess,
    pSlip: current.pSlip,
    correct: isCorrect,
  });

  const { pEgo, pAlter } = buildBeliefDistributions({
    pKnow: nextPKnow,
    confidenceRating: conf,
    correct: isCorrect,
    hitMisconception: !isCorrect,
  });
  const klAfter = computeDualTomKlDivergence(pEgo, pAlter);
  const betaMemory = !isCorrect && conf >= 4 ? -0.35 : isCorrect ? 0.05 : 0.12;
  const cognitiveDebt = isCorrect ? Math.max(0, current.cognitiveDebtRiskScore - 0.05) : Math.min(1, current.cognitiveDebtRiskScore + 0.18);

  const masked = applyDualLayerMasking({
    rawText: isCorrect
      ? `直觉预测命中要点！${key.rationale}`
      : `你的初始先验与真实系统演化存在偏差（已列入个人认知迷雾图，请在下方画布自由探索验证）。`,
    forbiddenTokens: M1_MASKING_FORBIDDEN_TOKENS,
    forbidSolutionDisclosure: !isCorrect,
  });

  const prevConfLogs = [...(current.ordinalConfidenceLogJson || []), conf].slice(-20);

  const [updated] = await db
    .update(learnerBayesianStates)
    .set({
      pKnow: nextPKnow,
      betaMemory,
      klDivergenceEgoAlter: klAfter,
      cognitiveDebtRiskScore: cognitiveDebt,
      ordinalConfidenceLogJson: prevConfLogs,
      totalActionCount: current.totalActionCount + 1,
      interactionCountSinceColdStart: current.interactionCountSinceColdStart + 1,
      avgHesitationMs: input.hesitationMs ?? current.avgHesitationMs,
      updatedAt: new Date(),
    })
    .where(eq(learnerBayesianStates.id, current.id))
    .returning();

  await db.insert(bayesianTelemetryLogs).values({
    userId: input.userId,
    conceptId,
    moduleId: "m1",
    eventKind: "prior_probe",
    confidenceRating: conf,
    hesitationMs: input.hesitationMs ?? null,
    paramsSnapshotJson: { selectedOptionIndex: input.selectedOptionIndex },
    outcomeCorrect: isCorrect,
    klBefore: current.klDivergenceEgoAlter,
    klAfter,
  });

  return {
    state: updated,
    isCorrect,
    maskedFeedback: masked.sanitizedText,
    klAfter,
  };
}

export async function recordSamplingStepAndEvaluateIaif(input: {
  userId: number;
  conceptId?: string;
  params: SandboxParams;
  branchLabel?: string;
  isRepairAction?: boolean;
  hesitationMs?: number;
}) {
  const conceptId = input.conceptId || M1_CONCEPT_ID;
  const current = await getOrCreateLearnerBayesianState(input.userId, conceptId);
  const sim = simulateM1LivingKernel(input.params);
  const hitMisc = M1_VETTED_MISCONCEPTIONS.find((m) => m.match(input.params)) ?? null;

  const nextTotalActions = current.totalActionCount + 1;
  const nextRepairs = current.repairActionCount + (input.isRepairAction ? 1 : 0);
  const repairRate = nextTotalActions > 0 ? nextRepairs / nextTotalActions : 0;
  const nextColdCount = current.interactionCountSinceColdStart + 1;
  const actionsSinceLast = nextTotalActions - current.lastInterventionActionCount;
  const elapsedSeconds =
    (Date.now() - new Date(current.firstInteractionAt).getTime()) / 1000;

  const branchSet = new Set(current.exploredBranchesJson || []);
  if (input.branchLabel?.trim()) branchSet.add(input.branchLabel.trim().slice(0, 60));

  // Compute updated KL & cognitive debt
  const { pEgo, pAlter } = buildBeliefDistributions({
    pKnow: current.pKnow,
    confidenceRating:
      current.ordinalConfidenceLogJson?.[current.ordinalConfidenceLogJson.length - 1] ?? 3,
    correct: sim.stabilityVerdict === "healthy_resonance",
    hitMisconception: Boolean(hitMisc),
  });
  const klAfter = computeDualTomKlDivergence(pEgo, pAlter);
  const debtRisk = Math.round(
    Math.min(1, Math.max(0, sim.projectedCognitiveDebt / 100)) * 1000
  ) / 1000;

  const iaifDecision = evaluateIaifGuardrails({
    deliberatelyUnaware: current.epistemicProfileJson.deliberatelyUnaware,
    interactionCountSinceColdStart: nextColdCount,
    elapsedSecondsSinceFirstInteraction: elapsedSeconds,
    lastInterventionAt: current.lastInterventionAt ? new Date(current.lastInterventionAt) : null,
    actionsSinceLastIntervention: actionsSinceLast,
    klDivergence: klAfter,
    repairRate,
    hitMisconceptionId: hitMisc?.misconceptionId ?? null,
  });

  let emittedPatch: {
    triggerReason: string;
    misconceptionTitle: string;
    contrastiveExplanation: string;
    minimalCounterexample: SandboxParams;
    crvAdaptedHint: string;
    maskingBlockedTokens: string[];
  } | null = null;

  const updateFields: Record<string, unknown> = {
    totalActionCount: nextTotalActions,
    repairActionCount: nextRepairs,
    interactionCountSinceColdStart: nextColdCount,
    klDivergenceEgoAlter: klAfter,
    cognitiveDebtRiskScore: debtRisk,
    kappaSampling: Math.min(2.5, Math.round((0.8 + branchSet.size * 0.25) * 100) / 100),
    exploredBranchesJson: Array.from(branchSet).slice(-20),
    avgHesitationMs: input.hesitationMs ?? current.avgHesitationMs,
    updatedAt: new Date(),
  };

  if (iaifDecision.decision === "TRIGGER_PROBE") {
    const chosenMisc = hitMisc ?? M1_VETTED_MISCONCEPTIONS[0];
    let crvHint = chosenMisc.contrastiveExplanation;

    // Optional CRV refinement via fast gemini-4-hydrogen (graceful deterministic fallback if unavailable)
    try {
      const aiRes = await checkAndRunGuardedAiCall({
        userId: input.userId,
        endpoint: "/api/classroom/hint",
        prompt: `学习者当前参数：边界清晰度=${input.params.specBoundaryStrictness}%，先验锚定=${input.params.priorEvidenceAnchoring}%，反例阻尼=${input.params.counterexampleFriction}%，AI委派=${input.params.aiAutonomyDelegation}%。命中预审迷思：${chosenMisc.title}。参考对比说明：${chosenMisc.contrastiveExplanation}。认知偏好=${current.epistemicProfileJson.rPrecisionRecall >= 0.5 ? "严谨排错" : "启发探索"}。请用 90 字以内的大白话写出一个“不泄露测验选项答案”的对比式思考引导。`,
        systemInstruction:
          "你是双贝叶斯教学系统中的静默微探针助手。禁止给出任何选择题序号或完整答案，只对比两组参数引发的机制差异。",
        onEmptyFallbackError: "fallback",
      });
      if (aiRes.ok && aiRes.text) {
        crvHint = aiRes.text.trim();
      }
    } catch {
      // Deterministic vetted explanation remains primary truth
    }

    const masked = applyDualLayerMasking({
      rawText: crvHint,
      forbiddenTokens: M1_MASKING_FORBIDDEN_TOKENS,
      forbidSolutionDisclosure: true,
    });

    emittedPatch = {
      triggerReason: hitMisc ? "MISCONCEPTION_HIT" : "KL_SPIKE",
      misconceptionTitle: chosenMisc.title,
      contrastiveExplanation: chosenMisc.contrastiveExplanation,
      minimalCounterexample: chosenMisc.minimalCounterexample,
      crvAdaptedHint: masked.sanitizedText,
      maskingBlockedTokens: masked.matchedTokens,
    };

    updateFields.lastInterventionAt = new Date();
    updateFields.lastInterventionActionCount = nextTotalActions;

    await db.insert(sandboxMutationPatches).values({
      userId: input.userId,
      conceptId,
      triggerReason: emittedPatch.triggerReason,
      trajectoryPhase: "CONTRASTIVE_PROBE",
      targetLayer: "LAYER_1_SLIDERS",
      patchPayloadJson: emittedPatch as unknown as Record<string, unknown>,
      maskingAuditPassed: true,
    });
  }

  const [updated] = await db
    .update(learnerBayesianStates)
    .set(updateFields)
    .where(eq(learnerBayesianStates.id, current.id))
    .returning();

  await db.insert(bayesianTelemetryLogs).values({
    userId: input.userId,
    conceptId,
    moduleId: "m1",
    eventKind: input.isRepairAction ? "repair" : "sampling_step",
    hesitationMs: input.hesitationMs ?? null,
    paramsSnapshotJson: input.params as unknown as Record<string, unknown>,
    outcomeCorrect: sim.stabilityVerdict === "healthy_resonance",
    klBefore: current.klDivergenceEgoAlter,
    klAfter,
  });

  return {
    state: updated,
    simulation: sim,
    iaifDecision,
    emittedPatch,
    repairRate: Math.round(repairRate * 1000) / 1000,
  };
}

export async function submitComprehensionGateAssessment(input: {
  userId: number;
  conceptId?: string;
  selectedOptionIndex: number;
  confidenceRating: number;
  hesitationMs?: number;
}) {
  const conceptId = input.conceptId || M1_CONCEPT_ID;
  const current = await getOrCreateLearnerBayesianState(input.userId, conceptId);
  const key = M1_PROBE_ANSWER_KEYS["m1-comp-gate"];
  const isCorrect = input.selectedOptionIndex === key.correctIndex;
  const conf = Math.max(1, Math.min(5, Math.round(input.confidenceRating)));

  const nextPKnow = updateBktPosterior({
    pKnow: current.pKnow,
    pLearn: current.pLearn,
    pGuess: current.pGuess,
    pSlip: current.pSlip,
    correct: isCorrect,
  });

  const { pEgo, pAlter } = buildBeliefDistributions({
    pKnow: nextPKnow,
    confidenceRating: conf,
    correct: isCorrect,
    hitMisconception: !isCorrect,
  });
  const klAfter = computeDualTomKlDivergence(pEgo, pAlter);

  const gatePassed = isCorrect || current.comprehensionGatePassed;
  const now = new Date();
  const due3d = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const due7d = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const nextMasteryTier =
    current.masteryTier === "steady_internalized"
      ? "steady_internalized"
      : gatePassed && nextPKnow >= 0.5
      ? "instant_pass"
      : current.masteryTier;

  const [updated] = await db
    .update(learnerBayesianStates)
    .set({
      pKnow: nextPKnow,
      klDivergenceEgoAlter: klAfter,
      comprehensionGatePassed: gatePassed,
      masteryTier: nextMasteryTier,
      cognitiveDebtRiskScore: isCorrect ? Math.max(0, current.cognitiveDebtRiskScore - 0.15) : current.cognitiveDebtRiskScore,
      delayedDueAt3d:
        nextMasteryTier === "instant_pass" && !current.delayedDueAt3d ? due3d : current.delayedDueAt3d,
      delayedDueAt7d:
        nextMasteryTier === "instant_pass" && !current.delayedDueAt7d ? due7d : current.delayedDueAt7d,
      ordinalConfidenceLogJson: [...(current.ordinalConfidenceLogJson || []), conf].slice(-20),
      updatedAt: now,
    })
    .where(eq(learnerBayesianStates.id, current.id))
    .returning();

  await db.insert(bayesianTelemetryLogs).values({
    userId: input.userId,
    conceptId,
    moduleId: "m1",
    eventKind: "comprehension_gate",
    confidenceRating: conf,
    hesitationMs: input.hesitationMs ?? null,
    paramsSnapshotJson: { selectedOptionIndex: input.selectedOptionIndex },
    outcomeCorrect: isCorrect,
    klBefore: current.klDivergenceEgoAlter,
    klAfter,
  });

  return {
    state: updated,
    isCorrect,
    explanation: isCorrect
      ? key.rationale
      : "答案尚有偏差——说明当前结论依赖界面引导而尚未内化。请回到上一层再试探两组边界反例后复测。",
  };
}

export async function submitFeynmanDebugCalibration(input: {
  userId: number;
  conceptId?: string;
  learnerRuleText: string;
}) {
  const conceptId = input.conceptId || M1_CONCEPT_ID;
  const current = await getOrCreateLearnerBayesianState(input.userId, conceptId);
  const evalRes = evaluateFeynmanRuleSubmission(input.learnerRuleText);
  const sim = simulateM1LivingKernel(evalRes.calibratedParams);

  const nextPKnow = updateBktPosterior({
    pKnow: current.pKnow,
    pLearn: current.pLearn,
    pGuess: 0.05,
    pSlip: current.pSlip,
    correct: evalRes.passed,
  });

  const feynmanPassed = evalRes.passed || current.feynmanDebugPassed;
  const now = new Date();
  const due3d = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const due7d = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextMasteryTier =
    current.masteryTier === "steady_internalized"
      ? "steady_internalized"
      : feynmanPassed
      ? "instant_pass"
      : current.masteryTier;

  const maskedFeedback = applyDualLayerMasking({
    rawText: evalRes.feedback,
    forbiddenTokens: M1_MASKING_FORBIDDEN_TOKENS,
    forbidSolutionDisclosure: false,
  });

  const [updated] = await db
    .update(learnerBayesianStates)
    .set({
      pKnow: nextPKnow,
      feynmanDebugPassed: feynmanPassed,
      masteryTier: nextMasteryTier,
      klDivergenceEgoAlter: evalRes.passed ? Math.max(0.08, current.klDivergenceEgoAlter * 0.55) : current.klDivergenceEgoAlter,
      cognitiveDebtRiskScore: evalRes.passed ? 0.05 : current.cognitiveDebtRiskScore,
      delayedDueAt3d:
        nextMasteryTier === "instant_pass" && !current.delayedDueAt3d ? due3d : current.delayedDueAt3d,
      delayedDueAt7d:
        nextMasteryTier === "instant_pass" && !current.delayedDueAt7d ? due7d : current.delayedDueAt7d,
      updatedAt: now,
    })
    .where(eq(learnerBayesianStates.id, current.id))
    .returning();

  await db.insert(bayesianTelemetryLogs).values({
    userId: input.userId,
    conceptId,
    moduleId: "m1",
    eventKind: "feynman_debug",
    paramsSnapshotJson: {
      learnerRuleText: input.learnerRuleText.slice(0, 600),
      score: evalRes.score,
    },
    outcomeCorrect: evalRes.passed,
    klBefore: current.klDivergenceEgoAlter,
    klAfter: updated.klDivergenceEgoAlter,
  });

  return {
    state: updated,
    evaluation: {
      ...evalRes,
      feedback: maskedFeedback.sanitizedText,
    },
    calibratedSimulation: sim,
  };
}

export async function submitDelayedRetrievalAssessment(input: {
  userId: number;
  conceptId?: string;
  selectedOptionIndex: number;
  confidenceRating: number;
}) {
  const conceptId = input.conceptId || M1_CONCEPT_ID;
  const current = await getOrCreateLearnerBayesianState(input.userId, conceptId);
  const key = M1_PROBE_ANSWER_KEYS["m1-delayed-3d"];
  const isCorrect = input.selectedOptionIndex === key.correctIndex;
  const conf = Math.max(1, Math.min(5, Math.round(input.confidenceRating)));

  // Calibrate p_forget empirically on delayed de-scaffolded test
  const nextPForget = isCorrect
    ? Math.max(0.02, Math.round(current.pForget * 0.65 * 1000) / 1000)
    : Math.min(0.45, Math.round((current.pForget + 0.14) * 1000) / 1000);

  const nextPKnow = updateBktPosterior({
    pKnow: Math.max(0.15, current.pKnow - nextPForget * 0.35),
    pLearn: current.pLearn,
    pGuess: 0.1,
    pSlip: current.pSlip,
    correct: isCorrect,
  });

  const nextDebt = isCorrect ? 0 : Math.min(1, current.cognitiveDebtRiskScore + 0.25);
  const nextTier = isCorrect && nextDebt <= 0 ? "steady_internalized" : "instant_pass";
  const now = new Date();

  const [updated] = await db
    .update(learnerBayesianStates)
    .set({
      pKnow: nextPKnow,
      pForget: nextPForget,
      cognitiveDebtRiskScore: nextDebt,
      masteryTier: nextTier,
      klDivergenceEgoAlter: isCorrect ? 0.06 : 0.58,
      delayedPassedAt: isCorrect ? now : current.delayedPassedAt,
      ordinalConfidenceLogJson: [...(current.ordinalConfidenceLogJson || []), conf].slice(-20),
      updatedAt: now,
    })
    .where(eq(learnerBayesianStates.id, current.id))
    .returning();

  await db.insert(bayesianTelemetryLogs).values({
    userId: input.userId,
    conceptId,
    moduleId: "m1",
    eventKind: "delayed_retrieval",
    confidenceRating: conf,
    paramsSnapshotJson: { selectedOptionIndex: input.selectedOptionIndex },
    outcomeCorrect: isCorrect,
    klBefore: current.klDivergenceEgoAlter,
    klAfter: updated.klDivergenceEgoAlter,
  });

  return {
    state: updated,
    isCorrect,
    explanation: isCorrect
      ? `延迟回访通过！已将遗忘率 p_forget 校准为 ${nextPForget}，净认知债务清零，掌握态正式晋级为「稳态内化」。`
      : "去脚手架独立回访暴露了遗忘或盲区（p_forget 上调），建议回到 M1 活体沙盒复核对比反例。",
  };
}

export async function getInstructorCognitiveFogOverview(options?: {
  cohortIds?: number[];
  highRiskThreshold?: number;
}) {
  await ensureLivingCoursewareSeeded();
  const highRiskThreshold = options?.highRiskThreshold ?? COGNITIVE_DEBT_HIGH_RISK_THRESHOLD;
  const [stateRowsAll, patchRows, userRows, conceptRows] = await Promise.all([
    db.select().from(learnerBayesianStates),
    db.select().from(sandboxMutationPatches).orderBy(desc(sandboxMutationPatches.id)).limit(80),
    db.select({ id: users.id, displayName: users.displayName, email: users.email }).from(users),
    db.select().from(pedagogicalConceptNodes).where(eq(pedagogicalConceptNodes.conceptId, M1_CONCEPT_ID)).limit(1),
  ]);

  let allowedUserIds: Set<number> | null = null;
  if (options?.cohortIds && options.cohortIds.length > 0) {
    const enrollmentRows = await db
      .select({ userId: cohortEnrollments.userId })
      .from(cohortEnrollments)
      .where(inArray(cohortEnrollments.cohortId, options.cohortIds));
    allowedUserIds = new Set(enrollmentRows.map((r) => r.userId));
  }

  const stateRows =
    allowedUserIds == null
      ? stateRowsAll
      : stateRowsAll.filter((r) => allowedUserIds!.has(r.userId));
  const scopedPatchRows =
    allowedUserIds == null
      ? patchRows
      : patchRows.filter((p) => allowedUserIds!.has(p.userId));

  const userMap = new Map(userRows.map((u) => [u.id, u]));
  const totalLearners = stateRows.length;
  const avgKlDivergence =
    totalLearners > 0
      ? Math.round((stateRows.reduce((s, r) => s + r.klDivergenceEgoAlter, 0) / totalLearners) * 1000) /
        1000
      : 0;
  const highCognitiveDebtCount = stateRows.filter(
    (r) => r.cognitiveDebtRiskScore >= highRiskThreshold
  ).length;
  const steadyMasteryCount = stateRows.filter((r) => r.masteryTier === "steady_internalized").length;
  const instantPassCount = stateRows.filter((r) => r.masteryTier === "instant_pass").length;

  const misconceptionCounts = new Map<string, { title: string; count: number; minimalCounterexample?: unknown }>();
  for (const p of scopedPatchRows) {
    const payload = p.patchPayloadJson as Record<string, unknown>;
    const title = typeof payload.misconceptionTitle === "string" ? payload.misconceptionTitle : "先验散度偏离";
    const cur = misconceptionCounts.get(title) || {
      title,
      count: 0,
      minimalCounterexample: payload.minimalCounterexample,
    };
    cur.count += 1;
    misconceptionCounts.set(title, cur);
  }

  return {
    conceptNode: conceptRows[0] ?? null,
    summary: {
      totalTrackedLearners: totalLearners,
      avgKlDivergence,
      highCognitiveDebtCount,
      instantPassCount,
      steadyMasteryCount,
      highRiskThreshold,
    },
    topMisconceptions: Array.from(misconceptionCounts.values()).sort((a, b) => b.count - a.count),
    learnerFogRows: stateRows.slice(0, 30).map((r) => {
      const u = userMap.get(r.userId);
      return {
        userId: r.userId,
        displayName: u?.displayName || u?.email || `Learner #${r.userId}`,
        pKnow: r.pKnow,
        pForget: r.pForget,
        klDivergence: r.klDivergenceEgoAlter,
        cognitiveDebtRiskScore: r.cognitiveDebtRiskScore,
        masteryTier: r.masteryTier,
        repairRate: r.totalActionCount > 0 ? Math.round((r.repairActionCount / r.totalActionCount) * 100) / 100 : 0,
        exploredBranchesCount: (r.exploredBranchesJson || []).length,
        feynmanDebugPassed: r.feynmanDebugPassed,
      };
    }),
  };
}
