import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db/index.ts";
import {
  evalRuns,
  learnerBayesianStates,
  learnerPhaseCheckins,
  liveClassroomSessions,
  moduleParticipationEvents,
  quizAttempts,
  skillGrants,
  staticAuditRuns,
  submissionReviews,
  submissions,
  unitProgress,
  users,
} from "../../db/schema.ts";
import { COURSE_MODULES } from "../../data/courseCurriculum.ts";
import type {
  LessonBlueprintPayload,
  ThreeStateModuleProgress,
} from "../../data/lessonBlueprints.ts";
import { SERVER_SEED_LESSON_BLUEPRINTS } from "../data/blueprintSeeds.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";
import { getBlueprintDetailForModule } from "./blueprintService.ts";

export async function recordParticipationEvent(input: {
  userId: number;
  moduleId: string;
  eventType: "reveal_slide_viewed" | "unit_visited" | "phase_checkin";
  refKey: string;
}) {
  await db
    .insert(moduleParticipationEvents)
    .values({
      userId: input.userId,
      moduleId: input.moduleId,
      eventType: input.eventType,
      refKey: input.refKey.slice(0, 120),
    })
    .onConflictDoNothing();
}

export async function getThreeStateProgressForUser(
  userId: number,
  moduleIds?: string[]
): Promise<ThreeStateModuleProgress[]> {
  const targetModules =
    moduleIds && moduleIds.length > 0
      ? moduleIds
      : COURSE_MODULES.map((m) => m.id);

  const [
    participationRows,
    unitRows,
    checkinRows,
    quizRows,
    auditRows,
    evalRows,
    subRows,
    grantRows,
    bayesianRows,
  ] = await Promise.all([
    db
      .select()
      .from(moduleParticipationEvents)
      .where(eq(moduleParticipationEvents.userId, userId)),
    db.select().from(unitProgress).where(eq(unitProgress.userId, userId)),
    db
      .select()
      .from(learnerPhaseCheckins)
      .where(eq(learnerPhaseCheckins.userId, userId)),
    db.select().from(quizAttempts).where(eq(quizAttempts.userId, userId)),
    db.select().from(staticAuditRuns).where(eq(staticAuditRuns.userId, userId)),
    db.select().from(evalRuns).where(eq(evalRuns.userId, userId)),
    db
      .select()
      .from(submissions)
      .where(eq(submissions.userId, userId))
      .orderBy(desc(submissions.updatedAt)),
    db.select().from(skillGrants).where(eq(skillGrants.userId, userId)),
    db
      .select()
      .from(learnerBayesianStates)
      .where(eq(learnerBayesianStates.userId, userId)),
  ]);

  const subIds = subRows.map((s) => s.id);
  const reviewRows =
    subIds.length > 0
      ? await db
          .select()
          .from(submissionReviews)
          .orderBy(desc(submissionReviews.createdAt))
      : [];

  return targetModules.map((moduleId) => {
    const modMeta = COURSE_MODULES.find((m) => m.id === moduleId);
    const bayes = bayesianRows.find((b) => b.moduleId === moduleId) ?? null;
    const modSlides = participationRows.filter(
      (p) => p.moduleId === moduleId && p.eventType === "reveal_slide_viewed"
    ).length;
    const modUnits = unitRows.filter((u) => u.moduleId === moduleId && u.completed).length;
    const modCheckins = checkinRows.filter((c) => c.moduleId === moduleId).length;
    const hasParticipation =
      modSlides > 0 || modUnits > 0 || modCheckins > 0 || (bayes?.totalActionCount ?? 0) > 0;

    const modQuizzes = quizRows.filter((q) => q.moduleId === moduleId);
    const bestQuiz = modQuizzes.reduce<number | null>(
      (max, q) => (max === null || q.scorePct > max ? q.scorePct : max),
      null
    );
    const quizPassed = modQuizzes.some((q) => q.passed);
    const modAuditsPassed = auditRows.filter(
      (a) => a.moduleId === moduleId && a.passed
    ).length;
    const modEvalsPassed = evalRows.filter(
      (e) => e.moduleId === moduleId && e.passed
    ).length;
    const bayesianMastered =
      bayes?.masteryTier === "instant_pass" || bayes?.masteryTier === "steady_internalized";
    const hasVerifiedMastery =
      quizPassed || modAuditsPassed > 0 || modEvalsPassed > 0 || bayesianMastered;

    const modSubs = subRows.filter((s) => s.moduleId === moduleId);
    const latestSub = modSubs[0];
    const latestDecision =
      (latestSub?.status as "submitted" | "changes_requested" | "approved" | undefined) ?? "none";
    const latestReview = latestSub
      ? reviewRows.find((r) => r.submissionId === latestSub.id)
      : undefined;
    const expectedSkills = new Set(modMeta?.grantsSkillIds || []);
    const grantedSkillsCount = grantRows.filter(
      (g) => !g.revokedAt && expectedSkills.has(g.skillId as never)
    ).length;

    const repairRate =
      bayes && bayes.totalActionCount > 0
        ? Math.round((bayes.repairActionCount / bayes.totalActionCount) * 100) / 100
        : 0;
    const exploredCount = bayes?.exploredBranchesJson?.length ?? 0;

    const participationLabel = bayes
      ? `主动采样 ${bayes.totalActionCount} 次（分支 ${exploredCount} · 纠错率 ${Math.round(
          repairRate * 100
        )}% · 幻灯片 ${modSlides}）`
      : hasParticipation
      ? `已参与（幻灯片 ${modSlides} 次 · 单元 ${modUnits} · 预测 ${modCheckins}）`
      : "未开始主动采样或参与";

    const tierLabel =
      bayes?.masteryTier === "steady_internalized"
        ? "稳态内化（抗遗忘零债务）"
        : bayes?.masteryTier === "instant_pass"
        ? "瞬时通过（待 3/7 天延迟回访确认）"
        : null;

    const masteryLabel = tierLabel
      ? `${tierLabel} · P(know)=${bayes!.pKnow} · D_KL=${bayes!.klDivergenceEgoAlter}`
      : hasVerifiedMastery
      ? `已有实证（测验最高 ${bestQuiz ?? "--"}% · 审计通过 ${modAuditsPassed} · Eval通过 ${modEvalsPassed}）`
      : "待实证验证（需过 5 秒理解门控、反教 AI 或静态/Eval 门禁）";

    const verdictLabel =
      latestDecision === "approved"
        ? `协同增益评审已通过（授予技能 ${grantedSkillsCount} 项）`
        : latestDecision === "changes_requested"
        ? "教师退回修订认知边界中"
        : latestDecision === "submitted"
        ? "已提交等待高阶协同增益评审"
        : "尚未提交人工评审";

    return {
      moduleId,
      participation: {
        viewedSlidesCount: modSlides,
        visitedUnitsCount: modUnits,
        submittedCheckinsCount: modCheckins,
        hasParticipation,
        label: participationLabel,
      },
      masteryEvidence: {
        quizPassed,
        bestQuizScorePct: bestQuiz,
        staticAuditPassedCount: modAuditsPassed,
        evalPassedCount: modEvalsPassed,
        hasVerifiedMastery,
        label: masteryLabel,
      },
      instructorVerdict: {
        latestDecision,
        grantedSkillsCount,
        feedbackSummary: latestReview?.feedbackMarkdown?.slice(0, 180) || "",
        label: verdictLabel,
      },
      ...(bayes
        ? {
            bayesianTelemetry: {
              masteryTier: bayes.masteryTier as "none" | "instant_pass" | "steady_internalized",
              pKnow: bayes.pKnow,
              pForget: bayes.pForget,
              klDivergence: bayes.klDivergenceEgoAlter,
              cognitiveDebtRiskScore: bayes.cognitiveDebtRiskScore,
              repairRate,
              exploredBranchesCount: exploredCount,
              feynmanDebugPassed: bayes.feynmanDebugPassed,
              deliberatelyUnaware: bayes.epistemicProfileJson.deliberatelyUnaware,
            },
          }
        : {}),
    };
  });
}

