import { and, desc, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { COURSE_MODULES } from "../../data/courseCurriculum.ts";
import {
  analyzeProjectDeterministic,
  resolveCollaborationPreference,
  type PracticeGuidanceMode,
  type ProjectBackgroundLevel,
  type ProjectKnowledgePackagePayload,
  type ProjectProposalStatus,
  type ProposalAnalysisSource,
  type ProposalClarificationEntry,
} from "../../data/projectCustomStore.ts";
import { db } from "../../db/index.ts";
import {
  aiUsageLogs,
  practiceGuidanceRequests,
  projectWorkspaces,
  studentProjectProposals,
  users,
} from "../../db/schema.ts";
import type { AuthContext } from "../auth.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

const VALID_MODULE_MAP = new Map(COURSE_MODULES.map((m) => [m.id, m]));
const recentAnalyzeHitsByUser = new Map<number, number[]>();

function checkUserRateLimit(userId: number, maxPerMinute = 6): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const prev = (recentAnalyzeHitsByUser.get(userId) || []).filter((t) => t > windowStart);
  if (prev.length >= maxPerMinute) {
    recentAnalyzeHitsByUser.set(userId, prev);
    return false;
  }
  prev.push(now);
  recentAnalyzeHitsByUser.set(userId, prev);
  return true;
}

async function checkProposalAnalyzeRateLimit(userId: number, maxPerMinute = 6): Promise<boolean> {
  if (!checkUserRateLimit(userId, maxPerMinute)) {
    return false;
  }
  const windowStart = new Date(Date.now() - 60_000);
  const [[proposalWindow], [aiLogWindow]] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(studentProjectProposals)
      .where(
        and(
          eq(studentProjectProposals.userId, userId),
          gte(studentProjectProposals.updatedAt, windowStart)
        )
      ),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(aiUsageLogs)
      .where(
        and(
          eq(aiUsageLogs.userId, userId),
          eq(aiUsageLogs.endpoint, "/api/proposals/analyze"),
          gte(aiUsageLogs.createdAt, windowStart)
        )
      ),
  ]);
  const persistentCount = Math.max(proposalWindow?.count ?? 0, aiLogWindow?.count ?? 0);
  return persistentCount < maxPerMinute;
}

function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendNonBlockingStatusEmail(input: {
  toEmail: string;
  subject: string;
  heading: string;
  bodyText: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || !input.toEmail || input.toEmail.trim().toLowerCase().endsWith(".local")) return;
  const fromAddress =
    process.env.EMAIL_FROM?.trim() || "Coding Everything 项目学院 <onboarding@resend.dev>";
  const safeHeading = escapeEmailHtml(input.heading);
  const safeBodyText = escapeEmailHtml(input.bodyText);
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(2500),
      body: JSON.stringify({
        from: fromAddress,
        to: [input.toEmail],
        subject: input.subject,
        html: `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0b0f19;color:#e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 12px;color:#4cddec;">${safeHeading}</h2>
          <p style="margin:0;font-size:14px;line-height:1.7;white-space:pre-line;">${safeBodyText}</p>
        </div>`,
        text: `${input.heading}\n\n${input.bodyText}`,
      }),
    });
  } catch (err) {
    console.warn("[projectCustomService] Non-blocking status email failed:", err);
  }
}

