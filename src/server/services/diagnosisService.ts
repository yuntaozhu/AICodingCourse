import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "../../db/index.ts";
import {
  caseShowcaseConsents,
  diagnosticAssessments,
  diagnosticQuestionAttempts,
  projectWorkspaces,
  users,
} from "../../db/schema.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

export type ErrorCategory =
  | "concept_gap"
  | "calculation_slip"
  | "reading_misstep"
  | "unstructured_approach"
  | "none";

export interface DiagnosticQuestionInput {
  questionNo: string;
  topicTag: string;
  promptText: string;
  studentAnswer: string;
  standardAnswer?: string;
  errorCategory?: ErrorCategory;
}

export function normalizeDeterministicAnswer(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function mapTopicToCourseModule(topicTag: string, subject: string): string {
  const haystack = `${topicTag} ${subject}`.toLowerCase();
  // Priority: specific subject terms first; generic "状态/边界/架构" (m11) is the last fallback
  // so e.g. "函数边界条件" maps to math modelling rather than the architecture module.
  if (
    haystack.includes("函数") ||
    haystack.includes("导数") ||
    haystack.includes("求导") ||
    haystack.includes("微积分") ||
    haystack.includes("建模") ||
    haystack.includes("回归")
  ) {
    return "m5";
  }
  if (haystack.includes("上下文") || haystack.includes("审题") || haystack.includes("条件")) {
    return "m2";
  }
  if (haystack.includes("权限") || haystack.includes("检索") || haystack.includes("数据")) {
    return "m12";
  }
  if (haystack.includes("代码") || haystack.includes("测试") || haystack.includes("报错")) {
    return "m9";
  }
  if (haystack.includes("状态") || haystack.includes("架构") || haystack.includes("边界")) {
    return "m11";
  }
  return "m1";
}

export function evaluateQuestionDeterministic(q: {
  studentAnswer: string;
  standardAnswer?: string;
  topicTag: string;
  subject: string;
  errorCategory?: ErrorCategory;
}) {
  const std = (q.standardAnswer || "").trim();
  const ans = (q.studentAnswer || "").trim();
  const hasStandardKey = std.length > 0;

  if (!hasStandardKey) {
    return {
      hasStandardKey: false,
      isCorrect: null as boolean | null,
      remediationStatus: "pending" as const,
      errorCategory: (q.errorCategory || "concept_gap") as ErrorCategory,
      deterministicSuggestion: {
        label: "AI 诊断建议（无标准答案，非官方阅卷）",
        rootCause: `围绕「${q.topicTag}」提交的作答暂无标准答案对照，建议核对前置条件、单位与关键推导步骤。`,
        nextStep: `复查原题已知条件，并结合课程 ${mapTopicToCourseModule(q.topicTag, q.subject).toUpperCase()} 练习边界拆解后重做验证。`,
        mappedModuleId: mapTopicToCourseModule(q.topicTag, q.subject),
        confidenceNote: "仅作学习辅助诊断，不作为正式评分依据。",
      },
    };
  }

  const isCorrect =
    ans.length > 0 && normalizeDeterministicAnswer(ans) === normalizeDeterministicAnswer(std);

  return {
    hasStandardKey: true,
    isCorrect,
    remediationStatus: isCorrect ? ("reassessed_passed" as const) : ("pending" as const),
    errorCategory: isCorrect ? ("none" as const) : ((q.errorCategory || "concept_gap") as ErrorCategory),
    deterministicSuggestion: isCorrect
      ? null
      : {
          label: "确定性比对错题建议（非官方成绩）",
          rootCause: `与标准答案存在偏差（考点：${q.topicTag}），当前归因类别：${q.errorCategory || "concept_gap"}。`,
          nextStep: `先遮住标准答案独立重算关键中间步，再在右侧提交一次复测作答检验是否真正掌握。`,
          mappedModuleId: mapTopicToCourseModule(q.topicTag, q.subject),
          confidenceNote: "对错由服务端标准答案比对得出；诊断文字仅供参考。",
        },
  };
}

export async function listUserDiagnosticAssessments(userId: number) {
  const assessments = await db
    .select()
    .from(diagnosticAssessments)
    .where(eq(diagnosticAssessments.userId, userId))
    .orderBy(desc(diagnosticAssessments.createdAt));

  if (assessments.length === 0) {
    return { assessments: [], summary: { totalAssessments: 0, totalQuestions: 0, passedOrReassessed: 0, pendingRemediation: 0 } };
  }

  const ids = assessments.map((a) => a.id);
  const questions = await db
    .select()
    .from(diagnosticQuestionAttempts)
    .where(inArray(diagnosticQuestionAttempts.assessmentId, ids))
    .orderBy(diagnosticQuestionAttempts.id);

  const enriched = assessments.map((a) => ({
    ...a,
    questions: questions.filter((q) => q.assessmentId === a.id),
  }));

  const passedOrReassessed = questions.filter(
    (q) => q.isCorrect === true || q.remediationStatus === "reassessed_passed"
  ).length;
  const pendingRemediation = questions.filter(
    (q) => q.remediationStatus !== "reassessed_passed" && q.isCorrect !== true
  ).length;

  return {
    assessments: enriched,
    summary: {
      totalAssessments: assessments.length,
      totalQuestions: questions.length,
      passedOrReassessed,
      pendingRemediation,
    },
  };
}

export async function createDiagnosticAssessment(input: {
  userId: number;
  title: string;
  subject: string;
  assessmentType: "exam" | "homework" | "practice";
  notes?: string;
  questions: DiagnosticQuestionInput[];
}) {
  const evaluated = input.questions.map((q) => ({
    raw: q,
    evalResult: evaluateQuestionDeterministic({
      studentAnswer: q.studentAnswer,
      standardAnswer: q.standardAnswer,
      topicTag: q.topicTag,
      subject: input.subject,
      errorCategory: q.errorCategory,
    }),
  }));

  const keyedCount = evaluated.filter((item) => item.evalResult.hasStandardKey).length;
  const correctKeyed = evaluated.filter((item) => item.evalResult.isCorrect === true).length;

  const scoringSource =
    keyedCount === evaluated.length
      ? "deterministic_key"
      : keyedCount > 0
      ? "mixed"
      : "ai_suggestion_only";

  const totalScore = keyedCount > 0 ? Math.round((correctKeyed / keyedCount) * 100) : null;
  const maxScore = keyedCount > 0 ? 100 : null;

  const [createdAssessment] = await db
    .insert(diagnosticAssessments)
    .values({
      userId: input.userId,
      title: input.title,
      subject: input.subject,
      assessmentType: input.assessmentType,
      scoringSource,
      totalScore,
      maxScore,
      consentSharedWithInstructor: false,
      notes: input.notes || "",
    })
    .returning();

  const insertedQuestions = await db
    .insert(diagnosticQuestionAttempts)
    .values(
      evaluated.map(({ raw, evalResult }) => ({
        assessmentId: createdAssessment.id,
        userId: input.userId,
        questionNo: raw.questionNo,
        topicTag: raw.topicTag,
        promptText: raw.promptText,
        studentAnswer: raw.studentAnswer,
        standardAnswer: (raw.standardAnswer || "").trim(),
        isCorrect: evalResult.isCorrect,
        errorCategory: evalResult.errorCategory,
        aiSuggestionJson: evalResult.deterministicSuggestion,
        remediationStatus: evalResult.remediationStatus,
      }))
    )
    .returning();

  return {
    ...createdAssessment,
    questions: insertedQuestions,
  };
}

export async function analyzeDiagnosticAssessmentWithAi(input: {
  userId: number;
  assessmentId: number;
}) {
  const rows = await db
    .select()
    .from(diagnosticAssessments)
    .where(
      and(
        eq(diagnosticAssessments.id, input.assessmentId),
        eq(diagnosticAssessments.userId, input.userId)
      )
    )
    .limit(1);

  const assessment = rows[0];
  if (!assessment) {
    return { ok: false as const, status: 404, error: "未找到该学习诊断档案。" };
  }

  const questions = await db
    .select()
    .from(diagnosticQuestionAttempts)
    .where(eq(diagnosticQuestionAttempts.assessmentId, assessment.id))
    .orderBy(diagnosticQuestionAttempts.id);

  const targetQuestions = questions.filter((q) => q.isCorrect !== true);
  if (targetQuestions.length === 0) {
    return {
      ok: true as const,
      mode: "deterministic_complete" as const,
      notice: "全部题目已通过确定性核对，无需额外 AI 错题诊断。",
      assessment: { ...assessment, questions },
    };
  }

  const promptSummary = targetQuestions
    .slice(0, 6)
    .map(
      (q) =>
        `题号 ${q.questionNo} | 考点: ${q.topicTag} | 题目: ${q.promptText} | 学生作答: ${q.studentAnswer || "未作答"} | 标准答案: ${q.standardAnswer || "暂无"}`
    )
    .join("\n");

  const aiCall = await checkAndRunGuardedAiCall({
    userId: input.userId,
    endpoint: "/api/diagnosis/analyze",
    systemInstruction:
      "你是严谨的学习诊断助教，不得代替学校正式阅卷给分。请输出不超过 3 句的错因定位与分步自查建议（不要直接只甩最终答案），严禁虚构题目条件。请用 JSON 数组返回，每项包含 questionNo, rootCause, nextStep。",
    prompt: `学科: ${assessment.subject}\n档案标题: ${assessment.title}\n待诊断题目:\n${promptSummary}`,
    onEmptyFallbackError: "AI 服务未配置，已保留确定性诊断规则建议。",
  });

  const parsedMap: Record<string, { rootCause?: string; nextStep?: string }> = {};
  if (aiCall.ok && aiCall.text) {
    try {
      const cleaned = aiCall.text.replace(/```json|```/g, "").trim();
      const arr = JSON.parse(cleaned);
      if (Array.isArray(arr)) {
        for (const item of arr) {
          if (item && typeof item.questionNo === "string") {
            parsedMap[item.questionNo] = {
              rootCause: typeof item.rootCause === "string" ? item.rootCause.slice(0, 300) : undefined,
              nextStep: typeof item.nextStep === "string" ? item.nextStep.slice(0, 300) : undefined,
            };
          }
        }
      }
    } catch {
      // Fall back gracefully to deterministic suggestion enriched with truncated raw AI note
    }
  }

  for (const q of targetQuestions) {
    const aiMatch = parsedMap[q.questionNo];
    const mappedModule = mapTopicToCourseModule(q.topicTag, assessment.subject);
    const nextSuggestion = {
      label: "AI 诊断建议（非正式成绩判定）",
      rootCause:
        aiMatch?.rootCause ||
        q.aiSuggestionJson?.rootCause ||
        `围绕「${q.topicTag}」拆解已知约束与中间推导步骤，排查审题遗漏或计算跳步。`,
      nextStep:
        aiMatch?.nextStep ||
        q.aiSuggestionJson?.nextStep ||
        `建议先完成独立复算并对照 ${mappedModule.toUpperCase()} 方法单元，随后提交复测验证。`,
      mappedModuleId: mappedModule,
      confidenceNote: aiCall.ok
        ? "由服务端受控 AI 生成学习建议，不构成官方判分；请结合原题条件核对。"
        : "当前采用本地确定性知识点映射建议（未消耗外部模型额度）。",
    };

    await db
      .update(diagnosticQuestionAttempts)
      .set({
        aiSuggestionJson: nextSuggestion,
        remediationStatus: q.remediationStatus === "pending" ? "in_progress" : q.remediationStatus,
      })
      .where(
        and(
          eq(diagnosticQuestionAttempts.id, q.id),
          eq(diagnosticQuestionAttempts.userId, input.userId)
        )
      );
  }

  const updatedQuestions = await db
    .select()
    .from(diagnosticQuestionAttempts)
    .where(eq(diagnosticQuestionAttempts.assessmentId, assessment.id))
    .orderBy(diagnosticQuestionAttempts.id);

  return {
    ok: true as const,
    mode: aiCall.ok ? ("ai_guarded" as const) : ("deterministic_fallback" as const),
    notice: aiCall.ok
      ? "已更新「AI 诊断建议」（明确区分于学校正式判分）。"
      : "外部 AI 密钥未启用，已使用确定性知识点诊断与课程映射兜底。",
    assessment: { ...assessment, questions: updatedQuestions },
  };
}

export async function recordQuestionReassessment(input: {
  userId: number;
  questionId: number;
  reassessedAnswer: string;
}) {
  const qRows = await db
    .select()
    .from(diagnosticQuestionAttempts)
    .where(
      and(
        eq(diagnosticQuestionAttempts.id, input.questionId),
        eq(diagnosticQuestionAttempts.userId, input.userId)
      )
    )
    .limit(1);

  const q = qRows[0];
  if (!q) {
    return { ok: false as const, status: 404, error: "未找到对应错题记录。" };
  }

  const hasStandardKey = q.standardAnswer.trim().length > 0;
  const reassessedCorrect = hasStandardKey
    ? normalizeDeterministicAnswer(input.reassessedAnswer) ===
      normalizeDeterministicAnswer(q.standardAnswer)
    : null;

  const nextStatus =
    reassessedCorrect === true
      ? "reassessed_passed"
      : reassessedCorrect === false
      ? "in_progress"
      : "needs_review";

  const [updated] = await db
    .update(diagnosticQuestionAttempts)
    .set({
      reassessedAnswer: input.reassessedAnswer.trim(),
      reassessedCorrect,
      remediationStatus: nextStatus,
      reassessedAt: new Date(),
    })
    .where(eq(diagnosticQuestionAttempts.id, q.id))
    .returning();

  return {
    ok: true as const,
    question: updated,
    scoringNote: hasStandardKey
      ? reassessedCorrect
        ? "复测答案与标准答案确定性匹配通过！"
        : "复测答案与标准答案仍不一致，请继续核对推导过程。"
      : "该题无标准答案，已保存你的复测作答，状态标记为待复核。",
  };
}

/** Learner confirms mastery on a subjective / no-key question after self-review. */
export async function confirmQuestionMastery(input: {
  userId: number;
  questionId: number;
  note?: string;
}) {
  const qRows = await db
    .select()
    .from(diagnosticQuestionAttempts)
    .where(
      and(
        eq(diagnosticQuestionAttempts.id, input.questionId),
        eq(diagnosticQuestionAttempts.userId, input.userId)
      )
    )
    .limit(1);

  const q = qRows[0];
  if (!q) {
    return { ok: false as const, status: 404, error: "未找到对应错题记录。" };
  }

  const hasStandardKey = q.standardAnswer.trim().length > 0;
  if (hasStandardKey) {
    return {
      ok: false as const,
      status: 400,
      error: "该题有标准答案，请使用「提交复测验证」做确定性核对，而非自行确认掌握。",
    };
  }

  const note = (input.note || "").trim();
  const [updated] = await db
    .update(diagnosticQuestionAttempts)
    .set({
      reassessedAnswer: note || q.reassessedAnswer || "已确认掌握（主观自评）",
      reassessedCorrect: true,
      remediationStatus: "reassessed_passed",
      reassessedAt: new Date(),
    })
    .where(eq(diagnosticQuestionAttempts.id, q.id))
    .returning();

  return {
    ok: true as const,
    question: updated,
    scoringNote: "已记录你对该主观题的掌握确认；这不等于标准答案判分，仅供个人复测闭环。",
  };
}

export async function updateDiagnosticConsent(input: {
  userId: number;
  assessmentId: number;
  consentSharedWithInstructor: boolean;
}) {
  const rows = await db
    .select()
    .from(diagnosticAssessments)
    .where(
      and(
        eq(diagnosticAssessments.id, input.assessmentId),
        eq(diagnosticAssessments.userId, input.userId)
      )
    )
    .limit(1);

  if (rows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到对应学习诊断档案。" };
  }

  const [updated] = await db
    .update(diagnosticAssessments)
    .set({
      consentSharedWithInstructor: input.consentSharedWithInstructor,
      consentUpdatedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(diagnosticAssessments.id, input.assessmentId))
    .returning();

  return { ok: true as const, assessment: updated };
}

export async function deleteDiagnosticAssessment(input: {
  userId: number;
  assessmentId: number;
}) {
  const rows = await db
    .select()
    .from(diagnosticAssessments)
    .where(
      and(
        eq(diagnosticAssessments.id, input.assessmentId),
        eq(diagnosticAssessments.userId, input.userId)
      )
    )
    .limit(1);

  if (rows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到或无权删除该诊断档案。" };
  }

  await db
    .delete(diagnosticQuestionAttempts)
    .where(
      and(
        eq(diagnosticQuestionAttempts.assessmentId, input.assessmentId),
        eq(diagnosticQuestionAttempts.userId, input.userId)
      )
    );

  await db
    .delete(diagnosticAssessments)
    .where(
      and(
        eq(diagnosticAssessments.id, input.assessmentId),
        eq(diagnosticAssessments.userId, input.userId)
      )
    );

  return { ok: true as const, deletedId: input.assessmentId };
}

export async function listInstructorConsentedDiagnostics() {
  const shared = await db
    .select({
      id: diagnosticAssessments.id,
      userId: diagnosticAssessments.userId,
      title: diagnosticAssessments.title,
      subject: diagnosticAssessments.subject,
      assessmentType: diagnosticAssessments.assessmentType,
      scoringSource: diagnosticAssessments.scoringSource,
      totalScore: diagnosticAssessments.totalScore,
      maxScore: diagnosticAssessments.maxScore,
      consentUpdatedAt: diagnosticAssessments.consentUpdatedAt,
      createdAt: diagnosticAssessments.createdAt,
      learnerName: users.displayName,
      learnerEmail: users.email,
    })
    .from(diagnosticAssessments)
    .innerJoin(users, eq(diagnosticAssessments.userId, users.id))
    .where(eq(diagnosticAssessments.consentSharedWithInstructor, true))
    .orderBy(desc(diagnosticAssessments.consentUpdatedAt))
    .limit(50);

  if (shared.length === 0) {
    return [];
  }

  const ids = shared.map((item) => item.id);
  const questions = await db
    .select()
    .from(diagnosticQuestionAttempts)
    .where(inArray(diagnosticQuestionAttempts.assessmentId, ids))
    .orderBy(diagnosticQuestionAttempts.id);

  return shared.map((item) => ({
    ...item,
    questions: questions.filter((q) => q.assessmentId === item.id),
  }));
}

export async function listUserPortfolioConsents(userId: number) {
  return await db
    .select()
    .from(caseShowcaseConsents)
    .where(eq(caseShowcaseConsents.userId, userId))
    .orderBy(desc(caseShowcaseConsents.updatedAt));
}

export async function upsertPortfolioConsent(input: {
  userId: number;
  workspaceId: number;
  caseKey: string;
  publicTitle: string;
  publicSummary: string;
  visibilityScope: "private" | "cohort_only" | "public_sanitized";
  hideSourceCode: boolean;
  creditName: string;
}) {
  const wsRows = await db
    .select()
    .from(projectWorkspaces)
    .where(
      and(
        eq(projectWorkspaces.id, input.workspaceId),
        eq(projectWorkspaces.userId, input.userId)
      )
    )
    .limit(1);

  if (wsRows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到关联的个人项目工作区。" };
  }

  const existing = await db
    .select()
    .from(caseShowcaseConsents)
    .where(
      and(
        eq(caseShowcaseConsents.userId, input.userId),
        eq(caseShowcaseConsents.workspaceId, input.workspaceId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(caseShowcaseConsents)
      .set({
        caseKey: input.caseKey,
        publicTitle: input.publicTitle,
        publicSummary: input.publicSummary,
        visibilityScope: input.visibilityScope,
        hideSourceCode: input.hideSourceCode,
        creditName: input.creditName,
        // Changing scope resets public staff approval until reviewed
        approvedByStaffUserId:
          input.visibilityScope === "public_sanitized" ? existing[0].approvedByStaffUserId : null,
        updatedAt: new Date(),
      })
      .where(eq(caseShowcaseConsents.id, existing[0].id))
      .returning();
    return { ok: true as const, consent: updated };
  }

  const [created] = await db
    .insert(caseShowcaseConsents)
    .values({
      userId: input.userId,
      workspaceId: input.workspaceId,
      caseKey: input.caseKey,
      publicTitle: input.publicTitle,
      publicSummary: input.publicSummary,
      visibilityScope: input.visibilityScope,
      hideSourceCode: input.hideSourceCode,
      creditName: input.creditName,
    })
    .returning();

  return { ok: true as const, consent: created };
}

export async function listApprovedPublicPortfolioHighlights() {
  const verifiedRows = await db
    .select({
      id: caseShowcaseConsents.id,
      caseKey: caseShowcaseConsents.caseKey,
      publicTitle: caseShowcaseConsents.publicTitle,
      publicSummary: caseShowcaseConsents.publicSummary,
      hideSourceCode: caseShowcaseConsents.hideSourceCode,
      creditName: caseShowcaseConsents.creditName,
      approvedByStaffUserId: caseShowcaseConsents.approvedByStaffUserId,
      updatedAt: caseShowcaseConsents.updatedAt,
    })
    .from(caseShowcaseConsents)
    .where(eq(caseShowcaseConsents.visibilityScope, "public_sanitized"))
    .orderBy(desc(caseShowcaseConsents.updatedAt))
    .limit(20);

  return verifiedRows
    .filter((r) => typeof r.approvedByStaffUserId === "number" && r.approvedByStaffUserId > 0)
    .slice(0, 12)
    .map((r) => ({
      id: r.id,
      caseKey: r.caseKey,
      publicTitle: r.publicTitle,
      publicSummary: r.publicSummary,
      hideSourceCode: r.hideSourceCode,
      creditName: r.creditName,
      updatedAt: r.updatedAt,
    }));
}