async function resolveServerBlueprintPayload(moduleId: string): Promise<LessonBlueprintPayload | null> {
  const detail = await getBlueprintDetailForModule(moduleId, true);
  if (detail?.publishedVersion?.payload) {
    return detail.publishedVersion.payload;
  }
  return SERVER_SEED_LESSON_BLUEPRINTS.find((b) => b.moduleId === moduleId) ?? null;
}

export async function getActiveClassroomSession(input: {
  moduleId?: string;
  cohortId?: number | null;
}) {
  const conditions = [eq(liveClassroomSessions.status, "live")];
  if (input.moduleId) {
    conditions.push(eq(liveClassroomSessions.moduleId, input.moduleId));
  }
  if (typeof input.cohortId === "number") {
    conditions.push(eq(liveClassroomSessions.cohortId, input.cohortId));
  }

  const rows = await db
    .select()
    .from(liveClassroomSessions)
    .where(and(...conditions))
    .orderBy(desc(liveClassroomSessions.updatedAt))
    .limit(1);

  return rows[0] ?? null;
}

export async function upsertLiveClassroomSession(input: {
  instructorUserId: number;
  cohortId: number | null;
  moduleId: string;
  activePhaseId: string;
  activeViewMode: "reveal" | "sandbox" | "repo_diff" | "student_work";
  promptQuestion: string;
  status: "live" | "ended";
}) {
  const detail = await getBlueprintDetailForModule(input.moduleId, true);
  const existing = await getActiveClassroomSession({
    moduleId: input.moduleId,
    cohortId: input.cohortId,
  });

  if (existing && input.status === "live") {
    const [updated] = await db
      .update(liveClassroomSessions)
      .set({
        instructorUserId: input.instructorUserId,
        activePhaseId: input.activePhaseId,
        activeViewMode: input.activeViewMode,
        promptQuestion: input.promptQuestion,
        blueprintVersionId: detail?.publishedVersion?.id ?? existing.blueprintVersionId,
        updatedAt: new Date(),
      })
      .where(eq(liveClassroomSessions.id, existing.id))
      .returning();
    return updated;
  }

  if (existing && input.status === "ended") {
    const [ended] = await db
      .update(liveClassroomSessions)
      .set({ status: "ended", updatedAt: new Date() })
      .where(eq(liveClassroomSessions.id, existing.id))
      .returning();
    return ended;
  }

  const [created] = await db
    .insert(liveClassroomSessions)
    .values({
      cohortId: input.cohortId,
      instructorUserId: input.instructorUserId,
      moduleId: input.moduleId,
      blueprintVersionId: detail?.publishedVersion?.id ?? null,
      activePhaseId: input.activePhaseId,
      activeViewMode: input.activeViewMode,
      promptQuestion: input.promptQuestion,
      status: input.status,
    })
    .returning();

  return created;
}