function sanitizeJsonTextBlock(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) return fenceMatch[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function generateAiOrFallbackPackage(input: {
  userId: number;
  title: string;
  projectGoal: string;
  backgroundLevel: ProjectBackgroundLevel;
  expectedOutcome: string;
}): Promise<{
  pkg: ProjectKnowledgePackagePayload;
  analysisSource: ProposalAnalysisSource;
  modelUsed: string;
  fallbackReason: string;
}> {
  const baseline = analyzeProjectDeterministic({
    title: input.title,
    projectGoal: input.projectGoal,
    backgroundLevel: input.backgroundLevel,
    expectedOutcome: input.expectedOutcome,
    analysisSource: "rule_fallback",
  });

  if (baseline.insufficientDetail) {
    return {
      pkg: baseline,
      analysisSource: "rule_fallback",
      modelUsed: "",
      fallbackReason: "项目描述信息尚不够充分，未调用大模型过度推断，直接返回 M1 通用起步建议与补充引导",
    };
  }

  const catalogPromptList = COURSE_MODULES.map(
    (m) => `- ${m.id} (${m.code}): ${m.title} | 先修: ${m.prerequisiteModuleIds.join(",") || "无"}`
  ).join("\n");

  const systemInstruction = [
    "你是 Coding Everything 课程的「项目拆解与课程图谱分析助手」。",
    "核心教学理念：AI 能力越强，越需要通过 Coding（Spec、类型边界、静态门禁与 Eval）来驾驭 AI。",
    "严格规则：",
    "1. 只能从给定的 14 个课程模块 ID 中挑选（m1..m12, m13-gov, m13-eng），禁止虚构模块。",
    "2. 每个推荐模块必须说明基于学员原文哪个具体需求或前置依赖推导得出。",
    "3. 严禁虚构精度：若描述有歧义，请在 confidenceNotice 中坦诚指出，且本草案绝不解锁任何模块。",
    "4. 仅输出合法 JSON，不要包含多余解释。",
  ].join("\n");

  const collabPref = resolveCollaborationPreference(input.expectedOutcome);
  const prompt = [
    `学员项目标题：${input.title}`,
    `学员当前背景：${input.backgroundLevel}`,
    `想做的项目描述：${input.projectGoal}`,
    `期望核心产出：${input.expectedOutcome || "未单独填写"}`,
    collabPref.promptHint,
    "",
    "可选课程模块清单：",
    catalogPromptList,
    "",
    "请返回严格 JSON：",
    `{
  "summary": "2-3句针对该项目的控制面拆解摘要",
  "controlPlaneThesis": "1句说明该项目为何需要用 Coding/Spec/门禁驾驭 AI",
  "confidenceNotice": "1句坦诚提示当前草案边界（明确表示需待主讲人审校确认）",
  "recommendedModules": [
    { "moduleId": "m1", "priority": "core", "reason": "具体依据" }
  ],
  "prerequisiteSkills": ["前置能力1", "前置能力2"],
  "starterSpecOutline": "Markdown格式的初始SPEC要点",
  "starterRulesHint": "2-3条项目开发红线提醒",
  "milestones": [
    { "step": 1, "title": "阶段1标题", "deliverable": "可验收产出" },
    { "step": 2, "title": "阶段2标题", "deliverable": "可验收产出" },
    { "step": 3, "title": "阶段3标题", "deliverable": "可验收产出" }
  ]
}`,
  ].join("\n");

  const aiResult = await checkAndRunGuardedAiCall({
    userId: input.userId,
    endpoint: "/api/proposals/analyze",
    prompt,
    systemInstruction,
    onEmptyFallbackError: "未配置服务端 GEMINI_API_KEY",
    dailyLimitOverride: 25,
  });

  if (!aiResult.ok) {
    const fallbackPkg = analyzeProjectDeterministic({
      title: input.title,
      projectGoal: input.projectGoal,
      backgroundLevel: input.backgroundLevel,
      expectedOutcome: input.expectedOutcome,
      analysisSource: "rule_fallback",
      fallbackReason: aiResult.error,
    });
    return {
      pkg: fallbackPkg,
      analysisSource: "rule_fallback",
      modelUsed: "",
      fallbackReason: aiResult.error,
    };
  }

  try {
    const parsed = JSON.parse(sanitizeJsonTextBlock(aiResult.text)) as Partial<{
      summary: string;
      controlPlaneThesis: string;
      confidenceNotice: string;
      recommendedModules: Array<{
        moduleId?: string;
        priority?: string;
        reason?: string;
      }>;
      prerequisiteSkills: string[];
      starterSpecOutline: string;
      starterRulesHint: string;
      milestones: Array<{ step?: number; title?: string; deliverable?: string }>;
    }>;

    const validRecs = (parsed.recommendedModules || [])
      .filter((r) => r.moduleId && VALID_MODULE_MAP.has(r.moduleId))
      .slice(0, 6)
      .map((r) => {
        const mod = VALID_MODULE_MAP.get(r.moduleId!)!;
        const priority: "core" | "recommended" | "optional" =
          r.priority === "core" || r.priority === "optional" ? r.priority : "recommended";
        return {
          moduleId: mod.id,
          moduleCode: mod.code,
          title: mod.title.replace(/^Module\s+[\w-]+:\s*/i, ""),
          priority,
          reason: (r.reason || "").trim().slice(0, 240) || "由课程图谱与项目目标关联得出",
        };
      });

    if (validRecs.length === 0) {
      throw new Error("AI 输出未匹配有效课程模块");
    }

    const orderMap = new Map(COURSE_MODULES.map((m, idx) => [m.id, idx]));
    validRecs.sort((a, b) => (orderMap.get(a.moduleId) ?? 99) - (orderMap.get(b.moduleId) ?? 99));

    const validMilestones =
      Array.isArray(parsed.milestones) && parsed.milestones.length >= 2
        ? parsed.milestones.slice(0, 4).map((m, i) => ({
            step: i + 1,
            title: (m.title || `阶段 ${i + 1}`).slice(0, 120),
            deliverable: (m.deliverable || "可验证工程产物").slice(0, 220),
          }))
        : baseline.milestones;

    return {
      pkg: {
        summary: (parsed.summary || baseline.summary).slice(0, 600),
        controlPlaneThesis: (parsed.controlPlaneThesis || baseline.controlPlaneThesis).slice(0, 400),
        insufficientDetail: false,
        confidenceNotice:
          (parsed.confidenceNotice || "").trim().slice(0, 400) ||
          `本草案由服务端模型（${aiResult.model}）基于课程 14 模块生成，仅供你在确认送审前预览参考，正式路线需主讲人审校确认。`,
        recommendedModules: validRecs,
        prerequisiteSkills:
          Array.isArray(parsed.prerequisiteSkills) && parsed.prerequisiteSkills.length > 0
            ? parsed.prerequisiteSkills.slice(0, 5).map((s) => String(s).slice(0, 100))
            : baseline.prerequisiteSkills,
        starterSpecOutline: (parsed.starterSpecOutline || baseline.starterSpecOutline).slice(0, 2500),
        starterRulesHint: (parsed.starterRulesHint || baseline.starterRulesHint).slice(0, 1000),
        milestones: validMilestones,
        referenceNoteIds: [],
      },
      analysisSource: "ai_model",
      modelUsed: aiResult.model,
      fallbackReason: "",
    };
  } catch (err) {
    const reason = `AI 结构化解析回退：${err instanceof Error ? err.message : "格式异常"}`;
    const fallbackPkg = analyzeProjectDeterministic({
      title: input.title,
      projectGoal: input.projectGoal,
      backgroundLevel: input.backgroundLevel,
      expectedOutcome: input.expectedOutcome,
      analysisSource: "rule_fallback",
      fallbackReason: reason,
    });
    return {
      pkg: fallbackPkg,
      analysisSource: "rule_fallback",
      modelUsed: "",
      fallbackReason: reason,
    };
  }
}

export async function createOrUpdateAiDraftProposal(
  userId: number,
  input: {
    proposalId?: number;
    title?: string;
    projectGoal: string;
    backgroundLevel: ProjectBackgroundLevel;
    expectedOutcome?: string;
    sourceArticleSlug?: string;
  }
) {
  const allowed = await checkProposalAnalyzeRateLimit(userId, 6);
  if (!allowed) {
    return {
      ok: false as const,
      status: 429,
      error: "项目分析请求过于频繁，请 1 分钟后再试。",
    };
  }

  const goal = input.projectGoal.trim();
  const outcome = (input.expectedOutcome || "").trim();
  if (goal.length < 6 || goal.length > 1500) {
    return {
      ok: false as const,
      status: 400,
      error: "项目描述长度须在 6 到 1500 字之间。",
    };
  }
  if (outcome.length > 600) {
    return {
      ok: false as const,
      status: 400,
      error: "核心卡点或预期产出不能超过 600 字。",
    };
  }

  const resolvedTitle =
    (input.title || "").trim().slice(0, 120) || goal.split(/[。\n!?！？]/)[0].slice(0, 48) || "定制 AI Coding 项目";

  const generated = await generateAiOrFallbackPackage({
    userId,
    title: resolvedTitle,
    projectGoal: goal,
    backgroundLevel: input.backgroundLevel,
    expectedOutcome: outcome,
  });

  if (input.proposalId) {
    const existing = await db
      .select()
      .from(studentProjectProposals)
      .where(
        and(
          eq(studentProjectProposals.id, input.proposalId),
          eq(studentProjectProposals.userId, userId)
        )
      )
      .limit(1);
    if (!existing[0]) {
      return { ok: false as const, status: 404, error: "未找到对应的项目草案。" };
    }
    if (
      existing[0].status !== "ai_draft_ready" &&
      existing[0].status !== "needs_clarification"
    ) {
      return {
        ok: false as const,
        status: 409,
        error: "当前项目已进入老师审校或确认推送状态，不可直接覆写草案。",
      };
    }

    const [updated] = await db
      .update(studentProjectProposals)
      .set({
        title: resolvedTitle,
        projectGoal: goal,
        backgroundLevel: input.backgroundLevel,
        expectedOutcome: outcome,
        analysisSource: generated.analysisSource,
        modelUsed: generated.modelUsed,
        fallbackReason: generated.fallbackReason,
        confidenceNotice: generated.pkg.confidenceNotice,
        draftPackageJson: generated.pkg,
        updatedAt: new Date(),
      })
      .where(eq(studentProjectProposals.id, existing[0].id))
      .returning();

    return { ok: true as const, proposal: updated };
  }

  const [created] = await db
    .insert(studentProjectProposals)
    .values({
      userId,
      title: resolvedTitle,
      projectGoal: goal,
      backgroundLevel: input.backgroundLevel,
      expectedOutcome: outcome,
      sourceArticleSlug: (input.sourceArticleSlug || "").trim().slice(0, 160),
      status: "ai_draft_ready",
      analysisSource: generated.analysisSource,
      modelUsed: generated.modelUsed,
      fallbackReason: generated.fallbackReason,
      confidenceNotice: generated.pkg.confidenceNotice,
      draftPackageJson: generated.pkg,
      confirmedPackageJson: null,
      confirmedVersion: 0,
      clarificationHistoryJson: [],
    })
    .returning();

  return { ok: true as const, proposal: created };
}

export async function submitProposalToTeacherQueue(
  auth: AuthContext,
  proposalId: number,
  input?: {
    title?: string;
    projectGoal?: string;
    expectedOutcome?: string;
    clarificationNote?: string;
  }
) {
  const [existing] = await db
    .select()
    .from(studentProjectProposals)
    .where(
      and(
        eq(studentProjectProposals.id, proposalId),
        eq(studentProjectProposals.userId, auth.user.id)
      )
    )
    .limit(1);

  if (!existing) {
    return { ok: false as const, status: 404, error: "未找到对应项目提案。" };
  }
  if (existing.status !== "ai_draft_ready" && existing.status !== "needs_clarification") {
    return {
      ok: false as const,
      status: 409,
      error: "仅「AI 草案待确认」或「待补充描述」状态可提交给老师审校。",
    };
  }

  const nextTitle = (input?.title ?? existing.title).trim().slice(0, 120) || existing.title;
  const nextGoal = (input?.projectGoal ?? existing.projectGoal).trim();
  const nextOutcome = (input?.expectedOutcome ?? existing.expectedOutcome).trim();
  if (nextGoal.length < 6 || nextGoal.length > 1500) {
    return { ok: false as const, status: 400, error: "项目描述须在 6 到 1500 字之间。" };
  }

  let nextDraftPkg = existing.draftPackageJson;
  let nextSource = existing.analysisSource as ProposalAnalysisSource;
  let nextModel = existing.modelUsed;
  let nextFallback = existing.fallbackReason;

  // Refresh AI/rule draft if learner amended the project goal
  if (nextGoal !== existing.projectGoal || nextOutcome !== existing.expectedOutcome) {
    const regenerated = await generateAiOrFallbackPackage({
      userId: auth.user.id,
      title: nextTitle,
      projectGoal: nextGoal,
      backgroundLevel: (existing.backgroundLevel as ProjectBackgroundLevel) || "beginner",
      expectedOutcome: nextOutcome,
    });
    nextDraftPkg = regenerated.pkg;
    nextSource = regenerated.analysisSource;
    nextModel = regenerated.modelUsed;
    nextFallback = regenerated.fallbackReason;
  }

  const history: ProposalClarificationEntry[] = Array.isArray(existing.clarificationHistoryJson)
    ? [...existing.clarificationHistoryJson]
    : [];
  if (existing.status === "needs_clarification") {
    history.push({
      at: new Date().toISOString(),
      actor: "learner",
      authorName: auth.user.displayName || auth.user.email,
      note:
        (input?.clarificationNote || "").trim() ||
        "已根据老师建议补充或修订项目目标并重新送审。",
      amendedGoalSnapshot: nextGoal.slice(0, 400),
    });
  }

  const [updated] = await db
    .update(studentProjectProposals)
    .set({
      title: nextTitle,
      projectGoal: nextGoal,
      expectedOutcome: nextOutcome,
      status: "submitted_pending_review",
      analysisSource: nextSource,
      modelUsed: nextModel,
      fallbackReason: nextFallback,
      confidenceNotice: nextDraftPkg.confidenceNotice,
      draftPackageJson: nextDraftPkg,
      clarificationHistoryJson: history,
      submittedAt: new Date(),
      learnerUnreadUpdate: false,
      updatedAt: new Date(),
    })
    .where(eq(studentProjectProposals.id, existing.id))
    .returning();

  return { ok: true as const, proposal: updated };
}

export async function withdrawOrDeleteProposal(
  userId: number,
  proposalId: number,
  mode: "withdraw" | "delete"
) {
  const [existing] = await db
    .select()
    .from(studentProjectProposals)
    .where(
      and(
        eq(studentProjectProposals.id, proposalId),
        eq(studentProjectProposals.userId, userId)
      )
    )
    .limit(1);

  if (!existing) {
    return { ok: false as const, status: 404, error: "未找到对应项目提案。" };
  }

  if (mode === "delete") {
    // Detach any workspace or guidance rows safely before hard delete
    await db
      .update(projectWorkspaces)
      .set({ proposalId: null })
      .where(
        and(
          eq(projectWorkspaces.proposalId, proposalId),
          eq(projectWorkspaces.userId, userId)
        )
      );
    await db
      .update(practiceGuidanceRequests)
      .set({ proposalId: null })
      .where(
        and(
          eq(practiceGuidanceRequests.proposalId, proposalId),
          eq(practiceGuidanceRequests.userId, userId)
        )
      );
    await db
      .delete(studentProjectProposals)
      .where(eq(studentProjectProposals.id, proposalId));
    return { ok: true as const, deleted: true };
  }

  const [updated] = await db
    .update(studentProjectProposals)
    .set({
      status: "withdrawn_or_closed",
      withdrawnAt: new Date(),
      learnerUnreadUpdate: false,
      updatedAt: new Date(),
    })
    .where(eq(studentProjectProposals.id, proposalId))
    .returning();

  return { ok: true as const, proposal: updated };
}

export async function listProposalsForUser(userId: number) {
  const [proposals, userWorkspaces] = await Promise.all([
    db
      .select()
      .from(studentProjectProposals)
      .where(eq(studentProjectProposals.userId, userId))
      .orderBy(desc(studentProjectProposals.updatedAt)),
    db
      .select({
        id: projectWorkspaces.id,
        proposalId: projectWorkspaces.proposalId,
        appliedProposalVersion: projectWorkspaces.appliedProposalVersion,
        title: projectWorkspaces.title,
      })
      .from(projectWorkspaces)
      .where(eq(projectWorkspaces.userId, userId)),
  ]);

  const teacherIds = Array.from(
    new Set(proposals.map((p) => p.sourceTeacherId).filter((v): v is number => Boolean(v)))
  );
  const teacherUsers =
    teacherIds.length > 0
      ? await db
          .select({ id: users.id, displayName: users.displayName, email: users.email })
          .from(users)
          .where(inArray(users.id, teacherIds))
      : [];
  const teacherMap = new Map(teacherUsers.map((u) => [u.id, u.displayName || u.email]));

  return proposals.map((p) => {
    const linkedWorkspace = userWorkspaces.find((w) => w.proposalId === p.id) ?? null;
    const hasNewerTeacherVersion = Boolean(
      linkedWorkspace &&
        p.confirmedVersion > 0 &&
        linkedWorkspace.appliedProposalVersion < p.confirmedVersion
    );
    return {
      ...p,
      sourceTeacherName: p.sourceTeacherId ? teacherMap.get(p.sourceTeacherId) || "主讲人团队" : null,
      linkedWorkspace,
      hasNewerTeacherVersion,
    };
  });
}

export async function createWorkspaceFromConfirmedProposal(userId: number, proposalId: number) {
  const [proposal] = await db
    .select()
    .from(studentProjectProposals)
    .where(
      and(
        eq(studentProjectProposals.id, proposalId),
        eq(studentProjectProposals.userId, userId)
      )
    )
    .limit(1);

  if (!proposal) {
    return { ok: false as const, status: 404, error: "未找到对应项目提案。" };
  }
  if (
    (proposal.status !== "confirmed_pushed" && proposal.status !== "in_progress") ||
    !proposal.confirmedPackageJson
  ) {
    return {
      ok: false as const,
      status: 403,
      error: "仅老师确认并推送后的定制方案才能立项创建实操工作区；未经确认的草案不会进入正式工作区。",
    };
  }

  // Never overwrite an already-created workspace for this proposal
  const existingWs = await db
    .select()
    .from(projectWorkspaces)
    .where(
      and(
        eq(projectWorkspaces.userId, userId),
        eq(projectWorkspaces.proposalId, proposal.id)
      )
    )
    .limit(1);

  if (existingWs[0]) {
    return {
      ok: true as const,
      alreadyExisted: true,
      workspace: existingWs[0],
    };
  }

  const pkg = proposal.confirmedPackageJson;
  const specMarkdown = [
    pkg.starterSpecOutline,
    "",
    `## 老师破局指导（v${proposal.confirmedVersion}）`,
    proposal.teacherGuidanceNote || "按既定里程碑分步推进，每步改动先过静态门禁。",
    "",
    "## 确认后学习路线模块",
    ...pkg.recommendedModules.map((m) => `- **${m.moduleCode}** ${m.title}（${m.reason}）`),
  ].join("\n");

  const rulesMarkdown = [
    `# 定制项目红线与控制面约定（v${proposal.confirmedVersion}）`,
    pkg.starterRulesHint,
    "",
    "## 阶段里程碑清单",
    ...pkg.milestones.map((ms) => `- Step ${ms.step}: ${ms.title} — 交付物：${ms.deliverable}`),
  ].join("\n");

  const [createdWs] = await db
    .insert(projectWorkspaces)
    .values({
      userId,
      templateId: null,
      proposalId: proposal.id,
      appliedProposalVersion: proposal.confirmedVersion,
      cohortId: null,
      title: proposal.title,
      repoUrl: "",
      specMarkdown,
      rulesMarkdown,
      handoffMarkdown: `# HANDOFF.md · ${proposal.title}\n\n- 来源提案：#${proposal.id}（教师确认版本 v${proposal.confirmedVersion}）\n- 控制面原则：${pkg.controlPlaneThesis}`,
      firstHourCheckedJson: [],
      lifecycleState: "draft",
    })
    .returning();

  if (proposal.status === "confirmed_pushed") {
    await db
      .update(studentProjectProposals)
      .set({
        status: "in_progress",
        learnerUnreadUpdate: false,
        updatedAt: new Date(),
      })
      .where(eq(studentProjectProposals.id, proposal.id));
  }

  return {
    ok: true as const,
    alreadyExisted: false,
    workspace: createdWs,
  };
}

export async function acknowledgeProposalWorkspaceVersion(userId: number, workspaceId: number) {
  const [ws] = await db
    .select()
    .from(projectWorkspaces)
    .where(and(eq(projectWorkspaces.id, workspaceId), eq(projectWorkspaces.userId, userId)))
    .limit(1);
  if (!ws || !ws.proposalId) {
    return { ok: false as const, status: 404, error: "未找到关联的定制工作区。" };
  }
  const [proposal] = await db
    .select()
    .from(studentProjectProposals)
    .where(and(eq(studentProjectProposals.id, ws.proposalId), eq(studentProjectProposals.userId, userId)))
    .limit(1);
  if (!proposal) {
    return { ok: false as const, status: 404, error: "未找到关联提案。" };
  }

  // Strictly only marks version acknowledged without overwriting user's spec/rules/handoff
  const [updated] = await db
    .update(projectWorkspaces)
    .set({
      appliedProposalVersion: proposal.confirmedVersion,
      updatedAt: new Date(),
    })
    .where(eq(projectWorkspaces.id, ws.id))
    .returning();

  return { ok: true as const, workspace: updated };
}

export async function listProposalsForStaff() {
  const visibleStatuses: ProjectProposalStatus[] = [
    "submitted_pending_review",
    "needs_clarification",
    "confirmed_pushed",
    "in_progress",
    "completed",
  ];
  const rows = await db
    .select()
    .from(studentProjectProposals)
    .where(inArray(studentProjectProposals.status, visibleStatuses))
    .orderBy(desc(studentProjectProposals.updatedAt));

  const userIds = Array.from(
    new Set(
      rows
        .flatMap((r) => [r.userId, r.claimedByUserId, r.sourceTeacherId])
        .filter((v): v is number => Boolean(v))
    )
  );
  const userRows =
    userIds.length > 0
      ? await db
          .select({ id: users.id, displayName: users.displayName, email: users.email })
          .from(users)
          .where(inArray(users.id, userIds))
      : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));

  return rows.map((r) => {
    const learner = userMap.get(r.userId);
    const claimer = r.claimedByUserId ? userMap.get(r.claimedByUserId) : null;
    const confirmer = r.sourceTeacherId ? userMap.get(r.sourceTeacherId) : null;
    return {
      ...r,
      learnerName: learner?.displayName || learner?.email || `学员#${r.userId}`,
      learnerEmail: learner?.email || "",
      claimedByName: claimer ? claimer.displayName || claimer.email : null,
      confirmedByName: confirmer ? confirmer.displayName || confirmer.email : null,
    };
  });
}

export async function claimProposalForStaff(staffAuth: AuthContext, proposalId: number) {
  const [existing] = await db
    .select()
    .from(studentProjectProposals)
    .where(eq(studentProjectProposals.id, proposalId))
    .limit(1);
  if (!existing || existing.status === "ai_draft_ready") {
    return { ok: false as const, status: 404, error: "未找到待审校的项目提案。" };
  }
  const [updated] = await db
    .update(studentProjectProposals)
    .set({
      claimedByUserId: staffAuth.user.id,
      claimedAt: existing.claimedAt || new Date(),
      updatedAt: new Date(),
    })
    .where(eq(studentProjectProposals.id, proposalId))
    .returning();
  return { ok: true as const, proposal: updated };
}

export async function requestProposalClarificationByStaff(
  staffAuth: AuthContext,
  proposalId: number,
  note: string
) {
  const cleaned = note.trim();
  if (cleaned.length < 4 || cleaned.length > 1000) {
    return { ok: false as const, status: 400, error: "退回补充说明须在 4 到 1000 字之间。" };
  }
  const [existing] = await db
    .select()
    .from(studentProjectProposals)
    .where(eq(studentProjectProposals.id, proposalId))
    .limit(1);
  if (!existing || existing.status === "ai_draft_ready") {
    return { ok: false as const, status: 404, error: "未找到待审校提案。" };
  }

  const history: ProposalClarificationEntry[] = Array.isArray(existing.clarificationHistoryJson)
    ? [...existing.clarificationHistoryJson]
    : [];
  history.push({
    at: new Date().toISOString(),
    actor: "teacher",
    authorName: staffAuth.user.displayName || staffAuth.user.email,
    note: cleaned,
  });

  const [updated] = await db
    .update(studentProjectProposals)
    .set({
      status: "needs_clarification",
      claimedByUserId: staffAuth.user.id,
      claimedAt: existing.claimedAt || new Date(),
      clarificationHistoryJson: history,
      learnerUnreadUpdate: true,
      updatedAt: new Date(),
    })
    .where(eq(studentProjectProposals.id, proposalId))
    .returning();

  const [learner] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, existing.userId))
    .limit(1);
  if (learner?.email) {
    await sendNonBlockingStatusEmail({
      toEmail: learner.email,
      subject: `【Coding Everything】您的定制项目「${existing.title}」需要补充说明`,
      heading: "老师审校反馈：请补充项目细节",
      bodyText: `主讲人/助教查看了您的项目《${existing.title}》，给出了以下补充建议：\n\n${cleaned}\n\n请登录工作台「定制项目」页完善后重新送审。`,
    });
  }

  return { ok: true as const, proposal: updated };
}