export async function getClassroomLiveTelemetry(moduleId: string) {
  const recentCheckins = await db
    .select({
      id: learnerPhaseCheckins.id,
      userId: learnerPhaseCheckins.userId,
      moduleId: learnerPhaseCheckins.moduleId,
      phaseId: learnerPhaseCheckins.phaseId,
      predictionAnswer: learnerPhaseCheckins.predictionAnswer,
      isCorrect: learnerPhaseCheckins.isCorrect,
      attemptReflection: learnerPhaseCheckins.attemptReflection,
      createdAt: learnerPhaseCheckins.createdAt,
      learnerName: users.displayName,
      learnerEmail: users.email,
    })
    .from(learnerPhaseCheckins)
    .innerJoin(users, eq(learnerPhaseCheckins.userId, users.id))
    .where(eq(learnerPhaseCheckins.moduleId, moduleId))
    .orderBy(desc(learnerPhaseCheckins.createdAt))
    .limit(40);

  const optionCounts: Record<string, number> = {};
  let objectiveTotal = 0;
  let objectiveCorrect = 0;

  for (const row of recentCheckins) {
    if (row.predictionAnswer) {
      optionCounts[row.predictionAnswer] = (optionCounts[row.predictionAnswer] || 0) + 1;
    }
    if (typeof row.isCorrect === "boolean") {
      objectiveTotal += 1;
      if (row.isCorrect) objectiveCorrect += 1;
    }
  }

  const recentSubmissions = await db
    .select({
      id: submissions.id,
      artifactTitle: submissions.artifactTitle,
      status: submissions.status,
      updatedAt: submissions.updatedAt,
      learnerName: users.displayName,
    })
    .from(submissions)
    .innerJoin(users, eq(submissions.userId, users.id))
    .where(eq(submissions.moduleId, moduleId))
    .orderBy(desc(submissions.updatedAt))
    .limit(10);

  return {
    moduleId,
    checkinCount: recentCheckins.length,
    objectiveTotal,
    objectiveAccuracyPct:
      objectiveTotal > 0 ? Math.round((objectiveCorrect / objectiveTotal) * 100) : null,
    optionCounts,
    recentCheckins: recentCheckins.slice(0, 12),
    recentSubmissions,
  };
}