export async function confirmAndPushProposalByStaff(
  staffAuth: AuthContext,
  proposalId: number,
  input: {
    summary?: string;
    recommendedModuleIds: string[];
    moduleReasons?: Record<string, string>;
    teacherGuidanceNote: string;
    starterSpecOutline?: string;
    starterRulesHint?: string;
    milestones?: Array<{ step: number; title: string; deliverable: string }>;
  }
) {
  const [existing] = await db
    .select()
    .from(studentProjectProposals)
    .where(eq(studentProjectProposals.id, proposalId))
    .limit(1);
  if (!existing || existing.status === "ai_draft_ready") {
    return { ok: false as const, status: 404, error: "未找到可确认推送的学员项目提案。" };
  }
  if (existing.status === "withdrawn_or_closed") {
    return { ok: false as const, status: 409, error: "学员已撤回或关闭该提案，无法推送。" };
  }

  const validIds = Array.from(
    new Set(input.recommendedModuleIds.filter((id) => VALID_MODULE_MAP.has(id)))
  );
  if (validIds.length === 0) {
    return { ok: false as const, status: 400, error: "请至少保留 1 个有效课程模块再确认推送。" };
  }

  const basePkg = existing.confirmedPackageJson || existing.draftPackageJson;
  const existingReasonMap = new Map(
    basePkg.recommendedModules.map((m) => [m.moduleId, m.reason])
  );
  const orderMap = new Map(COURSE_MODULES.map((m, idx) => [m.id, idx]));
  validIds.sort((a, b) => (orderMap.get(a) ?? 99) - (orderMap.get(b) ?? 99));

  const confirmedModules = validIds.map((id, idx) => {
    const mod = VALID_MODULE_MAP.get(id)!;
    const customReason = input.moduleReasons?.[id]?.trim();
    return {
      moduleId: mod.id,
      moduleCode: mod.code,
      title: mod.title.replace(/^Module\s+[\w-]+:\s*/i, ""),
      priority: idx < 2 ? ("core" as const) : ("recommended" as const),
      reason:
        customReason ||
        existingReasonMap.get(id) ||
        `老师确认纳入项目路径（${mod.code}）`,
    };
  });

  const nextVersion = (existing.confirmedVersion || 0) + 1;
  const confirmedPkg: ProjectKnowledgePackagePayload = {
    ...basePkg,
    summary: (input.summary || basePkg.summary).trim().slice(0, 800),
    insufficientDetail: false,
    confidenceNotice: `本方案已由主讲人团队于 ${new Date().toISOString().slice(0, 10)} 审校确认并推送（版本 v${nextVersion}）。`,
    recommendedModules: confirmedModules,
    starterSpecOutline: (input.starterSpecOutline || basePkg.starterSpecOutline).slice(0, 3000),
    starterRulesHint: (input.starterRulesHint || basePkg.starterRulesHint).slice(0, 1200),
    milestones:
      Array.isArray(input.milestones) && input.milestones.length > 0
        ? input.milestones.slice(0, 5)
        : basePkg.milestones,
  };

  const nextStatus: ProjectProposalStatus =
    existing.status === "in_progress" ? "in_progress" : "confirmed_pushed";

  const [updated] = await db
    .update(studentProjectProposals)
    .set({
      status: nextStatus,
      confirmedPackageJson: confirmedPkg,
      confirmedVersion: nextVersion,
      teacherGuidanceNote: input.teacherGuidanceNote.trim().slice(0, 2000),
      sourceTeacherId: staffAuth.user.id,
      claimedByUserId: existing.claimedByUserId || staffAuth.user.id,
      claimedAt: existing.claimedAt || new Date(),
      confirmedAt: existing.confirmedAt || new Date(),
      learnerUnreadUpdate: true,
      updatedAt: new Date(),
    })
    .where(eq(studentProjectProposals.id, existing.id))
    .returning();

  const [learner] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, existing.userId))
    .limit(1);
  if (learner?.email) {
    await sendNonBlockingStatusEmail({
      toEmail: learner.email,
      subject: `【Coding Everything】您的项目「${existing.title}」已获老师确认并推送 (v${nextVersion})`,
      heading: "定制项目知识包已送达您的账户",
      bodyText: `主讲人已审校并确认您的项目《${existing.title}》（版本 v${nextVersion}）。\n\n破局建议：${input.teacherGuidanceNote.trim().slice(0, 300) || "请前往工作台查看完整学习路径并启动实操工作区。"}\n\n注：如您已在实操工作区编写代码与 Spec，系统不会覆写您原有工作区内容，仅在顶部提供新版本对比参考。`,
    });
  }

  return { ok: true as const, proposal: updated };
}

// ---------- Phase 1 Async Guidance Requests (Single-turn Q&A with cap) ----------

export function evaluateGuidanceQuotaPolicy(input: {
  accessTier: string;
  guidanceMode?: PracticeGuidanceMode;
  nonCancelledTotal: number;
  nonCancelledLast30Days: number;
}): { allowed: true } | { allowed: false; status: 403 | 429; error: string } {
  const mode: PracticeGuidanceMode = input.guidanceMode || "async_review";
  const isCohortOrStaff =
    input.accessTier === "staff" ||
    input.accessTier === "cohort_mentored" ||
    input.accessTier === "enterprise_training";
  const isSelfPaid =
    input.accessTier === "single_course" || input.accessTier === "self_paced";

  if (mode === "live_1on1") {
    if (!isCohortOrStaff) {
      return {
        allowed: false,
        status: 403,
        error:
          "「1 对 1 连线预约」仅向小班实战营或企业内训学员开放；当前账号请使用异步文字点评，或升级实战营。",
      };
    }
    if (input.nonCancelledLast30Days >= 2) {
      return {
        allowed: false,
        status: 429,
        error: "每 30 天最多预约 2 次 1 对 1 连线，避免排队拥堵；已有问题可优先使用异步点评。",
      };
    }
    return { allowed: true };
  }

  if (mode === "milestone_gate") {
    if (!isCohortOrStaff && !isSelfPaid) {
      return {
        allowed: false,
        status: 403,
        error:
          "「关键里程碑审校」需先开通单课、自主学习卡或实战营；免费体验账号请先使用异步文字点评。",
      };
    }
    const maxPer30Days = isCohortOrStaff ? 12 : 4;
    if (input.nonCancelledLast30Days >= maxPer30Days) {
      return {
        allowed: false,
        status: 429,
        error: `当前学习方案每 30 天最多提交 ${maxPer30Days} 次关键里程碑审校，请先消化已批复项再提交。`,
      };
    }
    return { allowed: true };
  }

  if (isCohortOrStaff) {
    return { allowed: true };
  }
  if (isSelfPaid) {
    if (input.nonCancelledLast30Days >= 12) {
      return {
        allowed: false,
        status: 429,
        error: "当前自主学习方案每 30 天最多可提交 12 次异步指导请求，请先整理已批复内容后再提交。",
      };
    }
    return { allowed: true };
  }
  if (input.nonCancelledTotal >= 2) {
    return {
      allowed: false,
      status: 403,
      error: "免费体验账号最多可提交 2 次异步文字指导；开通自主学习卡或实战营可获取更高指导配额。",
    };
  }
  return { allowed: true };
}