export async function submitLearnerPhaseCheckin(input: {
  userId: number;
  sessionId?: number | null;
  moduleId: string;
  phaseId: string;
  predictionAnswer: string;
  attemptReflection: string;
}) {
  const payload = await resolveServerBlueprintPayload(input.moduleId);
  const phase = payload?.phases.find((p) => p.id === input.phaseId);

  let isCorrect: boolean | null = null;
  let explanation = "";

  if (phase?.predictionChallenge && typeof phase.predictionChallenge.answerIndex === "number") {
    const selectedIdx = Number(input.predictionAnswer);
    if (Number.isInteger(selectedIdx) && selectedIdx >= 0) {
      isCorrect = selectedIdx === phase.predictionChallenge.answerIndex;
    }
    explanation = phase.predictionChallenge.explanation;
  }

  const [created] = await db
    .insert(learnerPhaseCheckins)
    .values({
      sessionId: input.sessionId ?? null,
      userId: input.userId,
      moduleId: input.moduleId,
      phaseId: input.phaseId,
      predictionAnswer: input.predictionAnswer,
      isCorrect,
      attemptReflection: input.attemptReflection.trim(),
    })
    .returning();

  await recordParticipationEvent({
    userId: input.userId,
    moduleId: input.moduleId,
    eventType: "phase_checkin",
    refKey: input.phaseId,
  });

  return {
    ok: true as const,
    checkin: created,
    isCorrect,
    explanation,
  };
}

export async function requestGroundedPhaseHint(input: {
  userId: number;
  moduleId: string;
  phaseId: string;
  attemptText: string;
}) {
  const attempt = input.attemptText.trim();
  if (attempt.length < 8) {
    return {
      ok: false as const,
      status: 400,
      error: "请先写下至少 8 个字的个人排错尝试或判断理由，再解锁带来源出处的 AI 提示。",
    };
  }

  const payload = await resolveServerBlueprintPayload(input.moduleId);
  if (!payload) {
    return { ok: false as const, status: 404, error: "未找到对应课程蓝图。" };
  }
  const phase = payload.phases.find((p) => p.id === input.phaseId) || payload.phases[0];
  const citations = payload.sourceCitations.map((c) => ({
    title: c.title,
    sectionOrPage: c.sectionOrPage,
  }));

  const aiRes = await checkAndRunGuardedAiCall({
    userId: input.userId,
    endpoint: "/api/classroom/hint",
    systemInstruction:
      "你是苏格拉底式 AI 工程助教。学员已经提交了自己的尝试。请仅基于提供的课程来源与常见误区给出不超过 3 步的自查引导提示，禁止直接替写完整答案，并在末尾说明必须结合真实测试/Diff 自检。",
    prompt: `模块: ${payload.title}\n当前环节: ${phase.title}\n预期验收: ${phase.acceptanceCriteria.join(
      "; "
    )}\n常见误区: ${phase.commonMistake}\n误区解析: ${phase.mistakeExplanation}\n引用出处: ${JSON.stringify(
      citations
    )}\n学员当前尝试: ${attempt}`,
    onEmptyFallbackError: "外部 AI 密钥未启用，已提供基于课程蓝图来源的确定性提示。",
  });

  const hintPayload = {
    hintText:
      aiRes.ok && aiRes.text.trim()
        ? aiRes.text.trim()
        : `【自查方向】围绕「${phase.title}」，先核对常见误区（${phase.commonMistake}）：${phase.mistakeExplanation}。请对照「${
            phase.acceptanceCriteria[0] || "核心验收标准"
          }」先检查最小改动面，再重新运行验证。`,
    citations,
    disclaimer: "带来源的学习引导提示（不计入掌握度或测验成绩，须以实操验证为准）",
    mode: aiRes.ok ? "ai_grounded" : "deterministic_blueprint_fallback",
  };

  await db.insert(learnerPhaseCheckins).values({
    userId: input.userId,
    moduleId: input.moduleId,
    phaseId: phase.id,
    predictionAnswer: "",
    isCorrect: null,
    attemptReflection: attempt,
    aiHintJson: hintPayload,
  });

  await recordParticipationEvent({
    userId: input.userId,
    moduleId: input.moduleId,
    eventType: "phase_checkin",
    refKey: `${phase.id}:hint`,
  });

  return {
    ok: true as const,
    ...hintPayload,
  };
}