export async function createAsyncGuidanceRequest(
  userId: number,
  input: {
    proposalId?: number | null;
    workspaceId?: number | null;
    moduleId?: string;
    guidanceMode?: PracticeGuidanceMode;
    parentRequestId?: number | null;
    title: string;
    blockerQuestion: string;
    learnerAttempt?: string;
    contextSnapshot?: string;
  },
  accessTier = "free"
) {
  const mode: PracticeGuidanceMode = input.guidanceMode || "async_review";

  const blocker = input.blockerQuestion.trim();
  const title = input.title.trim().slice(0, 140);
  if (title.length < 3 || blocker.length < 8 || blocker.length > 1500) {
    return {
      ok: false as const,
      status: 400,
      error: "请填写清晰的指导主题（至少 3 字）与具体卡点描述（8–1500 字）。",
    };
  }

  const cleanSnapshot = (input.contextSnapshot || "").trim();
  const cleanAttempt = (input.learnerAttempt || "").trim();
  if (mode === "milestone_gate" && cleanSnapshot.length < 8 && cleanAttempt.length < 8) {
    return {
      ok: false as const,
      status: 400,
      error: "申请关键里程碑审校时，请填写验收产物说明或测试输出结果（至少 8 字）。",
    };
  }
  if (mode === "live_1on1" && cleanSnapshot.length < 8) {
    return {
      ok: false as const,
      status: 400,
      error: "预约 1 对 1 连线时，请填写至少 2 个备选北京时间时段与连线准备说明（至少 8 字）。",
    };
  }

  if (input.proposalId) {
    const [prop] = await db
      .select({ id: studentProjectProposals.id })
      .from(studentProjectProposals)
      .where(
        and(
          eq(studentProjectProposals.id, input.proposalId),
          eq(studentProjectProposals.userId, userId)
        )
      )
      .limit(1);
    if (!prop) {
      return { ok: false as const, status: 404, error: "关联的项目提案不存在或无权访问。" };
    }
  }

  if (input.workspaceId) {
    const [ws] = await db
      .select({ id: projectWorkspaces.id })
      .from(projectWorkspaces)
      .where(
        and(
          eq(projectWorkspaces.id, input.workspaceId),
          eq(projectWorkspaces.userId, userId)
        )
      )
      .limit(1);
    if (!ws) {
      return { ok: false as const, status: 404, error: "关联的实操工作区不存在或无权访问。" };
    }
  }

  if (input.parentRequestId) {
    const [parent] = await db
      .select({ id: practiceGuidanceRequests.id, status: practiceGuidanceRequests.status })
      .from(practiceGuidanceRequests)
      .where(
        and(
          eq(practiceGuidanceRequests.id, input.parentRequestId),
          eq(practiceGuidanceRequests.userId, userId)
        )
      )
      .limit(1);
    if (!parent || parent.status !== "completed") {
      return {
        ok: false as const,
        status: 400,
        error: "仅已完成（一问一答结单）的指导记录可作为新指导请求的延续参考。",
      };
    }
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [[totalRow], [recentRow]] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(practiceGuidanceRequests)
      .where(
        and(
          eq(practiceGuidanceRequests.userId, userId),
          eq(practiceGuidanceRequests.guidanceMode, mode),
          ne(practiceGuidanceRequests.status, "cancelled")
        )
      ),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(practiceGuidanceRequests)
      .where(
        and(
          eq(practiceGuidanceRequests.userId, userId),
          eq(practiceGuidanceRequests.guidanceMode, mode),
          ne(practiceGuidanceRequests.status, "cancelled"),
          gte(practiceGuidanceRequests.createdAt, thirtyDaysAgo)
        )
      ),
  ]);

  const quotaCheck = evaluateGuidanceQuotaPolicy({
    accessTier,
    guidanceMode: mode,
    nonCancelledTotal: totalRow?.count ?? 0,
    nonCancelledLast30Days: recentRow?.count ?? 0,
  });
  if (quotaCheck.allowed === false) {
    return {
      ok: false as const,
      status: quotaCheck.status,
      error: quotaCheck.error,
    };
  }

  // Enforce max 2 concurrent active (pending / in_review) guidance requests per project scope
  const activeScopeCondition = input.proposalId
    ? eq(practiceGuidanceRequests.proposalId, input.proposalId)
    : input.workspaceId
    ? eq(practiceGuidanceRequests.workspaceId, input.workspaceId)
    : eq(practiceGuidanceRequests.moduleId, input.moduleId || "m1");

  const [{ activeCount }] = await db
    .select({ activeCount: sql<number>`count(*)::int` })
    .from(practiceGuidanceRequests)
    .where(
      and(
        eq(practiceGuidanceRequests.userId, userId),
        activeScopeCondition,
        inArray(practiceGuidanceRequests.status, ["pending", "in_review"])
      )
    );

  if (activeCount >= 2) {
    return {
      ok: false as const,
      status: 429,
      error:
        "同一项目同时最多保留 2 条待处理异步指导请求，避免排队拥堵；请先等待老师批复或取消旧请求后再提交。",
    };
  }

  const resolvedModuleId =
    input.moduleId && VALID_MODULE_MAP.has(input.moduleId) ? input.moduleId : "m1";

  const [created] = await db
    .insert(practiceGuidanceRequests)
    .values({
      userId,
      proposalId: input.proposalId ?? null,
      workspaceId: input.workspaceId ?? null,
      moduleId: resolvedModuleId,
      guidanceMode: mode,
      parentRequestId: input.parentRequestId ?? null,
      title,
      blockerQuestion: blocker,
      learnerAttempt: cleanAttempt.slice(0, 1500),
      contextSnapshot: cleanSnapshot.slice(0, 2000),
      status: "pending",
    })
    .returning();

  return { ok: true as const, request: created };
}

export async function updateUserGuidanceRequest(
  userId: number,
  requestId: number,
  action: "append" | "cancel",
  extraAttempt?: string
) {
  const [existing] = await db
    .select()
    .from(practiceGuidanceRequests)
    .where(
      and(
        eq(practiceGuidanceRequests.id, requestId),
        eq(practiceGuidanceRequests.userId, userId)
      )
    )
    .limit(1);

  if (!existing) {
    return { ok: false as const, status: 404, error: "未找到对应的指导请求。" };
  }
  if (existing.status !== "pending" && existing.status !== "in_review") {
    return {
      ok: false as const,
      status: 409,
      error: "该请求已结单或已取消，如需继续提问请点击「基于此回复发起新指导请求」。",
    };
  }

  if (action === "cancel") {
    const [updated] = await db
      .update(practiceGuidanceRequests)
      .set({
        status: "cancelled",
        learnerUnreadReply: false,
        updatedAt: new Date(),
      })
      .where(eq(practiceGuidanceRequests.id, requestId))
      .returning();
    return { ok: true as const, request: updated };
  }

  const addition = (extraAttempt || "").trim();
  if (addition.length < 3) {
    return { ok: false as const, status: 400, error: "补充说明至少填写 3 个字符。" };
  }
  const mergedAttempt = [
    existing.learnerAttempt,
    `[学员补充 ${new Date().toISOString().slice(0, 16)}]\n${addition}`,
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 2500);

  const [updated] = await db
    .update(practiceGuidanceRequests)
    .set({
      learnerAttempt: mergedAttempt,
      updatedAt: new Date(),
    })
    .where(eq(practiceGuidanceRequests.id, requestId))
    .returning();

  return { ok: true as const, request: updated };
}

export async function listUserGuidanceRequests(userId: number) {
  const rows = await db
    .select()
    .from(practiceGuidanceRequests)
    .where(eq(practiceGuidanceRequests.userId, userId))
    .orderBy(desc(practiceGuidanceRequests.updatedAt));

  const responderIds = Array.from(
    new Set(rows.map((r) => r.responderUserId).filter((v): v is number => Boolean(v)))
  );
  const responderUsers =
    responderIds.length > 0
      ? await db
          .select({ id: users.id, displayName: users.displayName, email: users.email })
          .from(users)
          .where(inArray(users.id, responderIds))
      : [];
  const responderMap = new Map(responderUsers.map((u) => [u.id, u.displayName || u.email]));

  return rows.map((r) => ({
    ...r,
    responderName: r.responderUserId ? responderMap.get(r.responderUserId) || "导师" : null,
  }));
}

export async function listGuidanceRequestsForStaff() {
  const rows = await db
    .select()
    .from(practiceGuidanceRequests)
    .orderBy(desc(practiceGuidanceRequests.updatedAt));

  const userIds = Array.from(
    new Set(
      rows
        .flatMap((r) => [r.userId, r.claimedByUserId, r.responderUserId])
        .filter((v): v is number => Boolean(v))
    )
  );
  const userRows =
    userIds.length > 0
      ? await db
          .select({ id: users.id, displayName: users.displayName, email: users.email })
          .from(users)
          .where(inArray(users.id, userIds))
      : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));

  return rows.map((r) => {
    const learner = userMap.get(r.userId);
    const claimer = r.claimedByUserId ? userMap.get(r.claimedByUserId) : null;
    const responder = r.responderUserId ? userMap.get(r.responderUserId) : null;
    return {
      ...r,
      learnerName: learner?.displayName || learner?.email || `学员#${r.userId}`,
      learnerEmail: learner?.email || "",
      claimedByName: claimer ? claimer.displayName || claimer.email : null,
      responderName: responder ? responder.displayName || responder.email : null,
    };
  });
}

export async function claimGuidanceRequestForStaff(staffAuth: AuthContext, requestId: number) {
  const [existing] = await db
    .select()
    .from(practiceGuidanceRequests)
    .where(eq(practiceGuidanceRequests.id, requestId))
    .limit(1);
  if (!existing) {
    return { ok: false as const, status: 404, error: "未找到指导请求。" };
  }
  if (existing.status === "cancelled" || existing.status === "completed") {
    return { ok: false as const, status: 409, error: "该请求已取消或已结单。" };
  }
  const [updated] = await db
    .update(practiceGuidanceRequests)
    .set({
      claimedByUserId: staffAuth.user.id,
      claimedAt: existing.claimedAt || new Date(),
      status: "in_review",
      updatedAt: new Date(),
    })
    .where(eq(practiceGuidanceRequests.id, requestId))
    .returning();
  return { ok: true as const, request: updated };
}

export async function replyAndCompleteGuidanceByStaff(
  staffAuth: AuthContext,
  requestId: number,
  replyMarkdown: string
) {
  const reply = replyMarkdown.trim();
  if (reply.length < 6 || reply.length > 4000) {
    return { ok: false as const, status: 400, error: "指导批复内容须在 6 到 4000 字之间。" };
  }

  const [existing] = await db
    .select()
    .from(practiceGuidanceRequests)
    .where(eq(practiceGuidanceRequests.id, requestId))
    .limit(1);
  if (!existing) {
    return { ok: false as const, status: 404, error: "未找到指导请求。" };
  }
  if (existing.status === "cancelled") {
    return { ok: false as const, status: 409, error: "学员已取消该请求，无需批复。" };
  }

  const now = new Date();
  const [updated] = await db
    .update(practiceGuidanceRequests)
    .set({
      teacherReplyMarkdown: reply,
      responderUserId: staffAuth.user.id,
      claimedByUserId: existing.claimedByUserId || staffAuth.user.id,
      claimedAt: existing.claimedAt || now,
      firstRespondedAt: existing.firstRespondedAt || now,
      status: "completed",
      learnerUnreadReply: true,
      updatedAt: now,
    })
    .where(eq(practiceGuidanceRequests.id, requestId))
    .returning();

  const [learner] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, existing.userId))
    .limit(1);
  if (learner?.email) {
    const modeTitle =
      existing.guidanceMode === "milestone_gate"
        ? "关键里程碑审校"
        : existing.guidanceMode === "live_1on1"
        ? "1 对 1 连线预约"
        : "异步指导";
    const headingText =
      existing.guidanceMode === "milestone_gate"
        ? "老师已完成关键里程碑审校"
        : existing.guidanceMode === "live_1on1"
        ? "老师已确认 1 对 1 连线预约反馈"
        : "老师已完成异步指导文字点评";
    await sendNonBlockingStatusEmail({
      toEmail: learner.email,
      subject: `【Coding Everything】您的${modeTitle}「${existing.title}」已获老师批复`,
      heading: headingText,
      bodyText: `您的${modeTitle}请求《${existing.title}》已有老师批复并结单。\n\n批复摘要：${reply.slice(0, 320)}\n\n请前往工作台「定制项目与实操指导」查看完整批复，支持一键存回个人知识库或基于此回复发起新请求。`,
    });
  }

  return { ok: true as const, request: updated };
}