export interface StageProgressReportSummary {
  generatedAt: string;
  learnerName: string;
  learnerEmail: string;
  accessTier: string;
  accessTierLabel: string;
  totalModules: number;
  participatedModules: number;
  verifiedMasteryModules: number;
  instructorApprovedModules: number;
  grantedSkillsTotal: number;
  modules: ThreeStateModuleProgress[];
}

const ACCESS_TIER_LABELS: Record<string, string> = {
  free: "免费体验版（开放 M1 完整试学）",
  self_paced: "自学版会员（M1–M13-Eng 解锁 + AI 提示 + 自动静态/Eval 门禁）",
  cohort_mentored: "小班带教版（全课解锁 + 班级中控 + 人工审校与技能认证）",
  enterprise_training: "企业实战培训版（全课解锁 + 企业项目工作坊 + 导师评审与档案）",
  staff: "教师 / 教务管理员账号",
};

export function formatStageProgressReportMarkdown(report: StageProgressReportSummary): string {
  const lines: string[] = [
    `# Coding Everything 项目学院 · 阶段与结业学习实证报告`,
    ``,
    `- **学员姓名**：${report.learnerName || "未设置"} (${report.learnerEmail})`,
    `- **账号权益等级**：${report.accessTierLabel}`,
    `- **报告生成时间**：${report.generatedAt}`,
    ``,
    `## 一、正交三态进度总览（面向学员 / 家长 / 企业）`,
    ``,
    `> **真实性与防误导原则**：本报告严格区分「参与行为」、「确定性实证」与「教师人工裁定」。**浏览 PPT 幻灯片或调用 AI 提示不计入章节掌握度，也不构成技能认证。**`,
    ``,
    `| 维度 | 达标模块数 | 口径说明 |`,
    `|---|---|---|`,
    `| 1. 参与完成 (Participation) | ${report.participatedModules} / ${report.totalModules} | Reveal 幻灯片浏览、课程单元阅读与课堂先验猜错提交 |`,
    `| 2. 实证掌握 (Mastery Evidence) | ${report.verifiedMasteryModules} / ${report.totalModules} | 通过服务端测验、确定性静态审计或基准 Eval 验证 |`,
    `| 3. 教师评价 (Instructor Verdict) | ${report.instructorApprovedModules} / ${report.totalModules}（累计签发技能 ${report.grantedSkillsTotal} 项） | 带教老师审校通过正式提交并签发对应技能凭证 |`,
    ``,
    `## 二、分模块三态核查明细`,
    ``,
    `| 模块 | 参与状态（不计掌握） | 实证掌握（测验/审计/Eval） | 教师审校与评语摘要 |`,
    `|---|---|---|---|`,
  ];

  for (const m of report.modules) {
    const feedback = m.instructorVerdict.feedbackSummary
      ? `（评语：${m.instructorVerdict.feedbackSummary.replace(/\s+/g, " ").slice(0, 60)}）`
      : "";
    lines.push(
      `| ${m.moduleId.toUpperCase()} | ${m.participation.label} | ${m.masteryEvidence.label} | ${m.instructorVerdict.label}${feedback} |`
    );
  }

  lines.push(
    ``,
    `---`,
    `*注：本报告由服务端 Cloud SQL 实时聚合生成。*`
  );
  return lines.join("\n");
}

export async function getUserStageProgressReport(params: {
  userId: number;
  learnerName: string;
  learnerEmail: string;
  accessTier: string;
}) {
  const modules = await getThreeStateProgressForUser(params.userId);
  const report: StageProgressReportSummary = {
    generatedAt: new Date().toISOString(),
    learnerName: params.learnerName,
    learnerEmail: params.learnerEmail,
    accessTier: params.accessTier,
    accessTierLabel: ACCESS_TIER_LABELS[params.accessTier] || params.accessTier,
    totalModules: modules.length,
    participatedModules: modules.filter((m) => m.participation.hasParticipation).length,
    verifiedMasteryModules: modules.filter((m) => m.masteryEvidence.hasVerifiedMastery).length,
    instructorApprovedModules: modules.filter(
      (m) => m.instructorVerdict.latestDecision === "approved"
    ).length,
    grantedSkillsTotal: modules.reduce((s, m) => s + m.instructorVerdict.grantedSkillsCount, 0),
    modules,
  };

  return {
    report,
    markdown: formatStageProgressReportMarkdown(report),
  };
}