export async function getUserUnreadCustomAlerts(userId: number) {
  const [proposalCountRows, guidanceCountRows] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(studentProjectProposals)
      .where(
        and(
          eq(studentProjectProposals.userId, userId),
          eq(studentProjectProposals.learnerUnreadUpdate, true)
        )
      ),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(practiceGuidanceRequests)
      .where(
        and(
          eq(practiceGuidanceRequests.userId, userId),
          eq(practiceGuidanceRequests.learnerUnreadReply, true)
        )
      ),
  ]);

  const unreadProposals = proposalCountRows[0]?.count ?? 0;
  const unreadGuidanceReplies = guidanceCountRows[0]?.count ?? 0;
  return {
    unreadProposals,
    unreadGuidanceReplies,
    totalUnread: unreadProposals + unreadGuidanceReplies,
  };
}

export async function markUserCustomAlertsRead(userId: number) {
  await Promise.all([
    db
      .update(studentProjectProposals)
      .set({ learnerUnreadUpdate: false })
      .where(
        and(
          eq(studentProjectProposals.userId, userId),
          eq(studentProjectProposals.learnerUnreadUpdate, true)
        )
      ),
    db
      .update(practiceGuidanceRequests)
      .set({ learnerUnreadReply: false })
      .where(
        and(
          eq(practiceGuidanceRequests.userId, userId),
          eq(practiceGuidanceRequests.learnerUnreadReply, true)
        )
      ),
  ]);
  return { ok: true as const };
}

export interface StaffCustomCapacitySummary {
  proposalMetrics: {
    totalDraftsAndProposals: number;
    aiDraftOnlyCount: number;
    submittedCount: number;
    pendingReviewCount: number;
    needsClarificationCount: number;
    confirmedOrInProgressCount: number;
    withdrawnCount: number;
    draftToSubmitRate: number;
    clarificationOrWithdrawRate: number;
    avgReviewLatencyMinutes: number | null;
  };
  guidanceMetrics: {
    totalRequests: number;
    activeQueueCount: number;
    completedCount: number;
    cancelledCount: number;
    cancelRate: number;
    avgResponseLatencyMinutes: number | null;
  };
  phaseReadiness: {
    phase1Status: "open";
    phase2Ready: boolean;
    phase3Ready: boolean;
    statusLabel: string;
  };
}

export function computeCustomCapacitySummary(
  proposals: Array<{
    status: string;
    submittedAt: Date | string | null;
    confirmedAt: Date | string | null;
  }>,
  guidanceRows: Array<{
    status: string;
    createdAt: Date | string;
    firstRespondedAt: Date | string | null;
  }>
): StaffCustomCapacitySummary {
  const totalDraftsAndProposals = proposals.length;
  const aiDraftOnlyCount = proposals.filter((p) => p.status === "ai_draft_ready").length;
  const submittedProposals = proposals.filter(
    (p) => Boolean(p.submittedAt) || p.status !== "ai_draft_ready"
  );
  const submittedCount = submittedProposals.length;
  const pendingReviewCount = proposals.filter((p) => p.status === "submitted_pending_review").length;
  const needsClarificationCount = proposals.filter((p) => p.status === "needs_clarification").length;
  const confirmedOrInProgressCount = proposals.filter(
    (p) => p.status === "confirmed_pushed" || p.status === "in_progress" || p.status === "completed"
  ).length;
  const withdrawnCount = proposals.filter((p) => p.status === "withdrawn_or_closed").length;

  const reviewLatenciesMin = proposals
    .map((p) => {
      if (!p.submittedAt || !p.confirmedAt) return null;
      const diffMs = new Date(p.confirmedAt).getTime() - new Date(p.submittedAt).getTime();
      return diffMs >= 0 ? diffMs / 60_000 : null;
    })
    .filter((v): v is number => v !== null);

  const avgReviewLatencyMinutes =
    reviewLatenciesMin.length > 0
      ? Math.round(reviewLatenciesMin.reduce((a, b) => a + b, 0) / reviewLatenciesMin.length)
      : null;

  const totalRequests = guidanceRows.length;
  const activeQueueCount = guidanceRows.filter(
    (g) => g.status === "pending" || g.status === "in_review"
  ).length;
  const completedCount = guidanceRows.filter((g) => g.status === "completed").length;
  const cancelledCount = guidanceRows.filter((g) => g.status === "cancelled").length;

  const responseLatenciesMin = guidanceRows
    .map((g) => {
      if (!g.firstRespondedAt) return null;
      const diffMs = new Date(g.firstRespondedAt).getTime() - new Date(g.createdAt).getTime();
      return diffMs >= 0 ? diffMs / 60_000 : null;
    })
    .filter((v): v is number => v !== null);

  const avgResponseLatencyMinutes =
    responseLatenciesMin.length > 0
      ? Math.round(responseLatenciesMin.reduce((a, b) => a + b, 0) / responseLatenciesMin.length)
      : null;

  const phase2Ready =
    activeQueueCount <= 5 &&
    pendingReviewCount <= 8 &&
    (avgResponseLatencyMinutes === null || avgResponseLatencyMinutes <= 720);
  const phase3Ready = phase2Ready && completedCount >= 10;

  const statusLabel = !phase2Ready
    ? "队列负载偏高：优先消化当前待审提案与一期异步点评队列"
    : phase3Ready
    ? "容量健康且已有充分批复样本：可评估开放二期里程碑审校与三期 1 对 1 预约"
    : "一期履约健康：持续观测批复耗时与撤回率，暂保持二/三期按计划排队";

  return {
    proposalMetrics: {
      totalDraftsAndProposals,
      aiDraftOnlyCount,
      submittedCount,
      pendingReviewCount,
      needsClarificationCount,
      confirmedOrInProgressCount,
      withdrawnCount,
      draftToSubmitRate:
        totalDraftsAndProposals > 0
          ? Math.round((submittedCount / totalDraftsAndProposals) * 100)
          : 0,
      clarificationOrWithdrawRate:
        submittedCount > 0
          ? Math.round(((needsClarificationCount + withdrawnCount) / submittedCount) * 100)
          : 0,
      avgReviewLatencyMinutes,
    },
    guidanceMetrics: {
      totalRequests,
      activeQueueCount,
      completedCount,
      cancelledCount,
      cancelRate: totalRequests > 0 ? Math.round((cancelledCount / totalRequests) * 100) : 0,
      avgResponseLatencyMinutes,
    },
    phaseReadiness: {
      phase1Status: "open",
      phase2Ready,
      phase3Ready,
      statusLabel,
    },
  };
}

export async function getStaffCustomCapacitySummary(): Promise<StaffCustomCapacitySummary> {
  const [proposalRows, guidanceRows] = await Promise.all([
    db
      .select({
        status: studentProjectProposals.status,
        submittedAt: studentProjectProposals.submittedAt,
        confirmedAt: studentProjectProposals.confirmedAt,
      })
      .from(studentProjectProposals),
    db
      .select({
        status: practiceGuidanceRequests.status,
        createdAt: practiceGuidanceRequests.createdAt,
        firstRespondedAt: practiceGuidanceRequests.firstRespondedAt,
      })
      .from(practiceGuidanceRequests),
  ]);

  return computeCustomCapacitySummary(proposalRows, guidanceRows);
}

