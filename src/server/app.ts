import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response } from "express";
import { put } from "@vercel/blob";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, PostgresConfigError } from "../db/index.ts";
import {
  cohortEnrollments,
  cohortInstructors,
  cohortMilestones,
  cohorts,
  customKbEntries,
  entitlements,
  leadInquiries,
  orders,
  prices,
  products,
  redeemCodes,
  trackAssessmentGates,
  unitProgress,
  userRoles,
  users,
} from "../db/schema.ts";
import { COURSE_SKILLS as PRIVATE_COURSE_SKILLS, type SkillId } from "./data/privateSkills.ts";
import {
  type AuthedRequest,
  claimFirstAdmin,
  findUserByEmail,
  getAdminBootstrapUiState,
  hasActiveCourseEntitlement,
  hasAnyAdmin,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from "./auth.ts";
import { resolveUserEntitlementSnapshot } from "./services/entitlementService.ts";
import { getRequestAccessPolicy } from "./middleware/accessPolicy.ts";
import { sendJsonWithEtag } from "./middleware/httpCache.ts";
import { checkAndRunGuardedAiCall } from "./services/aiService.ts";
import {
  requestEmailOtp,
  verifyEmailOtpAndLogin,
} from "./services/emailOtpService.ts";
import {
  requestPhoneOtp,
  verifyPhoneOtpAndLogin,
} from "./services/phoneOtpService.ts";
import {
  adminCancelOrder,
  adminConfirmOrderPayment,
  adminCreateRedeemCode,
  adminGrantEntitlement,
  adminRevokeEntitlement,
  createPendingOrder,
  formatBillingIntervalLabel,
  getPublicCatalogProducts,
  getUserBillingHistory,
  processPaymentWebhookEvent,
  redeemActivationCode,
  verifyWebhookSignature,
} from "./services/billingService.ts";
import { ensureCatalogSeeded } from "./services/catalogSeed.ts";
import { getBlobReadWriteToken } from "./config/blob.ts";
import { securityHeaders } from "./middleware/securityHeaders.ts";
import { healthRouter } from "./routes/health.ts";
import { blueprintsRouter } from "./routes/blueprints.ts";
import { mcpRouter } from "./routes/mcp.ts";
import {
  assignInstructorToCohort,
  createOrResubmitLearnerWork,
  getInstructorCockpitData,
  getLearnerCohortView,
  reviewCohortSubmission,
} from "./services/cohortService.ts";
import {
  CURRICULUM_VERSION,
  buildFullCourseInstructorHandbookMarkdown,
  buildInstructorLessonPlanMarkdown,
  canViewInstructorMaterials,
  getAuthorizedModuleDetail,
  getPublicCurriculumOverview,
  getSanitizedModuleQuiz,
  getUserWorkspaceCloudState,
  gradeAndRecordQuizAttempt,
  gradePreviewM1Quiz,
  gradePreviewSkillDiagnostic,
  gradeSingleQuizQuestion,
  gradeSkillDiagnosticAndGrant,
  isFreeTrialModule,
} from "./services/curriculumService.ts";
import { getUserEvalRuns, runAndPersistEval } from "./services/evalRunnerService.ts";
import {
  getUserExamSessions,
  startExamSession,
  submitExamStepAnswer,
} from "./services/examService.ts";
import {
  buildProjectArchiveMarkdown,
  createProjectWorkspace,
  generateInstructorAiPrereview,
  getAdminPilotMetrics,
  getPublicProjectTemplates,
  getUserProjectWorkspaces,
  updateProjectWorkspace,
} from "./services/projectService.ts";
import {
  recordStaticAuditRun,
  runDeterministicStaticAudit,
} from "./services/staticAuditService.ts";
import { askCourseGroundedTutor } from "./services/tutorService.ts";
import { loginWithPassword, registerWithPassword } from "./services/passwordAuthService.ts";
import {
  CASE_STUDY_RECORDS,
  CORE_TEACHING_FLOW_STEPS,
  DESIGN_PATTERN_LINES,
  PATTERN_REFLECTION_QUESTIONS,
} from "../data/caseStudies.ts";
import {
  analyzeDiagnosticAssessmentWithAi,
  createDiagnosticAssessment,
  deleteDiagnosticAssessment,
  listApprovedPublicPortfolioHighlights,
  listInstructorConsentedDiagnostics,
  listUserDiagnosticAssessments,
  listUserPortfolioConsents,
  confirmQuestionMastery,
  recordQuestionReassessment,
  updateDiagnosticConsent,
  upsertPortfolioConsent,
} from "./services/diagnosisService.ts";
import { caseShowcaseConsents } from "../db/schema.ts";
import {
  getActiveClassroomSession,
  getClassroomLiveTelemetry,
  getThreeStateProgressForUser,
  getUserStageProgressReport,
  recordParticipationEvent,
  requestGroundedPhaseHint,
  submitLearnerPhaseCheckin,
  upsertLiveClassroomSession,
} from "./services/classroomService.ts";
import {
  auditBlogSeoAndGeo,
  parseImportedBlogBundle,
  parseMarkdownWithFrontmatter,
} from "../data/blogSeoAndImport.ts";
import {
  buildBlogPostMarkdownTwin,
  buildBlogPostServerHtml,
  buildJsonFeed,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapXml,
  createBlogComment,
  deleteBlogPostFromDb,
  enrichBlogSeoGeoWithAi,
  getAllBlogPostsMerged,
  getBlogAuthorProfile,
  getMergedBlogPostDetailForViewer,
  importBlogPostFromExternalUrl,
  ingestKbCandidateFromUrl,
  listCommentsForPost,
  listKbCandidates,
  listMergedBlogPostsForViewer,
  listRecentBlogCommentsForStaff,
  reviewKbCandidate,
  setBlogCommentModerationStatus,
  upsertBlogPostToDb,
} from "./services/blogService.ts";
import { evaluateEnterpriseSeoAeoGeo } from "../data/seoAeoGeoAuditor.ts";
import { BLOG_PACKS } from "../data/blogPacks.ts";
import {
  exportOntologyMdcRulesMcp,
  getBlogMcpToolsManifest,
  getConceptBoundariesMcp,
  getFailureScenariosMcp,
  queryPublishedBlogKnowledge,
} from "./services/blogMcpService.ts";
import {
  BLOG_EVENT_TYPES,
  exportBlogSubscribersCsv,
  listBlogEventAggregates,
  recordBlogEvent,
  unsubscribeBlogByToken,
  upsertBlogSubscriber,
  type BlogSubscriberFrequency,
} from "./services/blogEngagementService.ts";
import {
  AskBlogOntologyInputSchema,
  askBlogOntology,
  askBlogOntologyStream,
  consumeOntologyAskQuota,
} from "./services/blogOntologyAiService.ts";
import {
  buildBlogActorJson,
  buildBlogNoteJson,
  buildBlogOutboxJson,
  buildWebfingerResource,
  handleActivityPubInboxPayload,
} from "./services/activityPubService.ts";
import { checkSimpleRateLimit, getRequestRateLimitKey } from "./utils/simpleRateLimit.ts";
import { enforceAxEndpointPolicy } from "./middleware/axAccessPolicy.ts";
import {
  applyVaultProposal,
  batchImportUserVaultItems,
  deleteUserVaultItem,
  dismissVaultProposal,
  exportUserVaultBundle,
  generateVaultOrganizerProposals,
  getTeacherKbUsageStats,
  listUserVaultItems,
  listUserVaultProposals,
  resolveVaultSourceUpdate,
  revertVaultProposal,
  updateUserVaultItem,
  upsertUserVaultItem,
} from "./services/vaultService.ts";
import {
  acknowledgeProposalWorkspaceVersion,
  claimGuidanceRequestForStaff,
  claimProposalForStaff,
  confirmAndPushProposalByStaff,
  createAsyncGuidanceRequest,
  createOrUpdateAiDraftProposal,
  createWorkspaceFromConfirmedProposal,
  getStaffCustomCapacitySummary,
  getUserUnreadCustomAlerts,
  listGuidanceRequestsForStaff,
  listProposalsForStaff,
  listProposalsForUser,
  listUserGuidanceRequests,
  markUserCustomAlertsRead,
  replyAndCompleteGuidanceByStaff,
  requestProposalClarificationByStaff,
  submitProposalToTeacherQueue,
  updateUserGuidanceRequest,
  withdrawOrDeleteProposal,
} from "./services/projectCustomService.ts";
import {
  M1_LIVING_COURSEWARE_PUBLIC,
  runM1KernelTddInvariants,
} from "../data/livingCourseware.ts";
import {
  COGNITIVE_DEBT_HIGH_RISK_THRESHOLD,
  getInstructorCognitiveFogOverview,
  getLearnerLivingStateBundle,
  recordSamplingStepAndEvaluateIaif,
  submitComprehensionGateAssessment,
  submitDelayedRetrievalAssessment,
  submitFeynmanDebugCalibration,
  submitPriorProbeAssessment,
  updateLearnerEpistemicProfile,
} from "./services/bayesianEngine.ts";
import {
  commitLecturePrior,
  exportLectureArtifactForViewer,
  getAuthorizedLectureMd,
  ingestBookIndexEntry,
  listAndSeedEvidencePatches,
  markBookTombstoneAndScanImpact,
  recordGithubActionsAttestation,
  recordLocalIdeTrace,
  saveLearnerLectureNote,
  upgradeCohortBundlePin,
  verifyLectureParsonsSubmission,
} from "./services/lectureMdService.ts";

import {
  getAllPublicTrackSyllabi,
  resolveCertificationState,
  TrackIdSchema,
} from "../lib/contracts/trackSyllabus.ts";
import { loadInternalInstructorDocs } from "./services/internalDocsService.ts";
import {
  MultiModelCompareRequestSchema,
  runMultiModelCompareSandbox,
} from "./services/multiModelSandboxService.ts";
import {
  runU09BombDisposalDyno,
  U09DynoRunRequestSchema,
} from "./services/u09DynoService.ts";

interface RawBodyRequest extends Request {
  rawBody?: string;
}

export const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
/** OA / official mirrors under lectures/_source-kb — classroom browser links. */
const sourceKbStaticDir = path.resolve(__dirname, "data/lectures/_source-kb");

// Security headers (CSP enforce in production, report-only elsewhere; see middleware/securityHeaders.ts).
app.use(securityHeaders());

app.use(
  express.json({
    limit: "6mb",
    verify: (req, _res, buf) => {
      (req as RawBodyRequest).rawBody = buf.toString("utf8");
    },
  })
);

// Health + CSP report routes live in ./routes/health.ts
app.use(healthRouter);

// Local source-KB PDFs / markdown snapshots (OA + public docs only; no paid books).
// On Vercel, dist/source-kb is served directly from Edge CDN; skip static mount so @vercel/nft
// does not trace 70+ MB of PDFs into the serverless function bundle.
if (!process.env.VERCEL) {
  app.use(
    "/source-kb",
    express.static(sourceKbStaticDir, {
      index: false,
      fallthrough: true,
      maxAge: process.env.NODE_ENV === "production" ? "1d" : 0,
    })
  );
}

// Public catalog & pricing endpoint
app.get("/api/catalog", optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    let catalog: Awaited<ReturnType<typeof getPublicCatalogProducts>> & { dbAvailable?: boolean };
    try {
      catalog = { ...(await getPublicCatalogProducts()), dbAvailable: true };
    } catch (dbErr) {
      if (dbErr instanceof PostgresConfigError) {
        console.warn("[/api/catalog] Postgres not configured, returning static curriculum only.");
      } else {
        console.warn("[/api/catalog] DB unavailable, returning static curriculum only:", dbErr instanceof Error ? dbErr.message : dbErr);
      }
      catalog = { products: [], activeCohorts: [], dbAvailable: false };
    }
    const accessSnapshot = await getRequestAccessPolicy(req);
    const overview = getPublicCurriculumOverview((moduleId) =>
      accessSnapshot.hasModuleAccess(moduleId)
    );
    res.json({
      ...catalog,
      curriculum: overview,
      hasPaidAccess: accessSnapshot.hasPaidAccess,
      accessTier: accessSnapshot.accessTier,
      unlockedModuleIds: accessSnapshot.unlockedModuleIds,
      canSubmitToCohort: accessSnapshot.canSubmitToCohortAny,
      hasExpiredPaidEntitlement: accessSnapshot.hasExpiredPaidEntitlement,
      latestExpiredAt: accessSnapshot.latestExpiredAt,
      canAccessPersonalVault: accessSnapshot.canAccessPersonalVault,
    });
  } catch (err) {
    console.error("[/api/catalog] error:", err);
    res.status(500).json({ error: "加载课程与商品目录失败。" });
  }
});

// Lead inquiry submission from Official Website
const inquirySchema = z.object({
  name: z.string().trim().min(1, "请填写姓名或称呼").max(80),
  contact: z.string().trim().min(3, "请填写有效邮箱或微信号").max(120),
  organization: z.string().trim().max(120).optional().default(""),
  inquiryType: z.enum(["cohort", "enterprise", "school"]),
  message: z.string().trim().min(5, "请简述您的学习或内训需求").max(1000),
});

app.post("/api/inquiries", async (req: Request, res: Response) => {
  const parsed = inquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "提交参数不合法。" });
    return;
  }
  try {
    const [created] = await db
      .insert(leadInquiries)
      .values({
        name: parsed.data.name,
        contact: parsed.data.contact,
        organization: parsed.data.organization,
        inquiryType: parsed.data.inquiryType,
        message: parsed.data.message,
      })
      .returning();
    res.status(201).json({ ok: true, id: created.id });
  } catch (err) {
    console.error("[/api/inquiries] error:", err);
    res.status(500).json({ error: "提交咨询失败，请稍后重试。" });
  }
});

// Email 6-digit OTP authentication (login & register modes)
const authOtpModeSchema = z.enum(["login", "register", "auto"]).optional().default("auto");

const emailOtpRequestSchema = z.object({
  email: z.string().trim().email("请填写有效的电子邮箱地址").max(120),
  mode: authOtpModeSchema,
  displayName: z.string().trim().max(40).optional(),
});

app.post("/api/auth/email/request-otp", async (req: Request, res: Response) => {
  const parsed = emailOtpRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "邮箱格式不合法。" });
    return;
  }
  try {
    const result = await requestEmailOtp(parsed.data.email, {
      mode: parsed.data.mode,
      displayName: parsed.data.displayName,
    });
    if (result.ok === false) {
      res.status(result.status).json({
        error: result.error,
        ...("code" in result && result.code ? { code: result.code } : {}),
        ...("retryAfterSeconds" in result && result.retryAfterSeconds
          ? { retryAfterSeconds: result.retryAfterSeconds }
          : {}),
      });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/auth/email/request-otp] error:", err);
    res.status(500).json({ error: "发送邮箱验证码失败，请稍后重试。" });
  }
});

const emailOtpVerifySchema = z.object({
  email: z.string().trim().email("请填写有效的电子邮箱地址").max(120),
  code: z.string().trim().regex(/^\d{6}$/, "请输入 6 位数字验证码"),
  mode: authOtpModeSchema,
  displayName: z.string().trim().max(40).optional(),
});

app.post("/api/auth/email/verify-otp", async (req: Request, res: Response) => {
  const parsed = emailOtpVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "验证码格式不合法。" });
    return;
  }
  try {
    const result = await verifyEmailOtpAndLogin(parsed.data.email, parsed.data.code, {
      mode: parsed.data.mode,
      displayName: parsed.data.displayName,
    });
    if (result.ok === false) {
      res.status(result.status).json({
        error: result.error,
        ...("code" in result && result.code ? { code: result.code } : {}),
      });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/auth/email/verify-otp] error:", err);
    res.status(500).json({ error: "验证码核验失败，请稍后重试。" });
  }
});

// Phone SMS 6-digit OTP authentication (domestic & international E.164; login & register modes)
const phoneOtpRequestSchema = z.object({
  phone: z.string().trim().min(7, "请填写有效的手机号").max(24),
  mode: authOtpModeSchema,
  displayName: z.string().trim().max(40).optional(),
});

app.post("/api/auth/phone/request-otp", async (req: Request, res: Response) => {
  const parsed = phoneOtpRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "手机号格式不合法。" });
    return;
  }
  try {
    const result = await requestPhoneOtp(parsed.data.phone, {
      mode: parsed.data.mode,
      displayName: parsed.data.displayName,
    });
    if (result.ok === false) {
      res.status(result.status).json({
        error: result.error,
        ...("code" in result && result.code ? { code: result.code } : {}),
        ...("retryAfterSeconds" in result && result.retryAfterSeconds
          ? { retryAfterSeconds: result.retryAfterSeconds }
          : {}),
      });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/auth/phone/request-otp] error:", err);
    res.status(500).json({ error: "发送手机验证码失败，请稍后重试。" });
  }
});

const phoneOtpVerifySchema = z.object({
  phone: z.string().trim().min(7, "请填写有效的手机号").max(24),
  code: z.string().trim().regex(/^\d{6}$/, "请输入 6 位数字验证码"),
  mode: authOtpModeSchema,
  displayName: z.string().trim().max(40).optional(),
});

app.post("/api/auth/phone/verify-otp", async (req: Request, res: Response) => {
  const parsed = phoneOtpVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "验证码格式不合法。" });
    return;
  }
  try {
    const result = await verifyPhoneOtpAndLogin(parsed.data.phone, parsed.data.code, {
      mode: parsed.data.mode,
      displayName: parsed.data.displayName,
    });
    if (result.ok === false) {
      res.status(result.status).json({
        error: result.error,
        ...("code" in result && result.code ? { code: result.code } : {}),
      });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/auth/phone/verify-otp] error:", err);
    res.status(500).json({ error: "手机验证码核验失败，请稍后重试。" });
  }
});

// Legacy passwordless endpoint permanently disabled
app.post("/api/auth/login-email", (_req: Request, res: Response) => {
  res.status(410).json({
    error: "邮箱直连登录已升级为 6 位验证码校验，请通过 /api/auth/email/request-otp 或手机验证码完成登录。",
  });
});

const passwordAuthSchema = z.object({
  username: z.string().trim().min(3, "用户名至少 3 个字符").max(64, "用户名最多 64 个字符"),
  password: z.string().min(6, "密码至少 6 个字符").max(128, "密码最多 128 个字符"),
  displayName: z.string().trim().max(40).optional(),
});

app.post("/api/auth/password/register", async (req: Request, res: Response) => {
  const parsed = passwordAuthSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "账号或密码格式无效。" });
    return;
  }
  try {
    const result = await registerWithPassword(parsed.data);
    if (result.ok === false) {
      res.status(result.status).json({ error: result.error, code: result.code });
      return;
    }
    res.status(201).json(result);
  } catch (err) {
    console.error("[/api/auth/password/register] error:", err);
    res.status(500).json({ error: "账号注册失败，请确认数据库已配置并执行迁移。" });
  }
});

app.post("/api/auth/password/login", async (req: Request, res: Response) => {
  const parsed = passwordAuthSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "请输入有效的用户名和密码。" });
    return;
  }
  try {
    const result = await loginWithPassword(parsed.data);
    if (result.ok === false) {
      res.status(result.status).json({ error: result.error, code: result.code });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/auth/password/login] error:", err);
    res.status(500).json({ error: "账号登录失败，请确认数据库已配置并执行迁移。" });
  }
});

// Current authenticated user session, roles, scoped entitlements & initial admin claim eligibility
app.get("/api/auth/me", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const ctx = req.authContext!;
    await ensureCatalogSeeded();
    const [accessSnapshot, adminExists, cohortView] = await Promise.all([
      resolveUserEntitlementSnapshot(ctx),
      hasAnyAdmin(),
      getLearnerCohortView(ctx.user.id),
    ]);
    const bootstrapUi = getAdminBootstrapUiState(ctx.user.email);
    const now = new Date();
    const enrichedEntitlements = accessSnapshot.entitlements.map((ent) => ({
      ...ent,
      isCurrentlyValid:
        ent.status === "active" &&
        ent.validFrom <= now &&
        ent.validUntil > now,
    }));

    res.json({
      user: ctx.user,
      authMethod: ctx.authMethod,
      authPolicy: {
        primary: "email_otp",
        channels: ["phone_otp", "email_otp", "firebase_auth"],
        secondary: "firebase_auth",
        deprecated: ["passwordless_login_email"],
      },
      roles: ctx.roles,
      isAdmin: ctx.isAdmin,
      isInstructorOrTa: ctx.isInstructorOrTa,
      assignedCohortIds: ctx.assignedCohortIds,
      canClaimInitialAdmin: !adminExists && bootstrapUi.canAttemptSelfClaim,
      adminBootstrapRequiresToken: !adminExists && bootstrapUi.requiresToken,
      hasPaidAccess: accessSnapshot.hasPaidAccess,
      accessTier: accessSnapshot.accessTier,
      unlockedModuleIds: accessSnapshot.unlockedModuleIds,
      canSubmitToCohort: accessSnapshot.canSubmitToCohortAny,
      allowedCohortCodes: accessSnapshot.allowedCohortCodes,
      hasExpiredPaidEntitlement: accessSnapshot.hasExpiredPaidEntitlement,
      latestExpiredAt: accessSnapshot.latestExpiredAt,
      canAccessPersonalVault: accessSnapshot.canAccessPersonalVault,
      entitlements: enrichedEntitlements,
      cohortEnrolled: cohortView.enrolled,
      cohorts: cohortView.cohorts,
    });
  } catch (err) {
    console.error("[/api/auth/me] error:", err);
    res.status(500).json({ error: "获取当前账号权益失败。" });
  }
});

const claimAdminSchema = z.object({
  bootstrapToken: z.string().trim().max(200).optional(),
});

// Controlled one-time first admin bootstrap when zero admins exist in DB
app.post("/api/auth/claim-admin", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = claimAdminSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: "管理员初始化参数无效。" });
    return;
  }
  try {
    const result = await claimFirstAdmin(
      req.authContext!.user.id,
      req.authContext!.user.email,
      parsed.data.bootstrapToken
    );
    if ("error" in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, role: "admin" });
  } catch (err) {
    console.error("[/api/auth/claim-admin] error:", err);
    res.status(500).json({ error: "认领初始管理员失败。" });
  }
});

// Curriculum module detail with fine-grained module entitlement gating and teacher material stripping
app.get(
  "/api/curriculum/modules/:moduleId",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    try {
      const moduleId = String(req.params.moduleId || "").trim();
      const hasModuleAccess = await hasActiveCourseEntitlement(req.authContext, { moduleId });
      const detail = getAuthorizedModuleDetail(moduleId, req.authContext, hasModuleAccess);
      if (!detail.found) {
        res.status(404).json({ error: "未找到指定课程模块。" });
        return;
      }
      if (!detail.allowed) {
        res.status(403).json({
          error: "该课程模块需开通对应范围的学习权益后解锁学习。",
          code: "ENTITLEMENT_REQUIRED",
          summary: detail.summary,
        });
        return;
      }
      res.json(detail);
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId] error:", err);
      res.status(500).json({ error: "读取模块详情失败。" });
    }
  }
);

// Instructor-only lesson plan Markdown export
app.get(
  "/api/curriculum/modules/:moduleId/lesson-plan",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师、助教或教务管理员可导出教师备课讲义。" });
      return;
    }
    const moduleId = String(req.params.moduleId || "").trim();
    const planId = typeof req.query.planId === "string" ? req.query.planId.trim() : undefined;
    const markdown = buildInstructorLessonPlanMarkdown(moduleId, planId);
    if (!markdown) {
      res.status(404).json({ error: "未找到对应课程模块。" });
      return;
    }
    res.json({
      ok: true,
      filename: `${moduleId}-instructor-prep.md`,
      markdown,
    });
  }
);

// Instructor-only full 14-module handbook Markdown export
app.get(
  "/api/curriculum/instructor-handbook",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师、助教或教务管理员可导出全课备课手册。" });
      return;
    }
    let selectedPlanByModule: Record<string, string> = {};
    if (typeof req.query.plans === "string" && req.query.plans.trim()) {
      try {
        const parsed = JSON.parse(req.query.plans);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          selectedPlanByModule = parsed as Record<string, string>;
        }
      } catch {
        // Ignore malformed optional plans query and use default plan per module
      }
    }
    const markdown = buildFullCourseInstructorHandbookMarkdown(selectedPlanByModule);
    res.json({
      ok: true,
      filename: `aicodingcourse-instructor-handbook-${new Date().toISOString().slice(0, 10)}.md`,
      markdown,
    });
  }
);

// Sanitized quiz questions (no correctIndex or explanation sent prior to submission)
app.get(
  "/api/quizzes/:moduleId",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    try {
      const moduleId = String(req.params.moduleId || "").trim();
      const hasModuleAccess = await hasActiveCourseEntitlement(req.authContext, { moduleId });
      const result = getSanitizedModuleQuiz(moduleId, hasModuleAccess);
      if (!result.found) {
        res.status(404).json({ error: "未找到对应模块测验。" });
        return;
      }
      if (!result.allowed) {
        res.status(403).json({
          error: "该模块测验需开通对应模块或班级权益后作答。",
          code: "ENTITLEMENT_REQUIRED",
        });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/quizzes/:moduleId] error:", err);
      res.status(500).json({ error: "加载测验题目失败。" });
    }
  }
);

const quizSubmitSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
});

const singleQuestionCheckSchema = z.object({
  questionId: z.string().trim().min(1).max(60),
  selectedIndex: z.number().int().min(0).max(3),
});

app.post(
  "/api/quizzes/m1/preview-grade",
  async (req: Request, res: Response) => {
    const parsed = quizSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "体验测验作答格式不正确。" });
      return;
    }
    res.json(gradePreviewM1Quiz(parsed.data.answers));
  }
);

app.post(
  "/api/quizzes/:moduleId/check-question",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = singleQuestionCheckSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "单题校验参数不正确。" });
      return;
    }
    try {
      const moduleId = String(req.params.moduleId || "").trim();
      const hasModuleAccess = await hasActiveCourseEntitlement(req.authContext, { moduleId });
      const result = gradeSingleQuizQuestion({
        moduleId,
        questionId: parsed.data.questionId,
        selectedIndex: parsed.data.selectedIndex,
        hasPaidAccess: hasModuleAccess,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/quizzes/:moduleId/check-question] error:", err);
      res.status(500).json({ error: "服务端单题判分失败。" });
    }
  }
);

app.post(
  "/api/quizzes/:moduleId/submit",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = quizSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "测验作答格式不正确。" });
      return;
    }
    try {
      const moduleId = String(req.params.moduleId || "").trim();
      const hasModuleAccess = await hasActiveCourseEntitlement(req.authContext, { moduleId });
      const result = await gradeAndRecordQuizAttempt({
        userId: req.authContext!.user.id,
        moduleId,
        answers: parsed.data.answers,
        hasPaidAccess: hasModuleAccess,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/quizzes/:moduleId/submit] error:", err);
      res.status(500).json({ error: "服务端判分保存失败。" });
    }
  }
);

// Cloud workspace state hydration
app.get("/api/workspace/state", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const state = await getUserWorkspaceCloudState(req.authContext!.user.id);
    res.json(state);
  } catch (err) {
    console.error("[/api/workspace/state GET] error:", err);
    res.status(500).json({ error: "读取云端学习进度失败。" });
  }
});

const unitProgressSchema = z.object({
  moduleId: z.string().trim().min(1).max(40),
  unitId: z.string().trim().min(1).max(80),
  planId: z.string().trim().min(1).max(80),
  completed: z.boolean().optional(),
  dodChecked: z.array(z.string().max(300)).max(50).optional(),
  artifactDraft: z.string().max(20000).optional(),
  reflectionNote: z.string().max(10000).optional(),
  selectedTransferTier: z.string().max(120).nullable().optional(),
});

app.put("/api/workspace/progress", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = unitProgressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "进度保存参数不合法。" });
    return;
  }
  try {
    const userId = req.authContext!.user.id;
    const d = parsed.data;
    const existingRows = await db
      .select()
      .from(unitProgress)
      .where(and(eq(unitProgress.userId, userId), eq(unitProgress.unitId, d.unitId)))
      .limit(1);

    const existing = existingRows[0];
    const [saved] = await db
      .insert(unitProgress)
      .values({
        userId,
        moduleId: d.moduleId,
        unitId: d.unitId,
        planId: d.planId,
        curriculumVersion: CURRICULUM_VERSION,
        completed: d.completed ?? existing?.completed ?? false,
        dodCheckedJson: d.dodChecked ?? existing?.dodCheckedJson ?? [],
        artifactDraft: d.artifactDraft ?? existing?.artifactDraft ?? "",
        reflectionNote: d.reflectionNote ?? existing?.reflectionNote ?? "",
        selectedTransferTier:
          d.selectedTransferTier !== undefined
            ? d.selectedTransferTier
            : existing?.selectedTransferTier ?? null,
        untrustedLegacy: false,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [unitProgress.userId, unitProgress.unitId],
        set: {
          planId: d.planId,
          curriculumVersion: CURRICULUM_VERSION,
          completed: d.completed ?? existing?.completed ?? false,
          dodCheckedJson: d.dodChecked ?? existing?.dodCheckedJson ?? [],
          artifactDraft: d.artifactDraft ?? existing?.artifactDraft ?? "",
          reflectionNote: d.reflectionNote ?? existing?.reflectionNote ?? "",
          selectedTransferTier:
            d.selectedTransferTier !== undefined
              ? d.selectedTransferTier
              : existing?.selectedTransferTier ?? null,
          untrustedLegacy: false,
          updatedAt: new Date(),
        },
      })
      .returning();

    res.json({ ok: true, progress: saved });
  } catch (err) {
    console.error("[/api/workspace/progress PUT] error:", err);
    res.status(500).json({ error: "保存学习进度失败。" });
  }
});

// One-time import of legacy localStorage notes/checklists (marked untrustedLegacy=true, never grants skills)
const legacyImportSchema = z.object({
  completedUnitIds: z.record(z.string(), z.boolean()).optional().default({}),
  dodCheckedByUnit: z.record(z.string(), z.array(z.string())).optional().default({}),
  practiceNotes: z
    .record(
      z.string(),
      z.object({
        artifactDraft: z.string().max(20000).optional().default(""),
        reflectionNote: z.string().max(10000).optional().default(""),
        selectedTransferTier: z.string().max(120).optional(),
      })
    )
    .optional()
    .default({}),
  customKbEntries: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        title: z.string().min(1).max(200),
        moduleCode: z.string().min(1).max(30),
        category: z.string().min(1).max(60),
        scope: z.string().max(200).optional().default(""),
        content: z.string().max(20000),
        cautionNote: z.string().max(2000).optional().default(""),
        updatedAt: z.string().max(40).optional().default(""),
      })
    )
    .max(100)
    .optional()
    .default([]),
});

app.post(
  "/api/workspace/import-legacy",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = legacyImportSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "本地旧记录格式不合法。" });
      return;
    }
    try {
      const userId = req.authContext!.user.id;
      const d = parsed.data;
      const unitIds = Array.from(
        new Set([
          ...Object.keys(d.completedUnitIds),
          ...Object.keys(d.dodCheckedByUnit),
          ...Object.keys(d.practiceNotes),
        ])
      ).slice(0, 200);

      let importedUnits = 0;
      for (const unitId of unitIds) {
        const moduleIdMatch = unitId.match(/^(m(?:13-gov|13-eng|\d+))/);
        const moduleId = moduleIdMatch ? moduleIdMatch[1] : "m1";
        const note = d.practiceNotes[unitId];
        await db
          .insert(unitProgress)
          .values({
            userId,
            moduleId,
            unitId,
            planId: `${moduleId}-plan-double`,
            curriculumVersion: CURRICULUM_VERSION,
            completed: Boolean(d.completedUnitIds[unitId]),
            dodCheckedJson: d.dodCheckedByUnit[unitId] ?? [],
            artifactDraft: note?.artifactDraft ?? "",
            reflectionNote: note?.reflectionNote ?? "",
            selectedTransferTier: note?.selectedTransferTier ?? null,
            untrustedLegacy: true,
          })
          .onConflictDoNothing();
        importedUnits += 1;
      }

      let importedKb = 0;
      for (const entry of d.customKbEntries) {
        await db
          .insert(customKbEntries)
          .values({
            clientEntryId: entry.id,
            userId,
            title: entry.title,
            moduleCode: entry.moduleCode,
            category: entry.category,
            scope: entry.scope,
            content: entry.content,
            cautionNote: entry.cautionNote,
            updatedAt: entry.updatedAt || new Date().toISOString().slice(0, 10),
          })
          .onConflictDoNothing();
        importedKb += 1;
      }

      res.json({
        ok: true,
        importedUnits,
        importedKb,
        note: "历史浏览器笔记与进度已标记为本地导入草稿（不自动转换测验成绩或技能认证）。",
      });
    } catch (err) {
      console.error("[/api/workspace/import-legacy] error:", err);
      res.status(500).json({ error: "导入本地草稿失败。" });
    }
  }
);

const customKbSchema = z.object({
  clientEntryId: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(200),
  moduleCode: z.string().trim().min(1).max(30),
  category: z.string().trim().min(1).max(60),
  scope: z.string().trim().max(200).default(""),
  content: z.string().trim().min(1).max(20000),
  cautionNote: z.string().trim().max(2000).default(""),
});

app.post("/api/workspace/kb", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = customKbSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "知识条目字段不完整。" });
    return;
  }
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [saved] = await db
      .insert(customKbEntries)
      .values({
        clientEntryId: parsed.data.clientEntryId,
        userId: req.authContext!.user.id,
        title: parsed.data.title,
        moduleCode: parsed.data.moduleCode,
        category: parsed.data.category,
        scope: parsed.data.scope,
        content: parsed.data.content,
        cautionNote: parsed.data.cautionNote,
        updatedAt: today,
      })
      .onConflictDoUpdate({
        target: [customKbEntries.userId, customKbEntries.clientEntryId],
        set: {
          title: parsed.data.title,
          moduleCode: parsed.data.moduleCode,
          category: parsed.data.category,
          scope: parsed.data.scope,
          content: parsed.data.content,
          cautionNote: parsed.data.cautionNote,
          updatedAt: today,
        },
      })
      .returning();
    res.status(201).json({ ok: true, entry: saved });
  } catch (err) {
    console.error("[/api/workspace/kb POST] error:", err);
    res.status(500).json({ error: "保存知识条目失败。" });
  }
});

app.delete(
  "/api/workspace/kb/:clientEntryId",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    try {
      const clientEntryId = String(req.params.clientEntryId || "");
      await db
        .delete(customKbEntries)
        .where(
          and(
            eq(customKbEntries.userId, req.authContext!.user.id),
            eq(customKbEntries.clientEntryId, clientEntryId)
          )
        );
      res.json({ ok: true });
    } catch (err) {
      console.error("[/api/workspace/kb DELETE] error:", err);
      res.status(500).json({ error: "删除知识条目失败。" });
    }
  }
);

// Server-side skill diagnostic grading
const skillDiagSchema = z.object({
  skillId: z.string().trim().min(1),
  answers: z.record(z.string(), z.number().int().min(0).max(3)),
});

app.post(
  "/api/skills/diagnostic/preview",
  async (req: Request, res: Response) => {
    const parsed = skillDiagSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "诊断答卷格式不正确。" });
      return;
    }
    const validSkill = PRIVATE_COURSE_SKILLS.find((s) => s.id === parsed.data.skillId);
    if (!validSkill) {
      res.status(404).json({ error: "技能 ID 不存在。" });
      return;
    }
    const result = gradePreviewSkillDiagnostic({
      skillId: validSkill.id as SkillId,
      answers: parsed.data.answers,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  }
);

app.post(
  "/api/skills/diagnostic",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = skillDiagSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "诊断答卷格式不正确。" });
      return;
    }
    const validSkill = PRIVATE_COURSE_SKILLS.find((s) => s.id === parsed.data.skillId);
    if (!validSkill) {
      res.status(404).json({ error: "技能 ID 不存在。" });
      return;
    }
    try {
      const result = await gradeSkillDiagnosticAndGrant({
        userId: req.authContext!.user.id,
        skillId: validSkill.id as SkillId,
        answers: parsed.data.answers,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/skills/diagnostic] error:", err);
      res.status(500).json({ error: "服务端技能诊断评测失败。" });
    }
  }
);

// Billing: orders, redeem codes, history & signed webhooks
app.get("/api/billing/me", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const history = await getUserBillingHistory(req.authContext!.user.id);
    res.json(history);
  } catch (err) {
    console.error("[/api/billing/me] error:", err);
    res.status(500).json({ error: "获取订单与权益记录失败。" });
  }
});

const createOrderSchema = z.object({
  priceId: z.number().int().positive(),
  provider: z.enum(["stripe", "alipay", "wechat", "redeem_code"]).default("wechat"),
  cohortId: z.number().int().positive().optional(),
});

app.post("/api/billing/orders", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "订单创建参数无效。" });
    return;
  }
  try {
    const result = await createPendingOrder({
      userId: req.authContext!.user.id,
      priceId: parsed.data.priceId,
      provider: parsed.data.provider,
      cohortId: parsed.data.cohortId,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  } catch (err) {
    console.error("[/api/billing/orders] error:", err);
    res.status(500).json({ error: "创建订单失败。" });
  }
});

const redeemSchema = z.object({
  code: z.string().trim().min(3).max(64),
});

app.post("/api/billing/redeem", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = redeemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "请输入有效的兑换码。" });
    return;
  }
  try {
    const result = await redeemActivationCode({
      userId: req.authContext!.user.id,
      rawCode: parsed.data.code,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/billing/redeem] error:", err);
    res.status(500).json({ error: "兑换权益失败，请稍后重试。" });
  }
});

const webhookSchema = z.object({
  provider: z.string().trim().min(1).max(40),
  externalEventId: z.string().trim().min(1).max(120),
  orderNo: z.string().trim().min(1).max(80),
  eventType: z.enum(["payment.succeeded", "payment.refunded", "subscription.cancelled"]),
  summaryJson: z.record(z.string(), z.unknown()).optional(),
});

app.post("/api/webhooks/payment", async (req: RawBodyRequest, res: Response) => {
  const signature = req.header("x-webhook-signature");
  if (!process.env.PAYMENT_WEBHOOK_SECRET) {
    res.status(503).json({
      error: "支付 Webhook 密钥尚未配置（PAYMENT_WEBHOOK_SECRET），当前请使用兑换码或管理员开通权益。",
    });
    return;
  }
  if (!verifyWebhookSignature(req.rawBody || "", signature)) {
    res.status(401).json({ error: "Webhook 签名校验失败。" });
    return;
  }
  const parsed = webhookSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Webhook 报文格式不合法。" });
    return;
  }
  try {
    const result = await processPaymentWebhookEvent(parsed.data);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/webhooks/payment] error:", err);
    res.status(500).json({ error: "处理支付回调失败。" });
  }
});

// Stage 2: Learner cohort schedule & artifact submission
app.get("/api/cohorts/my", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const view = await getLearnerCohortView(req.authContext!.user.id);
    res.json({
      ...view,
      blobUploadEnabled: Boolean(getBlobReadWriteToken()),
    });
  } catch (err) {
    console.error("[/api/cohorts/my] error:", err);
    res.status(500).json({ error: "获取班级与里程碑信息失败。" });
  }
});

const uploadAttachmentSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  contentType: z.string().trim().min(1).max(120),
  contentBase64: z.string().min(4).max(4_500_000),
});

const ALLOWED_MIME_MAP: Record<string, string[]> = {
  ".md": ["text/markdown", "text/plain"],
  ".txt": ["text/plain"],
  ".pdf": ["application/pdf"],
  ".json": ["application/json", "text/plain"],
  ".zip": ["application/zip", "application/x-zip-compressed", "application/octet-stream"],
  ".png": ["image/png"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".webp": ["image/webp"],
};

app.post(
  "/api/submissions/upload",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const token = getBlobReadWriteToken();
    if (!token) {
      res.status(503).json({
        error: "附件上传服务尚未配置（缺少 AICODING_READ_WRITE_TOKEN），请直接粘贴 GitHub PR 或文档链接。",
      });
      return;
    }
    const parsed = uploadAttachmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "附件参数不合法或文件过大（图片上限 2MB，其他附件上限 3MB）。" });
      return;
    }

    const ext = path.extname(parsed.data.filename).toLowerCase();
    const contentType = parsed.data.contentType.toLowerCase();
    const allowedMimes = ALLOWED_MIME_MAP[ext];

    if (!allowedMimes || (!allowedMimes.includes(contentType) && contentType !== "application/octet-stream")) {
      res.status(400).json({
        error: "文件扩展名与内容类型 (Content-Type) 不匹配或不在严格白名单内。符合 Vercel Blob 最优实践的格式支持：.png (image/png), .jpg/.jpeg (image/jpeg), .webp (image/webp), .pdf, .zip, .md, .txt, .json。",
      });
      return;
    }

    const buffer = Buffer.from(parsed.data.contentBase64, "base64");
    const isImage = [".png", ".jpg", ".jpeg", ".webp"].includes(ext);
    const maxSizeBytes = isImage ? 2 * 1024 * 1024 : 3 * 1024 * 1024; // 2MB for images (Vercel Blob best practice for edge CDN loading), 3MB for others

    if (buffer.length === 0 || buffer.length > maxSizeBytes) {
      const sizeMb = (buffer.length / (1024 * 1024)).toFixed(2);
      const limitLabel = isImage ? "2MB (Vercel Blob 最佳实践：建议高分辨率图片控制在 2MB 以内以优化 CDN 传输与首屏加载)" : "3MB";
      res.status(400).json({
        error: `附件大小超出限制。当前文件大小约 ${sizeMb}MB，格式大小需在 1B – ${limitLabel} 之间。`,
      });
      return;
    }

    const safeBase = path
      .basename(parsed.data.filename, ext)
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 60) || "artifact";

    try {
      const blob = await put(
        `submissions/${req.authContext!.user.id}/${Date.now()}-${safeBase}${ext}`,
        buffer,
        {
          access: "public",
          token,
          contentType: parsed.data.contentType,
        }
      );
      res.status(201).json({
        ok: true,
        url: blob.url,
        pathname: blob.pathname,
        size: buffer.length,
      });
    } catch (err) {
      console.error("[/api/submissions/upload] error:", err);
      res.status(500).json({ error: "上传附件到对象存储失败，请稍后重试。" });
    }
  }
);

const submissionSchema = z.object({
  cohortId: z.number().int().positive().nullable().optional(),
  milestoneId: z.number().int().positive().nullable().optional(),
  moduleId: z.string().trim().min(1).max(40),
  labId: z.string().trim().max(60).nullable().optional(),
  artifactTitle: z.string().trim().min(2, "请填写作业标题").max(200),
  artifactText: z.string().trim().min(10, "请填写产物内容或关键验证输出").max(30000),
  artifactUrl: z.string().trim().max(500).nullable().optional(),
  workspaceId: z.number().int().positive().nullable().optional(),
  specSnapshot: z.string().max(30000).optional(),
  rulesSnapshot: z.string().max(15000).optional(),
  changedFiles: z.array(z.string().trim().max(260)).max(100).optional(),
  diffSummary: z.string().max(20000).optional(),
  testCommandLog: z.string().max(20000).optional(),
  handoffSummary: z.string().max(15000).optional(),
  decisionRationale: z.string().max(4000).optional(),
  knownLimitations: z.string().max(4000).optional(),
  evalRunId: z.number().int().positive().nullable().optional(),
});

app.post("/api/submissions", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = submissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "作业提交参数无效。" });
    return;
  }
  if (
    parsed.data.artifactUrl &&
    !/^https?:\/\//i.test(parsed.data.artifactUrl)
  ) {
    res.status(400).json({ error: "产物外链必须以 http:// 或 https:// 开头。" });
    return;
  }
  try {
    const snapshot = await getRequestAccessPolicy(req);
    const hasModuleAccess = snapshot.hasModuleAccess(parsed.data.moduleId);
    const cohortPolicy = snapshot.canSubmitToCohort(parsed.data.cohortId);
    const result = await createOrResubmitLearnerWork({
      userId: req.authContext!.user.id,
      cohortId: parsed.data.cohortId,
      milestoneId: parsed.data.milestoneId,
      moduleId: parsed.data.moduleId,
      labId: parsed.data.labId,
      artifactTitle: parsed.data.artifactTitle,
      artifactText: parsed.data.artifactText,
      artifactUrl: parsed.data.artifactUrl,
      workspaceId: parsed.data.workspaceId,
      specSnapshot: parsed.data.specSnapshot,
      rulesSnapshot: parsed.data.rulesSnapshot,
      changedFiles: parsed.data.changedFiles,
      diffSummary: parsed.data.diffSummary,
      testCommandLog: parsed.data.testCommandLog,
      handoffSummary: parsed.data.handoffSummary,
      decisionRationale: parsed.data.decisionRationale,
      knownLimitations: parsed.data.knownLimitations,
      evalRunId: parsed.data.evalRunId,
      hasPaidAccess: hasModuleAccess,
      canSubmitToCohort: cohortPolicy.allowed,
      cohortDenyReason: cohortPolicy.reason,
    });
    if (!result.ok) {
      res.status(result.status).json({
        error: result.error,
        ...("audit" in result ? { audit: result.audit } : {}),
      });
      return;
    }
    res.status(201).json(result);
  } catch (err) {
    console.error("[/api/submissions POST] error:", err);
    res.status(500).json({ error: "作业提交失败。" });
  }
});

// Coding Everything: Starter Kits, Project Workspaces & Server Static Audit
app.get("/api/projects/templates", async (_req: Request, res: Response) => {
  try {
    const templates = await getPublicProjectTemplates();
    res.json({ ok: true, templates });
  } catch (err) {
    console.error("[/api/projects/templates] error:", err);
    res.status(500).json({ error: "加载项目模板失败。" });
  }
});

app.get("/api/projects/workspaces", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const data = await getUserProjectWorkspaces(req.authContext!.user.id);
    res.json({ ok: true, ...data });
  } catch (err) {
    console.error("[/api/projects/workspaces GET] error:", err);
    res.status(500).json({ error: "加载项目工作区失败。" });
  }
});

const createWorkspaceSchema = z.object({
  templateSlug: z.string().trim().min(2).max(80),
  title: z.string().trim().max(160).optional(),
  cohortId: z.number().int().positive().nullable().optional(),
  repoUrl: z.string().trim().max(400).optional(),
});

app.post("/api/projects/workspaces", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = createWorkspaceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "创建项目工作区参数不合法。" });
    return;
  }
  if (parsed.data.repoUrl && !/^https?:\/\//i.test(parsed.data.repoUrl)) {
    res.status(400).json({ error: "仓库链接必须以 http:// 或 https:// 开头。" });
    return;
  }
  try {
    if (parsed.data.cohortId) {
      const snapshot = await getRequestAccessPolicy(req);
      const cohortPolicy = snapshot.canSubmitToCohort(parsed.data.cohortId);
      if (!cohortPolicy.allowed) {
        res.status(403).json({
          error:
            cohortPolicy.reason ||
            "当前账号权益不包含该班期（Cohort），无法绑定班级工作区。",
          code: "ENTITLEMENT_REQUIRED",
        });
        return;
      }
    }
    const result = await createProjectWorkspace({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  } catch (err) {
    console.error("[/api/projects/workspaces POST] error:", err);
    res.status(500).json({ error: "创建项目工作区失败。" });
  }
});

const updateWorkspaceSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  repoUrl: z.string().trim().max(400).optional(),
  specMarkdown: z.string().max(30000).optional(),
  rulesMarkdown: z.string().max(15000).optional(),
  handoffMarkdown: z.string().max(15000).optional(),
  firstHourChecked: z.array(z.string().max(60)).max(20).optional(),
  markArchived: z.boolean().optional(),
});

app.patch(
  "/api/projects/workspaces/:workspaceId",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const workspaceId = Number(req.params.workspaceId);
    const parsed = updateWorkspaceSchema.safeParse(req.body);
    if (!Number.isInteger(workspaceId) || workspaceId <= 0 || !parsed.success) {
      res.status(400).json({ error: "更新项目工作区参数无效。" });
      return;
    }
    if (parsed.data.repoUrl && !/^https?:\/\//i.test(parsed.data.repoUrl)) {
      res.status(400).json({ error: "仓库链接必须以 http:// 或 https:// 开头。" });
      return;
    }
    try {
      const result = await updateProjectWorkspace({
        userId: req.authContext!.user.id,
        workspaceId,
        ...parsed.data,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/projects/workspaces/:id PATCH] error:", err);
      res.status(500).json({ error: "保存项目工作区失败。" });
    }
  }
);

app.get(
  "/api/projects/workspaces/:workspaceId/archive",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const workspaceId = Number(req.params.workspaceId);
    if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
      res.status(400).json({ error: "工作区 ID 无效。" });
      return;
    }
    try {
      const result = await buildProjectArchiveMarkdown(
        req.authContext!.user.id,
        workspaceId
      );
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/projects/workspaces/:id/archive] error:", err);
      res.status(500).json({ error: "生成项目 Handoff 归档失败。" });
    }
  }
);

const staticAuditSchema = z.object({
  workspaceId: z.number().int().positive().nullable().optional(),
  moduleId: z.string().trim().min(1).max(40).default("m13-eng"),
  codeOrArtifactText: z.string().max(30000).default(""),
  specText: z.string().max(30000).optional(),
  rulesText: z.string().max(15000).optional(),
  diffSummary: z.string().max(20000).optional(),
  testCommandLog: z.string().max(20000).optional(),
  changedFiles: z.array(z.string().trim().max(260)).max(100).optional().default([]),
  allowedGlobs: z.array(z.string().trim().max(120)).max(30).optional(),
  blockedPaths: z.array(z.string().trim().max(120)).max(30).optional(),
  requireProjectStructure: z.boolean().optional().default(true),
});

app.post("/api/projects/static-audit", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = staticAuditSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "静态审计请求参数无效。" });
    return;
  }
  try {
    if (parsed.data.workspaceId) {
      const wsCheck = await getUserProjectWorkspaces(req.authContext!.user.id);
      if (!wsCheck.workspaces.some((w) => w.id === parsed.data.workspaceId)) {
        res.status(404).json({ error: "未找到关联的个人项目工作区。" });
        return;
      }
    }
    const audit = runDeterministicStaticAudit(parsed.data);
    const saved = await recordStaticAuditRun({
      userId: req.authContext!.user.id,
      workspaceId: parsed.data.workspaceId ?? null,
      submissionId: null,
      moduleId: parsed.data.moduleId,
      audit,
    });
    res.json({
      ok: true,
      audit,
      savedRunId: saved.id,
      ruleVersion: audit.ruleVersion,
      verificationMode: audit.verificationMode,
    });
  } catch (err) {
    console.error("[/api/projects/static-audit] error:", err);
    res.status(500).json({ error: "执行服务端静态审计失败。" });
  }
});

// Coding Everything: Standardized Eval Runner
const evalRunSchema = z.object({
  workspaceId: z.number().int().positive().nullable().optional(),
  datasetSlug: z.string().trim().min(2).max(80).default("geo-evidence-eval-v1"),
  specMarkdown: z.string().max(30000).optional(),
  rulesMarkdown: z.string().max(15000).optional(),
  testCommandLog: z.string().max(20000).optional(),
  simulateBrokenAcl: z.boolean().optional().default(false),
  simulateStaleLeak: z.boolean().optional().default(false),
});

app.get("/api/eval/runs", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const runs = await getUserEvalRuns(req.authContext!.user.id);
    res.json({ ok: true, runs });
  } catch (err) {
    console.error("[/api/eval/runs GET] error:", err);
    res.status(500).json({ error: "获取 Eval 评测记录失败。" });
  }
});

app.post("/api/eval/runs", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = evalRunSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Eval 评测参数不合法。" });
    return;
  }
  try {
    const evalModuleId =
      parsed.data.datasetSlug === "runtime-kb-acl-eval-v1"
        ? "m12"
        : parsed.data.datasetSlug === "general-agent-workflow-eval-v1"
        ? "m11"
        : "m13-eng";
    const hasAccess = await hasActiveCourseEntitlement(req.authContext, {
      moduleId: evalModuleId,
    });
    if (!hasAccess) {
      res.status(403).json({
        error: "标准化 Eval Runner 需具备对应模块的有效课程、训练营或企业培训权益后运行。",
        code: "ENTITLEMENT_REQUIRED",
      });
      return;
    }
    const result = await runAndPersistEval({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    res.status(201).json({ ok: true, ...result });
  } catch (err) {
    const statusCode =
      typeof (err as { statusCode?: unknown })?.statusCode === "number"
        ? (err as { statusCode: number }).statusCode
        : 500;
    if (statusCode === 404) {
      res.status(404).json({ error: (err as Error).message });
      return;
    }
    console.error("[/api/eval/runs POST] error:", err);
    res.status(500).json({ error: "运行 Eval 评测失败。" });
  }
});

// Coding Everything: Course-grounded Tutor (read-only, unlocked modules + blog + own vault, honest fallback)
const tutorAskSchema = z.object({
  question: z.string().trim().min(2, "请输入想请教的课程问题").max(1500),
  learnerAttempt: z.string().trim().max(1500).optional(),
  moduleId: z.string().trim().max(40).optional(),
  requestId: z.string().max(120).optional(),
});

app.post("/api/tutor/ask", optionalAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = tutorAskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "提问格式无效。" });
    return;
  }
  try {
    const snapshot = await getRequestAccessPolicy(req);
    const result = await askCourseGroundedTutor({
      userId: req.authContext?.user.id ?? null,
      question: parsed.data.question,
      learnerAttempt: parsed.data.learnerAttempt,
      moduleId: parsed.data.moduleId,
      hasPaidAccess: snapshot.hasPaidAccess,
      accessTier: snapshot.accessTier,
      unlockedModuleIds: snapshot.unlockedModuleIds,
      requestId: parsed.data.requestId,
    });
    res.json(result);
  } catch (err) {
    console.error("[/api/tutor/ask] error:", err);
    res.status(500).json({ error: "课程 Tutor 服务暂时不可用。" });
  }
});

// Coding Everything: Step-by-step Exam sessions
app.get("/api/exam/sessions", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const sessions = await getUserExamSessions(req.authContext!.user.id);
    res.json({ ok: true, sessions });
  } catch (err) {
    console.error("[/api/exam/sessions GET] error:", err);
    res.status(500).json({ error: "加载 Exam 考试记录失败。" });
  }
});

const startExamSchema = z.object({
  moduleId: z.string().trim().min(2).max(40),
});

app.post("/api/exam/sessions", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = startExamSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "请选择有效的模块 ID 开启 Exam。" });
    return;
  }
  try {
    const hasModuleAccess = await hasActiveCourseEntitlement(req.authContext, {
      moduleId: parsed.data.moduleId,
    });
    const result = await startExamSession({
      userId: req.authContext!.user.id,
      moduleId: parsed.data.moduleId,
      hasPaidAccess: hasModuleAccess,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  } catch (err) {
    console.error("[/api/exam/sessions POST] error:", err);
    res.status(500).json({ error: "开启认证 Exam 失败。" });
  }
});

const examAnswerSchema = z.object({
  questionId: z.string().trim().min(1).max(60),
  selectedIndex: z.number().int().min(0).max(3),
});

app.post(
  "/api/exam/sessions/:sessionId/answer",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const sessionId = Number(req.params.sessionId);
    const parsed = examAnswerSchema.safeParse(req.body);
    if (!Number.isInteger(sessionId) || sessionId <= 0 || !parsed.success) {
      res.status(400).json({ error: "Exam 单题作答参数不合法。" });
      return;
    }
    try {
      const snapshot = await getRequestAccessPolicy(req);
      const result = await submitExamStepAnswer({
        userId: req.authContext!.user.id,
        sessionId,
        questionId: parsed.data.questionId,
        selectedIndex: parsed.data.selectedIndex,
        hasPaidAccess: (modId) => snapshot.hasModuleAccess(modId),
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/exam/sessions/:id/answer POST] error:", err);
      res.status(500).json({ error: "Exam 判分保存失败。" });
    }
  }
);

// Stage 2: Strictly cohort-scoped Instructor Cockpit
app.get("/api/instructor/cockpit", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅指导老师、助教或教务管理员可访问批改工作台。" });
    return;
  }
  try {
    const data = await getInstructorCockpitData(ctx);
    res.json(data);
  } catch (err) {
    console.error("[/api/instructor/cockpit] error:", err);
    res.status(500).json({ error: "加载教师批改队列失败。" });
  }
});

app.post(
  "/api/instructor/submissions/:submissionId/ai-prereview",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const ctx = req.authContext!;
    if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
      res.status(403).json({ error: "无权生成教师 AI 预审草稿。" });
      return;
    }
    const submissionId = Number(req.params.submissionId);
    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      res.status(400).json({ error: "提交记录 ID 无效。" });
      return;
    }
    try {
      const requestId =
        typeof req.body?.requestId === "string" ? req.body.requestId : undefined;
      const result = await generateInstructorAiPrereview({
        authContext: ctx,
        submissionId,
        requestId,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/instructor/submissions/:id/ai-prereview] error:", err);
      res.status(500).json({ error: "生成 AI 预审草稿失败。" });
    }
  }
);

const reviewSubmissionSchema = z.object({
  decision: z.enum(["changes_requested", "approved"]),
  feedbackMarkdown: z.string().trim().min(3, "请填写批改评语").max(5000),
  grantSkillId: z.string().trim().max(80).nullable().optional(),
});

app.post(
  "/api/instructor/submissions/:submissionId/review",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const ctx = req.authContext!;
    if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
      res.status(403).json({ error: "无权执行作业批改。" });
      return;
    }
    const submissionId = Number(req.params.submissionId);
    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      res.status(400).json({ error: "提交记录 ID 无效。" });
      return;
    }
    const parsed = reviewSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "批改表单不完整。" });
      return;
    }
    try {
      const result = await reviewCohortSubmission({
        authContext: ctx,
        submissionId,
        decision: parsed.data.decision,
        feedbackMarkdown: parsed.data.feedbackMarkdown,
        grantSkillId: parsed.data.grantSkillId,
      });
      if ("error" in result) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/instructor/submissions/:id/review] error:", err);
      res.status(500).json({ error: "提交批改结果失败。" });
    }
  }
);

// Admin pilot telemetry metrics (derived strictly from DB rows)
app.get(
  "/api/admin/metrics",
  requireAuth,
  requireAdmin,
  async (_req: AuthedRequest, res: Response) => {
    try {
      const metrics = await getAdminPilotMetrics();
      res.json({ ok: true, metrics });
    } catch (err) {
      console.error("[/api/admin/metrics] error:", err);
      res.status(500).json({ error: "加载试点量化指标失败。" });
    }
  }
);

// Admin console endpoints
app.get(
  "/api/admin/overview",
  requireAuth,
  requireAdmin,
  async (_req: AuthedRequest, res: Response) => {
    try {
      await ensureCatalogSeeded();
      const [
        userList,
        roleList,
        productList,
        priceList,
        entitlementList,
        orderList,
        codeList,
        cohortList,
        milestoneList,
        instructorList,
        enrollmentList,
        inquiryList,
      ] = await Promise.all([
        db.select().from(users).orderBy(desc(users.createdAt)),
        db.select().from(userRoles),
        db.select().from(products),
        db.select().from(prices),
        db.select().from(entitlements).orderBy(desc(entitlements.createdAt)),
        db.select().from(orders).orderBy(desc(orders.createdAt)),
        db.select().from(redeemCodes).orderBy(desc(redeemCodes.createdAt)),
        db.select().from(cohorts).orderBy(desc(cohorts.createdAt)),
        db.select().from(cohortMilestones),
        db.select().from(cohortInstructors),
        db.select().from(cohortEnrollments),
        db.select().from(leadInquiries).orderBy(desc(leadInquiries.createdAt)),
      ]);

      res.json({
        users: userList.map((u) => ({
          ...u,
          roles: roleList.filter((r) => r.userId === u.id).map((r) => r.role),
        })),
        products: productList.map((p) => ({
          ...p,
          slug: p.skuCode,
          description: p.subtitle,
        })),
        prices: priceList.map((pr) => ({
          ...pr,
          label: formatBillingIntervalLabel(pr.billingInterval, pr.durationDays),
          billingCycle: pr.billingInterval,
        })),
        entitlements: entitlementList,
        orders: orderList,
        redeemCodes: codeList,
        cohorts: cohortList.map((c) => ({
          ...c,
          milestones: milestoneList.filter((m) => m.cohortId === c.id),
          instructors: instructorList.filter((i) => i.cohortId === c.id),
          enrollments: enrollmentList.filter((e) => e.cohortId === c.id),
        })),
        inquiries: inquiryList,
      });
    } catch (err) {
      console.error("[/api/admin/overview] error:", err);
      res.status(500).json({ error: "加载教务后台总览失败。" });
    }
  }
);

const roleGrantSchema = z.object({
  email: z.string().email(),
  role: z.enum(["learner", "ta", "instructor", "admin"]),
  action: z.enum(["add", "remove"]).default("add"),
});

app.post(
  "/api/admin/roles",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const parsed = roleGrantSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "角色设置参数无效。" });
      return;
    }
    try {
      const targetUser = await findUserByEmail(parsed.data.email);
      if (!targetUser) {
        res.status(404).json({ error: "未找到该邮箱对应的注册用户（需先登录一次系统）。" });
        return;
      }
      if (parsed.data.action === "add") {
        await db
          .insert(userRoles)
          .values({
            userId: targetUser.id,
            role: parsed.data.role,
            grantedByUserId: req.authContext!.user.id,
          })
          .onConflictDoNothing();
      } else {
        if (parsed.data.role === "admin") {
          const [{ count: adminCount }] = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(userRoles)
            .where(eq(userRoles.role, "admin"));
          if (adminCount <= 1) {
            res.status(400).json({ error: "不能移除系统中的最后一位管理员。" });
            return;
          }
        }
        await db
          .delete(userRoles)
          .where(
            and(
              eq(userRoles.userId, targetUser.id),
              eq(userRoles.role, parsed.data.role)
            )
          );
      }
      res.json({ ok: true });
    } catch (err) {
      console.error("[/api/admin/roles] error:", err);
      res.status(500).json({ error: "更新用户角色失败。" });
    }
  }
);

const adminGrantSchema = z.object({
  email: z.string().email(),
  productId: z.number().int().positive(),
  durationDays: z.number().int().min(1).max(1095).default(365),
  cohortId: z.number().int().positive().optional(),
});

app.post(
  "/api/admin/entitlements/grant",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const parsed = adminGrantSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "开通权益参数无效。" });
      return;
    }
    try {
      const targetUser = await findUserByEmail(parsed.data.email);
      if (!targetUser) {
        res.status(404).json({ error: "未找到该邮箱对应的注册用户。" });
        return;
      }
      const result = await adminGrantEntitlement({
        targetUserId: targetUser.id,
        productId: parsed.data.productId,
        durationDays: parsed.data.durationDays,
        cohortId: parsed.data.cohortId,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.status(201).json(result);
    } catch (err) {
      console.error("[/api/admin/entitlements/grant] error:", err);
      res.status(500).json({ error: "开通权益失败。" });
    }
  }
);

const revokeSchema = z.object({
  status: z.enum(["refunded", "revoked"]),
});

app.post(
  "/api/admin/entitlements/:entitlementId/revoke",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const entitlementId = Number(req.params.entitlementId);
    const parsed = revokeSchema.safeParse(req.body);
    if (!Number.isInteger(entitlementId) || entitlementId <= 0 || !parsed.success) {
      res.status(400).json({ error: "退款/回收参数无效。" });
      return;
    }
    try {
      const result = await adminRevokeEntitlement(entitlementId, parsed.data.status);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/admin/entitlements/:id/revoke] error:", err);
      res.status(500).json({ error: "回收权益失败。" });
    }
  }
);

const createCodeSchema = z.object({
  productId: z.number().int().positive(),
  priceId: z.number().int().positive(),
  cohortId: z.number().int().positive().optional(),
  maxUses: z.number().int().min(1).max(500).default(1),
});

app.post(
  "/api/admin/redeem-codes",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const parsed = createCodeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "生成兑换码参数无效。" });
      return;
    }
    try {
      const code = await adminCreateRedeemCode({
        productId: parsed.data.productId,
        priceId: parsed.data.priceId,
        cohortId: parsed.data.cohortId,
        maxUses: parsed.data.maxUses,
        createdByUserId: req.authContext!.user.id,
      });
      res.status(201).json({ ok: true, redeemCode: code });
    } catch (err) {
      console.error("[/api/admin/redeem-codes] error:", err);
      res.status(500).json({ error: "生成兑换码失败。" });
    }
  }
);

const assignInstructorSchema = z.object({
  email: z.string().email(),
  staffRole: z.enum(["instructor", "ta"]).default("instructor"),
});

app.post(
  "/api/admin/cohorts/:cohortId/instructors",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const cohortId = Number(req.params.cohortId);
    const parsed = assignInstructorSchema.safeParse(req.body);
    if (!Number.isInteger(cohortId) || cohortId <= 0 || !parsed.success) {
      res.status(400).json({ error: "分配带班老师参数无效。" });
      return;
    }
    try {
      const targetUser = await findUserByEmail(parsed.data.email);
      if (!targetUser) {
        res.status(404).json({ error: "未找到该邮箱对应的注册用户。" });
        return;
      }
      await db
        .insert(userRoles)
        .values({
          userId: targetUser.id,
          role: parsed.data.staffRole,
          grantedByUserId: req.authContext!.user.id,
        })
        .onConflictDoNothing();
      const assigned = await assignInstructorToCohort({
        cohortId,
        userId: targetUser.id,
        staffRole: parsed.data.staffRole,
      });
      res.status(201).json({ ok: true, assigned });
    } catch (err) {
      console.error("[/api/admin/cohorts/:id/instructors] error:", err);
      res.status(500).json({ error: "分配带班老师失败。" });
    }
  }
);

const createCohortSchema = z.object({
  code: z.string().trim().min(2).max(40),
  title: z.string().trim().min(3).max(160),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  maxSeats: z.number().int().min(1).max(500).default(30),
});

app.post(
  "/api/admin/cohorts",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const parsed = createCohortSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "开班参数无效。" });
      return;
    }
    try {
      const [created] = await db
        .insert(cohorts)
        .values({
          code: parsed.data.code.toUpperCase(),
          title: parsed.data.title,
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          maxSeats: parsed.data.maxSeats,
          status: "active",
        })
        .returning();
      res.status(201).json({ ok: true, cohort: created });
    } catch (err) {
      console.error("[/api/admin/cohorts] error:", err);
      res.status(500).json({ error: "创建班级失败（编号可能已存在）。" });
    }
  }
);

const enrollLearnerSchema = z.object({
  email: z.string().email(),
  targetPathId: z.enum(["non-tech", "indie-dev", "eng-team", "cs-student"]).default("indie-dev"),
});

app.post(
  "/api/admin/cohorts/:cohortId/enroll",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const cohortId = Number(req.params.cohortId);
    const parsed = enrollLearnerSchema.safeParse(req.body);
    if (!Number.isInteger(cohortId) || cohortId <= 0 || !parsed.success) {
      res.status(400).json({ error: "入班参数无效。" });
      return;
    }
    try {
      const targetUser = await findUserByEmail(parsed.data.email);
      if (!targetUser) {
        res.status(404).json({ error: "未找到该邮箱对应的注册用户。" });
        return;
      }
      const [enrolled] = await db
        .insert(cohortEnrollments)
        .values({
          cohortId,
          userId: targetUser.id,
          targetPathId: parsed.data.targetPathId,
          status: "active",
        })
        .onConflictDoNothing()
        .returning();
      res.status(201).json({ ok: true, enrollment: enrolled ?? null });
    } catch (err) {
      console.error("[/api/admin/cohorts/:id/enroll] error:", err);
      res.status(500).json({ error: "学员分班失败。" });
    }
  }
);

app.post(
  "/api/admin/orders/:orderId/confirm",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const orderId = Number(req.params.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({ error: "订单 ID 无效。" });
      return;
    }
    try {
      const result = await adminConfirmOrderPayment(orderId);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/admin/orders/:id/confirm] error:", err);
      res.status(500).json({ error: "订单核销开通失败。" });
    }
  }
);

app.post(
  "/api/admin/orders/:orderId/cancel",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const orderId = Number(req.params.orderId);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({ error: "订单 ID 无效。" });
      return;
    }
    try {
      const result = await adminCancelOrder(orderId);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/admin/orders/:id/cancel] error:", err);
      res.status(500).json({ error: "取消订单失败。" });
    }
  }
);

const createMilestoneSchema = z.object({
  title: z.string().trim().min(3, "请填写里程碑标题").max(160),
  moduleId: z.string().trim().min(2).max(30),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "截止日期格式需为 YYYY-MM-DD"),
  sortOrder: z.number().int().min(1).max(50).optional(),
});

app.post(
  "/api/admin/cohorts/:cohortId/milestones",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const cohortId = Number(req.params.cohortId);
    const parsed = createMilestoneSchema.safeParse(req.body);
    if (!Number.isInteger(cohortId) || cohortId <= 0 || !parsed.success) {
      res.status(400).json({ error: parsed.error?.issues[0]?.message || "里程碑参数无效。" });
      return;
    }
    try {
      const [cohort] = await db
        .select()
        .from(cohorts)
        .where(eq(cohorts.id, cohortId))
        .limit(1);
      if (!cohort) {
        res.status(404).json({ error: "目标班期不存在。" });
        return;
      }
      const existing = await db
        .select()
        .from(cohortMilestones)
        .where(eq(cohortMilestones.cohortId, cohortId));
      const [created] = await db
        .insert(cohortMilestones)
        .values({
          cohortId,
          title: parsed.data.title,
          moduleId: parsed.data.moduleId,
          dueDate: parsed.data.dueDate,
          sortOrder: parsed.data.sortOrder ?? existing.length + 1,
        })
        .returning();
      res.status(201).json({ ok: true, milestone: created });
    } catch (err) {
      console.error("[/api/admin/cohorts/:id/milestones] error:", err);
      res.status(500).json({ error: "创建班级里程碑失败。" });
    }
  }
);

const updateInquiryStatusSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]),
});

app.patch(
  "/api/admin/inquiries/:inquiryId",
  requireAuth,
  requireAdmin,
  async (req: AuthedRequest, res: Response) => {
    const inquiryId = Number(req.params.inquiryId);
    const parsed = updateInquiryStatusSchema.safeParse(req.body);
    if (!Number.isInteger(inquiryId) || inquiryId <= 0 || !parsed.success) {
      res.status(400).json({ error: "咨询状态参数无效。" });
      return;
    }
    try {
      const updated = await db
        .update(leadInquiries)
        .set({ status: parsed.data.status })
        .where(eq(leadInquiries.id, inquiryId))
        .returning();
      if (updated.length === 0) {
        res.status(404).json({ error: "咨询记录不存在。" });
        return;
      }
      res.json({ ok: true, inquiry: updated[0] });
    } catch (err) {
      console.error("[/api/admin/inquiries/:id] error:", err);
      res.status(500).json({ error: "更新咨询状态失败。" });
    }
  }
);

// Guarded AI endpoints (requireAuth + active entitlement + daily quota + requestId idempotency)
const reviewBodySchema = z.object({
  requestId: z.string().max(120).optional(),
  code: z.string().trim().min(1, "请先提供需要审查的代码片段。").max(15000),
  rules: z.array(z.string().max(300)).max(20).optional().default([]),
  customRule: z.string().max(2000).optional().default(""),
  mode: z.enum(["bugbot", "architecture"]).optional().default("bugbot"),
});

app.post("/api/review", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = reviewBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "请求参数无效。" });
    return;
  }

  const hasPaidAccess = await hasActiveCourseEntitlement(req.authContext);
  if (!hasPaidAccess) {
    res.status(403).json({
      error: "服务端 AI 评审需具备有效学习权益；您仍可免费使用「本地 Bugbot 静态规则自检」。",
      code: "ENTITLEMENT_REQUIRED",
    });
    return;
  }

  const { code, rules, customRule, mode, requestId } = parsed.data;
  const activeRulesSummary =
    rules.length > 0
      ? rules.map((r) => `- ${r}`).join("\n")
      : "- 默认遵循 TypeScript 严格模式与安全基线";

  const systemInstruction = `你是 Cursor Bugbot 首席代码审查官，专门服务于“从 0 到 1 上线产品的独立开发者与产品经理”。
请用清晰、紧凑的中文 Markdown 结构输出代码审查报告，严格对齐以下四个维度：
1. 🛡️ 安全与权限门禁（SQL 注入、密钥泄露、鉴权遗漏、XSS）
2. ⚡ 性能与状态陷阱（N+1 查询、React 竞态或无限渲染、阻塞逻辑）
3. 📜 .cursor/rules 规范遵循度（对照用户启用的规则逐条指出违背点）
4. ✅ 可执行 Fix in Cursor 建议（直接给出可直接让 Cursor Agent 修改的最小化修复方案与 DoD 验证命令）

输出控制在 450 字以内，条理分明，禁止空话。`;

  const prompt = `审查模式: ${mode === "architecture" ? "架构与 SDD 对齐审查" : "Cursor Bugbot PR 自动审查"}
已挂载的 .cursor/rules (.mdc):
${activeRulesSummary}
${customRule.trim() ? `\n补充自定义规则:\n${customRule.trim()}` : ""}

待审查代码:
\`\`\`
${code.slice(0, 12000)}
\`\`\``;

  const result = await checkAndRunGuardedAiCall({
    userId: req.authContext!.user.id,
    requestId,
    endpoint: "/api/review",
    prompt,
    systemInstruction,
    onEmptyFallbackError:
      "未检测到服务端 GEMINI_API_KEY（请在 Settings > Secrets 中配置），或直接使用「本地 Bugbot 静态规则自检」进行即时离线演练。",
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({
    feedback: result.text || "未生成审查结果。",
    model: result.model,
    remainingToday: result.remainingToday,
  });
});

const synthesisSchema = z.object({
  requestId: z.string().max(120).optional(),
  topic: z.string().max(300).optional().default("从原型到可上线独立产品"),
  targetModule: z.string().max(40).optional().default("M3"),
  outputMode: z.enum(["lesson_outline", "cursor_rule", "hands_on_lab"]).optional().default("lesson_outline"),
  selectedBooks: z
    .array(
      z.object({
        title: z.string(),
        authorOrSource: z.string(),
        category: z.string(),
        coreTakeaways: z.string(),
        courseApplication: z.string(),
      })
    )
    .min(1, "请至少选择 1 本知识库书籍或论文后再生成课程内容。")
    .max(6),
});

app.post("/api/kb/synthesize", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = synthesisSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "备课请求参数无效。" });
    return;
  }
  const hasPaidAccess = await hasActiveCourseEntitlement(req.authContext);
  if (!hasPaidAccess) {
    res.status(403).json({
      error: "服务端知识库 AI 备课合成需具备有效学习或教师权益。",
      code: "ENTITLEMENT_REQUIRED",
    });
    return;
  }

  const { topic, targetModule, outputMode, selectedBooks, requestId } = parsed.data;
  const booksContext = selectedBooks
    .slice(0, 6)
    .map(
      (b, idx) =>
        `[${idx + 1}] 《${b.title}》 (${b.authorOrSource} · ${b.category})\n核心要点: ${b.coreTakeaways}\n课程应用: ${b.courseApplication}`
    )
    .join("\n\n");

  const modeLabelMap = {
    lesson_outline: "课程模块扩展讲义大纲（含 3 张 PPT 核心要点 + 教学案例 + 课堂提问）",
    cursor_rule: "可直接放入项目 .cursor/rules/ 的 .mdc 规则文件（含 YAML frontmatter 与 DoD 检查项）",
    hands_on_lab: "面向独立开发者与产品经理的 Cursor 动手实验题（含 Plan Mode 提示词 + 验收标准）",
  } as const;

  const systemInstruction = `你是 Cursor AI Coding 实战课程的首席课程架构师，擅长将经典 AI/软件工程专著与前沿论文转化为“独立开发者与产品经理”可直接上手的实战课程内容。
要求：
1. 必须显式引用传入书单中的真实书名或论文名称作为理论/工程依据，严禁虚构未提供的书目。
2. 紧密结合 Cursor 特性（Plan 模式、@Files/@Codebase、.cursor/rules (.mdc)、MCP、Background Agents、Bugbot）。
3. 输出紧凑、可直接复制进课件或 Cursor 项目中，控制在 500 字以内。`;

  const prompt = `目标课程模块: ${targetModule}
生成形态: ${modeLabelMap[outputMode]}
教学主题: ${topic.trim() || "基于选定知识库构建课程模块"}

已选知识库参考资料:
${booksContext}`;

  const result = await checkAndRunGuardedAiCall({
    userId: req.authContext!.user.id,
    requestId,
    endpoint: "/api/kb/synthesize",
    prompt,
    systemInstruction,
    onEmptyFallbackError:
      "未检测到服务端 GEMINI_API_KEY（请在 Settings > Secrets 中配置），可使用左侧「即刻离线备课合成」生成结构化方案。",
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({
    content: result.text || "未生成备课方案。",
    model: result.model,
    remainingToday: result.remainingToday,
  });
});

const craftRulesSchema = z.object({
  requestId: z.string().max(120).optional(),
  task: z.string().trim().min(1, "请先输入目标开发任务或产品场景描述。").max(2500),
  targetType: z.enum(["mdc", "agents_md"]).optional().default("mdc"),
  globs: z.string().max(300).optional().default("src/**/*.{ts,tsx}"),
  alwaysApply: z.boolean().optional().default(false),
  constraints: z.array(z.string().max(300)).max(20).optional().default([]),
});

app.post("/api/craft-rules", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = craftRulesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "规则生成参数无效。" });
    return;
  }
  const hasPaidAccess = await hasActiveCourseEntitlement(req.authContext);
  if (!hasPaidAccess) {
    res.status(403).json({
      error: "服务端 AI 规则生成需具备有效学习权益；您仍可使用离线规则模板装配。",
      code: "ENTITLEMENT_REQUIRED",
    });
    return;
  }

  const { task, targetType, globs, alwaysApply, constraints, requestId } = parsed.data;
  const constraintsText =
    constraints.length > 0
      ? constraints.map((c) => `- ${c}`).join("\n")
      : "- TypeScript 严格模式，零 any，显式边界错误处理";

  const systemInstruction =
    targetType === "mdc"
      ? `你是 Cursor 上下文治理架构师，负责把开发任务转化为高信噪比的 .cursor/rules/*.mdc 规则文件。
输出规范：
1. 必须直接输出纯 .mdc 文件内容（不要用 \`\`\`markdown 代码块包裹），第一行即以 --- 开始 YAML frontmatter（包含 description、globs、alwaysApply）。
2. 正文控制在 45 行以内，包含：核心架构红线、必须遵循的 DO 与严禁踩坑的 DON'T（含简短代码约束）、以及末端 DoD 验证命令（如 npx tsc --noEmit && npm run lint）。
3. 精准聚焦目标任务，拒绝空泛套话。`
      : `你是 AI-First 全栈工程架构师，负责编写根目录跨工具 AGENTS.md 协作规范（供 Cursor Agent / CLI Agent / Bugbot 共同读取）。
输出规范：
1. 必须直接输出纯 Markdown 内容（不要用 \`\`\` 代码块外框包裹），以 # AGENTS.md 开头。
2. 总行数控制在 55 行以内，包含：项目角色与目录边界、开发/类型/构建/测试核对命令、不可逾越的安全与质量红线（含 DO / DON'T）、以及最小化 Diff 协作准则。
3. 紧密围绕用户输入的目标任务定制，语言简洁精准。`;

  const prompt = `目标文件格式: ${targetType === "mdc" ? ".cursor/rules/*.mdc" : "AGENTS.md"}
${targetType === "mdc" ? `指定 globs: ${globs.trim() || "src/**/*.{ts,tsx}"}\nalwaysApply: ${alwaysApply}` : "适用范围: 仓库根目录全量 Agent 上下文"}
目标开发任务:
${task.trim().slice(0, 2000)}

必选工程约束:
${constraintsText}`;

  const result = await checkAndRunGuardedAiCall({
    userId: req.authContext!.user.id,
    requestId,
    endpoint: "/api/craft-rules",
    prompt,
    systemInstruction,
    onEmptyFallbackError:
      "未检测到服务端 GEMINI_API_KEY（请在 Settings > Secrets 中配置），可使用「离线规则模板装配」即时生成结构化配置。",
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({
    content: result.text.trim() || "未生成配置内容。",
    model: result.model,
    remainingToday: result.remainingToday,
  });
});

// Public Case Library & Consented Showcase Boundary (never leaks workspace files or private exam records)
app.get("/api/cases", async (_req: Request, res: Response) => {
  let publicHighlights: Awaited<ReturnType<typeof listApprovedPublicPortfolioHighlights>> = [];
  try {
    publicHighlights = await listApprovedPublicPortfolioHighlights();
  } catch (err) {
    console.warn("[/api/cases GET] DB unavailable, returning static cases only:", err instanceof Error ? err.message : err);
  }
  res.json({
    ok: true,
    cases: CASE_STUDY_RECORDS,
    designPatterns: DESIGN_PATTERN_LINES,
    patternReflectionQuestions: PATTERN_REFLECTION_QUESTIONS,
    teachingFlowSteps: CORE_TEACHING_FLOW_STEPS,
    publicPortfolioHighlights: publicHighlights,
  });
});

// KeyMaster Learning Diagnosis & Exam Archive (strictly separated from quiz_attempts / exam_sessions)
const createAssessmentSchema = z.object({
  title: z.string().trim().min(2, "请填写考试或练习标题").max(120),
  subject: z.string().trim().min(1).max(40).default("数学"),
  assessmentType: z.enum(["exam", "homework", "practice"]).default("exam"),
  notes: z.string().max(1500).optional().default(""),
  questions: z
    .array(
      z.object({
        questionNo: z.string().trim().min(1).max(30),
        topicTag: z.string().trim().min(1).max(60),
        promptText: z.string().trim().min(2, "请填写题目描述或题干摘要").max(2000),
        studentAnswer: z.string().max(1000).default(""),
        standardAnswer: z.string().max(1000).optional().default(""),
        errorCategory: z
          .enum(["concept_gap", "calculation_slip", "reading_misstep", "unstructured_approach", "none"])
          .optional()
          .default("concept_gap"),
      })
    )
    .min(1, "请至少录入 1 道题目")
    .max(20),
});

app.get("/api/diagnosis/assessments", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const data = await listUserDiagnosticAssessments(req.authContext!.user.id);
    res.json({ ok: true, ...data });
  } catch (err) {
    console.error("[/api/diagnosis/assessments GET] error:", err);
    res.status(500).json({ error: "读取学习诊断档案失败。" });
  }
});

app.post("/api/diagnosis/assessments", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = createAssessmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "诊断档案提交格式不正确。" });
    return;
  }
  try {
    const assessment = await createDiagnosticAssessment({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    res.status(201).json({ ok: true, assessment });
  } catch (err) {
    console.error("[/api/diagnosis/assessments POST] error:", err);
    res.status(500).json({ error: "保存学习诊断档案失败。" });
  }
});

app.post(
  "/api/diagnosis/assessments/:assessmentId/ai-analyze",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const assessmentId = Number(req.params.assessmentId);
    if (!Number.isInteger(assessmentId) || assessmentId <= 0) {
      res.status(400).json({ error: "诊断档案 ID 无效。" });
      return;
    }
    try {
      const result = await analyzeDiagnosticAssessmentWithAi({
        userId: req.authContext!.user.id,
        assessmentId,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/diagnosis/assessments/:id/ai-analyze] error:", err);
      res.status(500).json({ error: "生成 AI 诊断建议失败。" });
    }
  }
);

const reassessmentSchema = z.object({
  reassessedAnswer: z.string().trim().min(1, "请输入复测作答内容").max(1000),
});

app.post(
  "/api/diagnosis/questions/:questionId/reassess",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const questionId = Number(req.params.questionId);
    const parsed = reassessmentSchema.safeParse(req.body);
    if (!Number.isInteger(questionId) || questionId <= 0 || !parsed.success) {
      res.status(400).json({
        error: !parsed.success
          ? parsed.error.issues[0]?.message || "复测作答无效。"
          : "题目 ID 无效。",
      });
      return;
    }
    try {
      const result = await recordQuestionReassessment({
        userId: req.authContext!.user.id,
        questionId,
        reassessedAnswer: parsed.data.reassessedAnswer,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/diagnosis/questions/:id/reassess] error:", err);
      res.status(500).json({ error: "保存复测结果失败。" });
    }
  }
);

const consentToggleSchema = z.object({
  consentSharedWithInstructor: z.boolean(),
});

const confirmMasterySchema = z.object({
  note: z.string().trim().max(1000).optional(),
});

app.post(
  "/api/diagnosis/questions/:questionId/confirm-mastery",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const questionId = Number(req.params.questionId);
    const parsed = confirmMasterySchema.safeParse(req.body || {});
    if (!Number.isInteger(questionId) || questionId <= 0 || !parsed.success) {
      res.status(400).json({ error: "确认掌握参数无效。" });
      return;
    }
    try {
      const result = await confirmQuestionMastery({
        userId: req.authContext!.user.id,
        questionId,
        note: parsed.data.note,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/diagnosis/questions/:id/confirm-mastery] error:", err);
      res.status(500).json({ error: "确认掌握失败。" });
    }
  }
);

app.patch(
  "/api/diagnosis/assessments/:assessmentId/consent",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const assessmentId = Number(req.params.assessmentId);
    const parsed = consentToggleSchema.safeParse(req.body);
    if (!Number.isInteger(assessmentId) || assessmentId <= 0 || !parsed.success) {
      res.status(400).json({ error: "授权参数不合法。" });
      return;
    }
    try {
      const result = await updateDiagnosticConsent({
        userId: req.authContext!.user.id,
        assessmentId,
        consentSharedWithInstructor: parsed.data.consentSharedWithInstructor,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/diagnosis/assessments/:id/consent] error:", err);
      res.status(500).json({ error: "更新教师查看授权失败。" });
    }
  }
);

app.delete(
  "/api/diagnosis/assessments/:assessmentId",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const assessmentId = Number(req.params.assessmentId);
    if (!Number.isInteger(assessmentId) || assessmentId <= 0) {
      res.status(400).json({ error: "诊断档案 ID 无效。" });
      return;
    }
    try {
      const result = await deleteDiagnosticAssessment({
        userId: req.authContext!.user.id,
        assessmentId,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/diagnosis/assessments/:id DELETE] error:", err);
      res.status(500).json({ error: "删除诊断档案失败。" });
    }
  }
);

// Instructor-scoped endpoint: strictly returns assessments where student granted consentSharedWithInstructor === true
app.get(
  "/api/instructor/diagnosis-shared",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师、助教或教务管理员可查看已授权诊断档案。" });
      return;
    }
    try {
      const records = await listInstructorConsentedDiagnostics();
      res.json({ ok: true, records });
    } catch (err) {
      console.error("[/api/instructor/diagnosis-shared GET] error:", err);
      res.status(500).json({ error: "加载已授权学员诊断档案失败。" });
    }
  }
);

// Learner Portfolio & Case Consent Management
app.get("/api/portfolio/consents", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const consents = await listUserPortfolioConsents(req.authContext!.user.id);
    res.json({ ok: true, consents });
  } catch (err) {
    console.error("[/api/portfolio/consents GET] error:", err);
    res.status(500).json({ error: "加载作品集公开授权配置失败。" });
  }
});

const portfolioConsentSchema = z.object({
  workspaceId: z.number().int().positive(),
  caseKey: z.string().trim().min(1).max(60).default("custom"),
  publicTitle: z.string().trim().min(2, "请填写公开展示标题").max(120),
  publicSummary: z.string().trim().min(10, "请填写不少于 10 字的脱敏成果说明").max(1200),
  visibilityScope: z.enum(["private", "cohort_only", "public_sanitized"]).default("private"),
  hideSourceCode: z.boolean().default(true),
  creditName: z.string().trim().min(1).max(60).default("匿名学员（脱敏）"),
});

app.put("/api/portfolio/consents", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = portfolioConsentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "作品集授权参数无效。" });
    return;
  }
  try {
    const result = await upsertPortfolioConsent({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/portfolio/consents PUT] error:", err);
    res.status(500).json({ error: "保存作品集公开授权设置失败。" });
  }
});

// Staff approval for sanitized public portfolio items
app.patch(
  "/api/instructor/portfolio-consents/:consentId/approve",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅讲师或教务管理员可审核作品集公开授权。" });
      return;
    }
    const consentId = Number(req.params.consentId);
    if (!Number.isInteger(consentId) || consentId <= 0) {
      res.status(400).json({ error: "授权记录 ID 无效。" });
      return;
    }
    try {
      const [updated] = await db
        .update(caseShowcaseConsents)
        .set({
          approvedByStaffUserId: req.authContext!.user.id,
          updatedAt: new Date(),
        })
        .where(eq(caseShowcaseConsents.id, consentId))
        .returning();
      if (!updated) {
        res.status(404).json({ error: "未找到对应作品集授权申请。" });
        return;
      }
      res.json({ ok: true, consent: updated });
    } catch (err) {
      console.error("[/api/instructor/portfolio-consents/:id/approve] error:", err);
      res.status(500).json({ error: "审核作品集公开授权失败。" });
    }
  }
);

// Lesson blueprint read + staff authoring/export routes live in ./routes/blueprints.ts
app.use(blueprintsRouter);

// Single Source of Truth: 3-State Orthogonal Progress, Stage Report & Participation Logging
app.get("/api/progress/three-state", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const moduleIdParam =
      typeof req.query.moduleId === "string" && req.query.moduleId.trim()
        ? [req.query.moduleId.trim()]
        : undefined;
    const progress = await getThreeStateProgressForUser(req.authContext!.user.id, moduleIdParam);
    res.json({ ok: true, progress });
  } catch (err) {
    console.error("[/api/progress/three-state GET] error:", err);
    res.status(500).json({ error: "加载三态学习进度失败。" });
  }
});

app.get("/api/progress/stage-report", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const snapshot = await getRequestAccessPolicy(req);
    const data = await getUserStageProgressReport({
      userId: req.authContext!.user.id,
      learnerName: req.authContext!.user.displayName,
      learnerEmail: req.authContext!.user.email,
      accessTier: snapshot.accessTier,
    });
    res.json({ ok: true, ...data });
  } catch (err) {
    console.error("[/api/progress/stage-report GET] error:", err);
    res.status(500).json({ error: "生成三态阶段实证报告失败。" });
  }
});

app.get(
  "/api/staff/learners/:userId/stage-report",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师、助教或教务管理员可导出学员阶段报告。" });
      return;
    }
    const targetUserId = Number(req.params.userId);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      res.status(400).json({ error: "学员 ID 无效。" });
      return;
    }
    try {
      if (!req.authContext!.isAdmin) {
        const assignedSet = new Set(req.authContext!.assignedCohortIds || []);
        const enrollments = await db
          .select({ cohortId: cohortEnrollments.cohortId })
          .from(cohortEnrollments)
          .where(eq(cohortEnrollments.userId, targetUserId));
        const inAssignedCohort = enrollments.some((e) => assignedSet.has(e.cohortId));
        if (!inAssignedCohort) {
          res.status(403).json({
            error: "该学员不在您负责的带教班期内，无法跨班导出学习档案。",
          });
          return;
        }
      }

      const [targetUser] = await db
        .select({
          id: users.id,
          email: users.email,
          displayName: users.displayName,
        })
        .from(users)
        .where(eq(users.id, targetUserId))
        .limit(1);

      if (!targetUser) {
        res.status(404).json({ error: "未找到目标学员账号。" });
        return;
      }

      const targetEnts = await db
        .select({ status: entitlements.status, validUntil: entitlements.validUntil })
        .from(entitlements)
        .where(eq(entitlements.userId, targetUserId));
      const now = Date.now();
      const hasValidEnt = targetEnts.some(
        (e) => e.status === "active" && e.validUntil.getTime() > now
      );

      const data = await getUserStageProgressReport({
        userId: targetUser.id,
        learnerName: targetUser.displayName,
        learnerEmail: targetUser.email,
        accessTier: hasValidEnt ? "cohort_mentored" : "free",
      });
      res.json({ ok: true, ...data });
    } catch (err) {
      console.error("[/api/staff/learners/:userId/stage-report GET] error:", err);
      res.status(500).json({ error: "导出学员三态阶段实证报告失败。" });
    }
  }
);

const participationEventSchema = z.object({
  moduleId: z.string().trim().min(1).max(40),
  eventType: z.enum(["reveal_slide_viewed", "unit_visited", "phase_checkin"]),
  refKey: z.string().trim().min(1).max(120),
});

app.post("/api/progress/participation", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = participationEventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "参与记录参数无效。" });
    return;
  }
  try {
    await recordParticipationEvent({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/progress/participation POST] error:", err);
    res.status(500).json({ error: "记录课程参与状态失败。" });
  }
});

// Live Classroom Timeline Console & Learner Action Endpoints
app.get("/api/classroom/session", optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const moduleId = typeof req.query.moduleId === "string" ? req.query.moduleId.trim() : undefined;
    const cohortId =
      typeof req.query.cohortId === "string" && req.query.cohortId.trim()
        ? Number(req.query.cohortId)
        : undefined;
    const session = await getActiveClassroomSession({
      moduleId,
      cohortId: Number.isInteger(cohortId) ? cohortId : undefined,
    });
    res.json({ ok: true, session });
  } catch (err) {
    if (!process.env.DATABASE_URL) {
      res.json({ ok: true, session: null, degraded: true });
      return;
    }
    console.error("[/api/classroom/session GET] error:", err);
    res.status(500).json({ error: "查询当前课堂同步状态失败。" });
  }
});

const liveSessionSchema = z.object({
  cohortId: z.number().int().positive().nullable().optional().default(null),
  moduleId: z.string().trim().min(1).max(40),
  activePhaseId: z.string().trim().min(1).max(80),
  activeViewMode: z.enum(["reveal", "sandbox", "repo_diff", "student_work"]).default("reveal"),
  promptQuestion: z.string().max(400).optional().default(""),
  status: z.enum(["live", "ended"]).default("live"),
});

app.post(
  "/api/staff/classroom/session",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师、助教或教务管理员可控制课堂时间线。" });
      return;
    }
    const parsed = liveSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "课堂指令参数无效。" });
      return;
    }
    try {
      const session = await upsertLiveClassroomSession({
        instructorUserId: req.authContext!.user.id,
        ...parsed.data,
      });
      const telemetry = await getClassroomLiveTelemetry(parsed.data.moduleId);
      res.json({ ok: true, session, telemetry });
    } catch (err) {
      console.error("[/api/staff/classroom/session POST] error:", err);
      res.status(500).json({ error: "更新课堂时间线状态失败。" });
    }
  }
);

app.get(
  "/api/staff/classroom/telemetry",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师、助教或教务管理员可查看课堂实时数据。" });
      return;
    }
    const moduleId = String(req.query.moduleId || "m9").trim();
    try {
      const telemetry = await getClassroomLiveTelemetry(moduleId);
      res.json({ ok: true, telemetry });
    } catch (err) {
      console.error("[/api/staff/classroom/telemetry GET] error:", err);
      res.status(500).json({ error: "加载课堂实时学情统计失败。" });
    }
  }
);

const learnerCheckinSchema = z.object({
  sessionId: z.number().int().positive().nullable().optional(),
  moduleId: z.string().trim().min(1).max(40),
  phaseId: z.string().trim().min(1).max(80),
  predictionAnswer: z.string().max(120).default(""),
  attemptReflection: z.string().trim().min(2, "请写下你的判断依据或观察结论").max(1200),
});

app.post("/api/classroom/checkin", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = learnerCheckinSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "提交参数无效。" });
    return;
  }
  try {
    const snapshot = await getRequestAccessPolicy(req);
    if (!snapshot.hasModuleAccess(parsed.data.moduleId)) {
      res.status(403).json({
        error: "当前模块属于付费解锁课程（M1 可免费体验），请先开通会员或指导班权益后再提交课堂预测。",
        code: "ENTITLEMENT_REQUIRED",
      });
      return;
    }
    const result = await submitLearnerPhaseCheckin({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    res.status(201).json(result);
  } catch (err) {
    console.error("[/api/classroom/checkin POST] error:", err);
    res.status(500).json({ error: "保存课堂预测与行动记录失败。" });
  }
});

const groundedHintSchema = z.object({
  moduleId: z.string().trim().min(1).max(40),
  phaseId: z.string().trim().min(1).max(80),
  attemptText: z.string().trim().min(8, "请先写下不少于 8 个字的个人尝试，再解锁带来源提示").max(1500),
});

app.post("/api/classroom/hint", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = groundedHintSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "请求提示参数无效。" });
    return;
  }
  try {
    const snapshot = await getRequestAccessPolicy(req);
    if (!snapshot.hasModuleAccess(parsed.data.moduleId)) {
      res.status(403).json({
        error: "当前模块属于付费解锁课程（M1 可免费体验），请先开通对应订阅或班期权益后再使用带出处 AI 提示。",
        code: "ENTITLEMENT_REQUIRED",
      });
      return;
    }
    const result = await requestGroundedPhaseHint({
      userId: req.authContext!.user.id,
      ...parsed.data,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  } catch (err) {
    console.error("[/api/classroom/hint POST] error:", err);
    res.status(500).json({ error: "生成带来源课程提示失败。" });
  }
});

// ============================================================
// SEO & GEO Machine Discovery Endpoints (/robots.txt, /sitemap.xml, /llms.txt, /rss.xml, JSON Feed)
// ============================================================

function resolveRequestBaseUrl(req: Request): string {
  const proto = req.headers["x-forwarded-proto"]
    ? String(req.headers["x-forwarded-proto"]).split(",")[0].trim()
    : req.protocol || "http";
  const host = req.get("host") || "localhost:3000";
  return `${proto}://${host}`;
}

app.get("/robots.txt", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.send(buildRobotsTxt(resolveRequestBaseUrl(req)));
});

app.get("/sitemap.xml", async (req: Request, res: Response) => {
  try {
    const posts = await getAllBlogPostsMerged();
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.send(buildSitemapXml(resolveRequestBaseUrl(req), posts));
  } catch (err) {
    console.error("[/sitemap.xml] error:", err);
    res.status(500).send("Failed to generate sitemap.xml");
  }
});

app.get("/llms.txt", async (req: Request, res: Response) => {
  try {
    const posts = await getAllBlogPostsMerged();
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.send(buildLlmsTxt(resolveRequestBaseUrl(req), posts));
  } catch (err) {
    console.error("[/llms.txt] error:", err);
    res.status(500).send("Failed to generate llms.txt");
  }
});

app.get("/llms-full.txt", async (req: Request, res: Response) => {
  if (!enforceAxEndpointPolicy(req, res, "llms_full")) return;
  try {
    const posts = await getAllBlogPostsMerged();
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.send(buildLlmsFullTxt(resolveRequestBaseUrl(req), posts));
  } catch (err) {
    console.error("[/llms-full.txt] error:", err);
    res.status(500).send("Failed to generate llms-full.txt");
  }
});

app.get("/rss.xml", async (req: Request, res: Response) => {
  try {
    const posts = await getAllBlogPostsMerged();
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.send(buildRssXml(resolveRequestBaseUrl(req), posts));
  } catch (err) {
    console.error("[/rss.xml] error:", err);
    res.status(500).send("Failed to generate rss.xml");
  }
});

app.get("/rss/:channel.xml", async (req: Request, res: Response) => {
  const channel = String(req.params.channel || "").trim();
  if (
    channel !== "empirical" &&
    channel !== "curated_til" &&
    channel !== "evergreen_synthesis"
  ) {
    res.status(404).send("Unknown RSS channel");
    return;
  }
  try {
    const posts = await getAllBlogPostsMerged();
    const filtered = posts.filter((p) => (p.editorialKind || "empirical") === channel);
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.send(buildRssXml(resolveRequestBaseUrl(req), filtered));
  } catch (err) {
    console.error("[/rss/:channel.xml] error:", err);
    res.status(500).send("Failed to generate channel rss.xml");
  }
});

async function sendBlogJsonFeed(req: Request, res: Response) {
  try {
    const posts = await getAllBlogPostsMerged();
    res.setHeader("Content-Type", "application/feed+json; charset=utf-8");
    res.json(buildJsonFeed(resolveRequestBaseUrl(req), posts));
  } catch (err) {
    console.error("[feed.json] error:", err);
    res.status(500).json({ error: "生成 JSON Feed 失败。" });
  }
}

app.get("/feed.json", sendBlogJsonFeed);
app.get("/api/blog/feed.json", sendBlogJsonFeed);

app.get("/api/blog/mcp/tools", (req: Request, res: Response) => {
  res.json(getBlogMcpToolsManifest(resolveRequestBaseUrl(req)));
});

app.get("/r/index.json", (_req: Request, res: Response) => {
  const staticPath = path.join(process.cwd(), "public", "r", "index.json");
  if (fs.existsSync(staticPath)) {
    res.type("application/json").send(fs.readFileSync(staticPath, "utf8"));
    return;
  }
  res.json({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "coding-everything-blog-packs",
    items: BLOG_PACKS.map((p) => ({
      name: p.slug,
      type: "registry:block",
      title: p.title,
      description: p.summary,
    })),
  });
});

app.get("/api/blog/mcp/boundaries", (req: Request, res: Response) => {
  const concept = typeof req.query.concept === "string" ? req.query.concept : "";
  if (!concept.trim()) {
    res.status(400).json({ error: "缺少 concept 查询参数。" });
    return;
  }
  res.json(getConceptBoundariesMcp(concept));
});

app.get("/api/blog/mcp/failures", (req: Request, res: Response) => {
  const topic = typeof req.query.topic === "string" ? req.query.topic : "";
  res.json(getFailureScenariosMcp(topic));
});

app.get("/api/blog/mcp/rules", (req: Request, res: Response) => {
  const slug = typeof req.query.slug === "string" ? req.query.slug : "";
  if (!slug.trim()) {
    res.status(400).json({ error: "缺少 slug 参数。" });
    return;
  }
  const compiled = exportOntologyMdcRulesMcp(slug);
  if (!compiled) {
    res.status(404).json({ error: "未找到对应文章的本体规则。" });
    return;
  }
  res.json(compiled);
});

async function handleBlogAsk(req: Request, res: Response) {
  if (!enforceAxEndpointPolicy(req, res, "nlweb_ask")) return;
  const rawQuery =
    req.method === "POST"
      ? String((req.body as { q?: unknown; query?: unknown })?.q ?? (req.body as { query?: unknown })?.query ?? "")
      : String(req.query.q ?? req.query.query ?? "");
  const rawLimit =
    req.method === "POST"
      ? Number((req.body as { limit?: unknown })?.limit ?? 5)
      : Number(req.query.limit ?? 5);
  const limit = Number.isFinite(rawLimit) ? rawLimit : 5;
  try {
    const posts = await getAllBlogPostsMerged();
    res.json(queryPublishedBlogKnowledge(resolveRequestBaseUrl(req), posts, rawQuery, limit));
  } catch (err) {
    console.error("[/api/blog/ask] error:", err);
    res.status(500).json({ error: "检索公开专栏知识库失败。" });
  }
}

app.get("/api/blog/ask", handleBlogAsk);
app.post("/api/blog/ask", handleBlogAsk);

// Blog subscribe, events & lightweight ActivityPub (P3)
const blogSubscribeSchema = z.object({
  email: z.string().trim().email("请填写有效邮箱").max(120),
  frequency: z.enum(["weekly", "monthly", "breaking"]).optional().default("weekly"),
  sourceSlug: z.string().trim().max(160).optional().default(""),
});

app.post("/api/blog/subscribe", async (req: Request, res: Response) => {
  const rl = checkSimpleRateLimit(getRequestRateLimitKey(req, "blog-subscribe"), {
    windowMs: 15 * 60 * 1000,
    max: 12,
  });
  if (!rl.allowed) {
    res.status(429).json({
      error: "订阅请求过于频繁，请稍后再试。",
      retryAfterSeconds: "retryAfterSeconds" in rl ? rl.retryAfterSeconds : 60,
    });
    return;
  }
  const parsed = blogSubscribeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "订阅参数无效。" });
    return;
  }
  try {
    const sub = await upsertBlogSubscriber({
      email: parsed.data.email,
      frequency: parsed.data.frequency as BlogSubscriberFrequency,
      sourceSlug: parsed.data.sourceSlug,
    });
    if (parsed.data.sourceSlug) {
      await recordBlogEvent({
        slug: parsed.data.sourceSlug,
        eventType: "subscribe",
      }).catch(() => null);
    }
    res.status(201).json({
      ok: true,
      subscriber: sub,
      message:
        "已登记订阅意向与频率。当前为名单登记（尚未开通自动发信）；开通后将按所选频率推送，并可一键退订。",
    });
  } catch (err) {
    console.error("[/api/blog/subscribe POST] error:", err);
    res.status(500).json({ error: "订阅失败，请稍后重试。" });
  }
});

app.get("/api/blog/unsubscribe", async (req: Request, res: Response) => {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  try {
    const result = await unsubscribeBlogByToken(token);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (!result.ok) {
      res.status(404).send(
        "<!doctype html><html lang=\"zh-CN\"><body><p>退订链接无效或已过期。</p></body></html>"
      );
      return;
    }
    if (!result.already) {
      await recordBlogEvent({
        slug: (result.sourceSlug || "").trim() || "_newsletter",
        eventType: "unsubscribe",
      }).catch(() => null);
    }
    const msg = result.already ? "你此前已成功退订本专栏邮件。" : "已成功退订本专栏邮件更新。";
    res.send(
      `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"/><title>专栏退订</title></head><body><p>${msg}</p><p><a href="/blog">返回专栏首页</a></p></body></html>`
    );
  } catch (err) {
    console.error("[/api/blog/unsubscribe GET] error:", err);
    res.status(500).send("退订处理失败，请稍后重试。");
  }
});

app.get("/api/blog/subscribers/export", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人或助教可导出订阅列表。" });
    return;
  }
  try {
    const csv = await exportBlogSubscribersCsv();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="blog-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.send(csv);
  } catch (err) {
    console.error("[/api/blog/subscribers/export GET] error:", err);
    res.status(500).json({ error: "导出订阅列表失败。" });
  }
});

const blogEventSchema = z.object({
  slug: z.string().trim().min(1).max(160),
  eventType: z.enum(BLOG_EVENT_TYPES),
  utmSource: z.string().trim().max(120).optional().default(""),
});

app.post("/api/blog/events", async (req: Request, res: Response) => {
  const rl = checkSimpleRateLimit(getRequestRateLimitKey(req, "blog-events"), {
    windowMs: 60 * 1000,
    max: 120,
  });
  if (!rl.allowed) {
    res.status(429).json({
      error: "事件上报过于频繁。",
      retryAfterSeconds: "retryAfterSeconds" in rl ? rl.retryAfterSeconds : 60,
    });
    return;
  }
  const parsed = blogEventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "事件参数无效。" });
    return;
  }
  try {
    await recordBlogEvent(parsed.data);
    res.status(202).json({ ok: true, persisted: true });
  } catch {
    // 无数据库配置或本地离线时静默降级，避免阻塞前端阅读与控制台 500 噪音
    res.status(202).json({ ok: true, persisted: false });
  }
});

const ontologyTelemetrySchema = z.object({
  slug: z.string().trim().min(1).max(160),
  eventType: z.enum(["guess_result", "boundary_ask", "scenario_run"]),
  nodeId: z.string().trim().max(80).optional(),
  guessedNodeId: z.string().trim().max(80).optional(),
  actualNodeId: z.string().trim().max(80).optional(),
  skipped: z.boolean().optional(),
});

const ontologyGuessCounters = new Map<string, Map<string, number>>();

app.post("/api/blog/telemetry", async (req: Request, res: Response) => {
  const parsed = ontologyTelemetrySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "遥测参数无效。" });
    return;
  }
  if (
    parsed.data.eventType === "guess_result" &&
    parsed.data.guessedNodeId &&
    !parsed.data.skipped
  ) {
    const slugMap =
      ontologyGuessCounters.get(parsed.data.slug) ?? new Map<string, number>();
    slugMap.set(
      parsed.data.guessedNodeId,
      (slugMap.get(parsed.data.guessedNodeId) ?? 0) + 1
    );
    ontologyGuessCounters.set(parsed.data.slug, slugMap);
  }
  try {
    await recordBlogEvent({
      slug: parsed.data.slug,
      eventType: "share_copy",
      utmSource: `ontology:${parsed.data.eventType}:${parsed.data.guessedNodeId || parsed.data.nodeId || ""}`,
    });
  } catch {
    // 无数据库配置时静默降级，不影响前端交互
  }
  res.status(202).json({ ok: true });
});

app.get("/api/blog/telemetry/summary", (req: Request, res: Response) => {
  const slug = typeof req.query.slug === "string" ? req.query.slug.trim() : "";
  if (!slug) {
    res.status(400).json({ error: "缺少 slug 参数。" });
    return;
  }
  const slugMap = ontologyGuessCounters.get(slug);
  if (!slugMap) {
    res.json({ ok: true, slug, totalGuesses: 0, nodeCounts: {} });
    return;
  }
  let totalGuesses = 0;
  const nodeCounts: Record<string, number> = {};
  for (const [nodeId, count] of slugMap.entries()) {
    totalGuesses += count;
    nodeCounts[nodeId] = count;
  }
  res.json({ ok: true, slug, totalGuesses, nodeCounts });
});

app.post("/api/blog/ask-ontology", optionalAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = AskBlogOntologyInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "追问参数无效。" });
    return;
  }
  const isPresetOnly = !parsed.data.userQuestion?.trim();
  if (!isPresetOnly) {
    const uid = req.authContext?.user?.id;
    const limit = uid ? 40 : 5;
    const bucketKey = getRequestRateLimitKey(req, uid ? `ont-user-${uid}` : "ont-anon");
    const dbQuota = await consumeOntologyAskQuota(bucketKey, limit);
    if (dbQuota) {
      if (!dbQuota.allowed) {
        res.status(429).json({
          error: "今日自由追问次数已达上限，请明天再试，或点击上方「复制 AI 协读版」到外部 AI 继续探讨。",
        });
        return;
      }
    } else {
      const rl = checkSimpleRateLimit(bucketKey, {
        windowMs: 24 * 60 * 60 * 1000,
        max: limit,
      });
      if (!rl.allowed) {
        res.status(429).json({
          error: "今日自由追问次数已达上限，请明天再试，或点击上方「复制 AI 协读版」到外部 AI 继续探讨。",
        });
        return;
      }
    }
  }

  const wantsStream =
    req.body?.stream === true ||
    req.headers.accept?.includes("text/event-stream");

  if (wantsStream) {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
    const sendEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };
    try {
      const result = await askBlogOntologyStream(parsed.data, (delta) => {
        sendEvent("delta", { delta });
      });
      sendEvent("done", result);
      res.end();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      sendEvent("error", {
        error: msg.startsWith("ONTOLOGY_NOT_FOUND:")
          ? "未找到对应文章的本体配置。"
          : "AI 协读服务暂时不可用。",
      });
      res.end();
    }
    return;
  }

  try {
    const result = await askBlogOntology(parsed.data);
    res.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.startsWith("ONTOLOGY_NOT_FOUND:")) {
      res.status(404).json({ error: "未找到对应文章的本体配置。" });
      return;
    }
    console.error("[/api/blog/ask-ontology POST] error:", err);
    res.status(500).json({ error: "AI 协读服务暂时不可用。" });
  }
});

app.get("/api/instructor/blog-ontology-telemetry", requireAuth, (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅教师端可查看读者迷思热力表。" });
    return;
  }
  const items = Array.from(ontologyGuessCounters.entries()).map(([slug, map]) => {
    let totalGuesses = 0;
    const nodes = Array.from(map.entries())
      .map(([nodeId, count]) => {
        totalGuesses += count;
        return { nodeId, count };
      })
      .sort((a, b) => b.count - a.count);
    return { slug, totalGuesses, topNodes: nodes.slice(0, 3) };
  });
  res.json({ ok: true, items });
});

app.get("/api/instructor/blog-events", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅教师端可查看专栏归因统计。" });
    return;
  }
  const slug = typeof req.query.slug === "string" ? req.query.slug : undefined;
  const sinceDays = Number(req.query.sinceDays);
  try {
    const aggregates = await listBlogEventAggregates({
      slug,
      sinceDays: Number.isFinite(sinceDays) && sinceDays > 0 ? sinceDays : 90,
    });
    res.json({ ok: true, sinceDays: Number.isFinite(sinceDays) && sinceDays > 0 ? sinceDays : 90, aggregates });
  } catch (err) {
    console.error("[/api/instructor/blog-events GET] error:", err);
    res.status(500).json({ error: "加载专栏事件统计失败。" });
  }
});

app.get("/.well-known/webfinger", (req: Request, res: Response) => {
  const baseUrl = resolveRequestBaseUrl(req);
  const host = (req.get("host") || "localhost").split(":")[0];
  const resource = typeof req.query.resource === "string" ? req.query.resource.trim() : "";
  const expected = `acct:blog@${host}`;
  if (resource && resource !== expected) {
    res.status(404).json({ error: "未找到该 ActivityPub 账号。" });
    return;
  }
  res.setHeader("Content-Type", "application/jrd+json; charset=utf-8");
  res.json(buildWebfingerResource(baseUrl, host));
});

app.get("/api/ap/actor", (req: Request, res: Response) => {
  const baseUrl = resolveRequestBaseUrl(req);
  res.setHeader("Content-Type", "application/activity+json; charset=utf-8");
  res.json(buildBlogActorJson(baseUrl));
});

app.get("/api/ap/actor/followers", (req: Request, res: Response) => {
  const baseUrl = resolveRequestBaseUrl(req).replace(/\/+$/, "");
  res.setHeader("Content-Type", "application/activity+json; charset=utf-8");
  res.json({
    "@context": "https://www.w3.org/ns/activitystreams",
    id: `${baseUrl}/api/ap/actor/followers`,
    type: "OrderedCollection",
    totalItems: 0,
    orderedItems: [],
    summary: "Followers collection is accepted but not publicly enumerated yet.",
  });
});

app.get("/api/ap/actor/following", (req: Request, res: Response) => {
  const baseUrl = resolveRequestBaseUrl(req).replace(/\/+$/, "");
  res.setHeader("Content-Type", "application/activity+json; charset=utf-8");
  res.json({
    "@context": "https://www.w3.org/ns/activitystreams",
    id: `${baseUrl}/api/ap/actor/following`,
    type: "OrderedCollection",
    totalItems: 0,
    orderedItems: [],
    summary: "Following collection is empty (outbound follow not enabled).",
  });
});

app.get("/api/ap/outbox", async (req: Request, res: Response) => {
  try {
    const posts = await getAllBlogPostsMerged();
    const baseUrl = resolveRequestBaseUrl(req);
    res.setHeader("Content-Type", "application/activity+json; charset=utf-8");
    res.json(buildBlogOutboxJson(baseUrl, posts));
  } catch (err) {
    console.error("[/api/ap/outbox GET] error:", err);
    res.status(500).json({ error: "生成 ActivityPub outbox 失败。" });
  }
});

app.get("/api/ap/notes/:slug", async (req: Request, res: Response) => {
  const slug = String(req.params.slug || "").trim();
  try {
    const result = await getMergedBlogPostDetailForViewer({
      slug,
      isStaff: false,
      previewRequested: false,
    });
    if (!result.found || result.forbidden || !result.post) {
      res.status(404).json({ error: "未找到已发布的专栏活动对象。" });
      return;
    }
    const baseUrl = resolveRequestBaseUrl(req);
    res.setHeader("Content-Type", "application/activity+json; charset=utf-8");
    res.json(buildBlogNoteJson(baseUrl, result.post));
  } catch (err) {
    console.error("[/api/ap/notes/:slug GET] error:", err);
    res.status(500).json({ error: "生成 ActivityPub Note 失败。" });
  }
});

app.post("/api/ap/inbox", async (req: Request, res: Response) => {
  const rl = checkSimpleRateLimit(getRequestRateLimitKey(req, "ap-inbox"), {
    windowMs: 15 * 60 * 1000,
    max: 60,
  });
  if (!rl.allowed) {
    res.status(429).json({
      ok: false,
      accepted: false,
      error: "ActivityPub inbox rate limited.",
      retryAfterSeconds: "retryAfterSeconds" in rl ? rl.retryAfterSeconds : 60,
    });
    return;
  }
  try {
    const result = await handleActivityPubInboxPayload(req.body);
    res.status(202).json({ ok: true, ...result });
  } catch (err) {
    console.error("[/api/ap/inbox POST] error:", err);
    res.status(202).json({ ok: true, accepted: true, reason: "inbox_error_kept_202" });
  }
});

app.get("/api/blog/share/:slug", async (req: Request, res: Response) => {
  const slug = String(req.params.slug || "").trim();
  try {
    const result = await getMergedBlogPostDetailForViewer({
      slug,
      isStaff: false,
      previewRequested: false,
    });
    if (!result.found || result.forbidden || !result.post) {
      res.status(404).send("未找到已发布的专栏文章。");
      return;
    }
    const base = resolveRequestBaseUrl(req);
    const mdPath = `/blog/${encodeURIComponent(slug)}.md`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
    res.setHeader("Link", `<${mdPath}>; rel="alternate"; type="text/markdown"`);
    res.send(buildBlogPostServerHtml(base, result.post));
  } catch (err) {
    console.error("[/api/blog/share/:slug] error:", err);
    res.status(500).send("生成专栏分享元数据页面失败。");
  }
});

async function sendBlogMarkdownTwin(req: Request, res: Response, slugRaw: string) {
  const slug = String(slugRaw || "").replace(/\.md$/i, "").trim();
  const result = await getMergedBlogPostDetailForViewer({
    slug,
    isStaff: false,
    previewRequested: false,
  });
  if (!result.found || result.forbidden || !result.post) {
    res.status(404).type("text/plain").send("Post not found");
    return;
  }
  const base = resolveRequestBaseUrl(req);
  const mdPath = `/blog/${encodeURIComponent(slug)}.md`;
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
  res.setHeader("Link", `<${mdPath}>; rel="alternate"; type="text/markdown"`);
  void recordBlogEvent({ slug, eventType: "ax_fetch", utmSource: "md" }).catch(() => null);
  res.send(buildBlogPostMarkdownTwin(base, result.post));
}

app.get("/api/blog/markdown/:slug", async (req: Request, res: Response) => {
  try {
    await sendBlogMarkdownTwin(req, res, String(req.params.slug || ""));
  } catch (err) {
    console.error("[/api/blog/markdown/:slug] error:", err);
    res.status(500).type("text/plain").send("Markdown twin failed");
  }
});

app.get("/api/blog/og/:slug.svg", async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || "").trim();
    const { getMergedBlogPostDetailForViewer, buildBlogOgSvg } = await import(
      "./services/blogService.ts"
    );
    const detail = await getMergedBlogPostDetailForViewer({
      slug,
      isStaff: false,
      previewRequested: false,
    });
    if (!detail.found || !detail.post || detail.post.status !== "published") {
      res.status(404).type("text/plain").send("Not found");
      return;
    }
    res
      .status(200)
      .setHeader("Cache-Control", "public, max-age=3600")
      .type("image/svg+xml; charset=utf-8")
      .send(buildBlogOgSvg(detail.post));
  } catch (err) {
    console.error("[/api/blog/og/:slug.svg] error:", err);
    res.status(500).type("text/plain").send("OG SVG error");
  }
});

app.get("/api/blog/posts/:slug.md", async (req: Request, res: Response) => {
  try {
    await sendBlogMarkdownTwin(req, res, String(req.params.slug || ""));
  } catch (err) {
    console.error("[/api/blog/posts/:slug.md] error:", err);
    res.status(500).type("text/plain").send("Markdown twin failed");
  }
});

app.get("/blog/:slug.md", async (req: Request, res: Response) => {
  try {
    await sendBlogMarkdownTwin(req, res, String(req.params.slug || ""));
  } catch (err) {
    console.error("[/blog/:slug.md] error:", err);
    res.status(500).type("text/plain").send("Markdown twin failed");
  }
});

const BLOG_AX_BOT_UA =
  /(MicroMessenger|WeChat|Twitterbot|facebookexternalhit|LinkedInBot|Slackbot|TelegramBot|Discordbot|Lark|Feishu|Baiduspider|Googlebot|bingbot|Applebot|ChatGPT-User|Claude-User|Perplexity-User|OAI-SearchBot|GPTBot|ClaudeBot|anthropic-ai|curl|wget|python-requests|Go-http-client)/i;

/** AX dual-track for `/blog/:slug`: markdown / bot-or-?ax=1 HTML; otherwise fall through to SPA. */
app.get("/blog/:slug", async (req: Request, res: Response, next) => {
  const slug = String(req.params.slug || "").trim();
  if (!slug || slug.toLowerCase().endsWith(".md")) {
    next();
    return;
  }
  const accept = String(req.headers.accept || "");
  const ua = String(req.headers["user-agent"] || "");
  const forceAx = req.query.ax === "1" || req.query.ax === "html";
  const wantsMarkdown = /\btext\/markdown\b/i.test(accept);
  const wantsActivity = /\bapplication\/(activity|ld)\+json\b/i.test(accept);
  const isBot = BLOG_AX_BOT_UA.test(ua);

  if (!forceAx && !wantsMarkdown && !wantsActivity && !isBot) {
    next();
    return;
  }

  try {
    if (wantsMarkdown) {
      await sendBlogMarkdownTwin(req, res, slug);
      return;
    }
    if (wantsActivity) {
      const result = await getMergedBlogPostDetailForViewer({
        slug,
        isStaff: false,
        previewRequested: false,
      });
      if (!result.found || result.forbidden || !result.post) {
        res.status(404).json({ error: "未找到已发布的专栏活动对象。" });
        return;
      }
      res.setHeader("Content-Type", "application/activity+json; charset=utf-8");
      res.json(buildBlogNoteJson(resolveRequestBaseUrl(req), result.post));
      return;
    }

    const result = await getMergedBlogPostDetailForViewer({
      slug,
      isStaff: false,
      previewRequested: false,
    });
    if (!result.found || result.forbidden || !result.post) {
      res.status(404).send("未找到已发布的专栏文章。");
      return;
    }
    const base = resolveRequestBaseUrl(req);
    const mdPath = `/blog/${encodeURIComponent(slug)}.md`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
    res.setHeader("Link", `<${mdPath}>; rel="alternate"; type="text/markdown"`);
    res.send(buildBlogPostServerHtml(base, result.post));
  } catch (err) {
    console.error("[/blog/:slug AX] error:", err);
    res.status(500).send("生成专栏 AX 页面失败。");
  }
});

// ============================================================
// Public Blog, CMS Importer, Comments, Instructor KB Candidates & Personal Vault
// ============================================================

app.get("/api/blog/posts", optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const isStaff = canViewInstructorMaterials(req.authContext);
    const includeDrafts = isStaff && req.query.includeDrafts === "1";
    const contentType =
      req.query.type === "article" || req.query.type === "video" || req.query.type === "qa"
        ? req.query.type
        : undefined;
    const series = typeof req.query.series === "string" ? req.query.series : undefined;
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
    const query = typeof req.query.q === "string" ? req.query.q : undefined;
    const editorialKind =
      req.query.editorialKind === "empirical" ||
      req.query.editorialKind === "curated_til" ||
      req.query.editorialKind === "evergreen_synthesis"
        ? req.query.editorialKind
        : undefined;

    const includeBody = req.query.includeBody === "1";
    const posts = await listMergedBlogPostsForViewer({
      isStaff,
      includeDrafts,
      contentType,
      series,
      tag,
      query,
      editorialKind,
      includeBody,
    });

    res.json({
      ok: true,
      posts,
      authorProfile: getBlogAuthorProfile(),
    });
  } catch (err) {
    console.error("[/api/blog/posts GET] error:", err);
    res.status(500).json({ error: "加载专栏文章列表失败。" });
  }
});

app.get("/api/blog/posts/:slug", optionalAuth, async (req: AuthedRequest, res: Response) => {
  const slug = String(req.params.slug || "").trim();
  const isStaff = canViewInstructorMaterials(req.authContext);
  const previewRequested = req.query.preview === "1";

  try {
    const result = await getMergedBlogPostDetailForViewer({
      slug,
      isStaff,
      previewRequested,
    });

    if (!result.found) {
      res.status(404).json({ error: "未找到该专栏内容。" });
      return;
    }
    if (result.forbidden || !result.post) {
      res.status(403).json({ error: "该文章处于草稿或预览状态，仅作者与助教可查看。" });
      return;
    }

    const comments = await listCommentsForPost(slug, isStaff);
    res.json({
      ok: true,
      post: result.post,
      toc: "toc" in result ? result.toc : [],
      backlinks: "backlinks" in result ? result.backlinks : [],
      seoAudit: "seoAudit" in result ? result.seoAudit : undefined,
      comments,
      authorProfile: getBlogAuthorProfile(),
    });
  } catch (err) {
    console.error("[/api/blog/posts/:slug GET] error:", err);
    res.status(500).json({ error: "加载专栏文章与互动回复失败。" });
  }
});

const blogPostUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(220),
  subtitle: z.string().trim().max(300).default(""),
  summary: z.string().trim().max(800).default(""),
  contentType: z.enum(["article", "video", "qa"]).default("article"),
  status: z.enum(["published", "preview", "draft"]).default("draft"),
  version: z.string().trim().max(40).default("v1.0"),
  publishedAt: z.string().trim().max(32).optional(),
  updatedAt: z.string().trim().max(32).optional(),
  readingMinutes: z.number().int().min(1).max(90).optional(),
  series: z.string().trim().max(120).optional(),
  coverImageUrl: z.string().trim().max(600).optional(),
  changelog: z.array(z.string().trim().max(260)).max(20).default([]),
  tags: z.array(z.string().trim().max(48)).max(12).default([]),
  relatedModuleIds: z.array(z.string().trim().max(24)).max(12).default([]),
  relatedCaseIds: z.array(z.string().trim().max(48)).max(12).default([]),
  videoEmbed: z
    .object({
      platform: z.enum(["bilibili", "weixin_channels", "external"]),
      platformLabel: z.string().trim().max(80),
      url: z.string().trim().max(600),
      duration: z.string().trim().max(24),
      coverCaption: z.string().trim().max(240),
      coverImageUrl: z.string().trim().max(600).optional(),
    })
    .optional(),
  socialLinks: z.record(z.string(), z.string().max(400)).optional(),
  seoTitle: z.string().trim().max(140).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  seoKeywords: z.array(z.string().trim().max(48)).max(12).optional(),
  geoDirectAnswer: z.string().trim().max(800).optional(),
  geoKeyTakeaways: z.array(z.string().trim().max(240)).max(8).optional(),
  faqItems: z
    .array(
      z.object({
        question: z.string().trim().min(2).max(200),
        answer: z.string().trim().min(2).max(600),
      })
    )
    .max(10)
    .optional(),
  wikilinks: z.array(z.string().trim().max(120)).max(24).optional(),
  sourceOrigin: z.enum(["seed", "imported_md", "imported_url", "manual"]).default("manual"),
  sourceExternalUrl: z.string().trim().max(600).optional(),
  editorialKind: z.enum(["empirical", "curated_til", "evergreen_synthesis"]).default("empirical"),
  maturityStage: z.enum(["seedling", "growing", "evergreen"]).default("evergreen"),
  evidenceChain: z
    .array(
      z.object({
        type: z.enum(["data", "repo", "screenshot", "failure_log", "paper"]),
        label: z.string().trim().min(1).max(160),
        url: z.string().trim().max(600).optional(),
        note: z.string().trim().max(400).default(""),
      })
    )
    .max(20)
    .optional(),
  explorableModelId: z.string().trim().max(120).optional(),
  bodyMarkdown: z.string().trim().min(10, "文章正文至少需要 10 个字符").max(120_000),
});

app.post("/api/blog/posts", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人或助教可创建、编辑或发布专栏文章。" });
    return;
  }
  const parsed = blogPostUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "文章字段格式无效。" });
    return;
  }
  try {
    const today = new Date().toISOString().slice(0, 10);
    const candidate = {
      ...parsed.data,
      publishedAt: parsed.data.publishedAt || today,
      updatedAt: parsed.data.updatedAt || today,
      readingMinutes: parsed.data.readingMinutes || 5,
    };
    if (candidate.status === "published") {
      const seoAudit = auditBlogSeoAndGeo(candidate);
      if (!seoAudit.readyForPublish) {
        const failed = seoAudit.checks.filter((c) => !c.passed).map((c) => c.label);
        res.status(400).json({
          error: `发布被内容契约门禁阻断：${failed.slice(0, 3).join("；")}`,
          seoAudit,
        });
        return;
      }
    }
    const saved = await upsertBlogPostToDb(candidate, req.authContext!.user.id);
    const baseUrl = resolveRequestBaseUrl(req);
    res.status(201).json({
      ok: true,
      post: saved,
      seoAudit: auditBlogSeoAndGeo(saved),
      ...(saved.status === "published"
        ? {
            activityPub: {
              noteId: `${baseUrl}/api/ap/notes/${encodeURIComponent(saved.slug)}`,
              outbox: `${baseUrl}/api/ap/outbox`,
              actor: `${baseUrl}/api/ap/actor`,
            },
          }
        : {}),
    });
  } catch (err) {
    console.error("[/api/blog/posts POST] error:", err);
    res.status(500).json({ error: "保存专栏文章失败。" });
  }
});

const blogBatchImportSchema = z.object({
  files: z
    .array(
      z.object({
        filename: z.string().trim().min(1).max(160),
        content: z.string().min(1).max(300_000),
      })
    )
    .min(1)
    .max(20),
  defaultStatus: z.enum(["published", "preview", "draft"]).default("draft"),
});

app.post("/api/blog/import", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人或助教可向公开专栏批量导入文章。" });
    return;
  }
  const parsed = blogBatchImportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "导入文件参数无效。" });
    return;
  }

  try {
    const importedPosts = [];
    for (const file of parsed.data.files) {
      const records = parseImportedBlogBundle(
        file.filename,
        file.content,
        parsed.data.defaultStatus
      );
      for (const rec of records) {
        const saved = await upsertBlogPostToDb(rec, req.authContext!.user.id);
        importedPosts.push(saved);
      }
    }
    res.status(201).json({
      ok: true,
      importedCount: importedPosts.length,
      posts: importedPosts,
    });
  } catch (err) {
    console.error("[/api/blog/import POST] error:", err);
    res.status(400).json({
      error: err instanceof Error ? `解析导入文件失败：${err.message}` : "解析导入文件失败。",
    });
  }
});

const blogUrlImportSchema = z.object({
  url: z.string().trim().min(8).max(600),
  status: z.enum(["published", "preview", "draft"]).default("draft"),
  series: z.string().trim().max(120).optional(),
  persist: z.boolean().default(true),
});

app.post("/api/blog/import-url", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人或助教可从外部 URL 导入文章。" });
    return;
  }
  const parsed = blogUrlImportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "URL 参数无效。" });
    return;
  }
  try {
    const imported = await importBlogPostFromExternalUrl({
      url: parsed.data.url,
      status: parsed.data.status,
      series: parsed.data.series,
    });
    if (imported.ok === false) {
      res.status(imported.status).json({ error: imported.error });
      return;
    }
    const post = parsed.data.persist
      ? await upsertBlogPostToDb(imported.post, req.authContext!.user.id)
      : imported.post;

    res.status(201).json({
      ok: true,
      fetchedLive: imported.fetchedLive,
      post,
      seoAudit: auditBlogSeoAndGeo(post),
    });
  } catch (err) {
    console.error("[/api/blog/import-url POST] error:", err);
    res.status(500).json({ error: "URL 抓取与 Markdown 转换失败。" });
  }
});

const blogSeoOptimizeSchema = z.object({
  title: z.string().trim().min(2).max(220),
  subtitle: z.string().trim().max(300).default(""),
  summary: z.string().trim().max(800).default(""),
  bodyMarkdown: z.string().trim().min(10).max(120_000),
  tags: z.array(z.string().trim().max(48)).max(12).default([]),
  relatedModuleIds: z.array(z.string().trim().max(24)).max(12).default([]),
  relatedCaseIds: z.array(z.string().trim().max(48)).max(12).default([]),
  slug: z.string().trim().max(120).optional(),
  version: z.string().trim().max(40).default("v1.0"),
});

app.post("/api/blog/seo-optimize", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人或助教可调用服务端 SEO / GEO 提炼优化。" });
    return;
  }
  const parsed = blogSeoOptimizeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "文章内容不足，无法分析。" });
    return;
  }
  try {
    const today = new Date().toISOString().slice(0, 10);
    const seedPost = parseMarkdownWithFrontmatter(parsed.data.bodyMarkdown, {
      defaultStatus: "draft",
    });
    const result = await enrichBlogSeoGeoWithAi({
      userId: req.authContext!.user.id,
      post: {
        ...seedPost,
        slug: parsed.data.slug || seedPost.slug,
        title: parsed.data.title,
        subtitle: parsed.data.subtitle || seedPost.subtitle,
        summary: parsed.data.summary || seedPost.summary,
        tags: parsed.data.tags.length > 0 ? parsed.data.tags : seedPost.tags,
        relatedModuleIds: parsed.data.relatedModuleIds,
        relatedCaseIds: parsed.data.relatedCaseIds,
        version: parsed.data.version,
        publishedAt: today,
        updatedAt: today,
        bodyMarkdown: parsed.data.bodyMarkdown,
      },
    });
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error("[/api/blog/seo-optimize POST] error:", err);
    res.status(500).json({ error: "生成 SEO / GEO 优化建议失败。" });
  }
});

app.delete("/api/blog/posts/:slug", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人或助教可删除已导入文章。" });
    return;
  }
  const slug = String(req.params.slug || "").trim();
  if (!slug) {
    res.status(400).json({ error: "文章 slug 无效。" });
    return;
  }
  try {
    const deleted = await deleteBlogPostFromDb(slug);
    res.json({ ok: true, deleted });
  } catch (err) {
    console.error("[/api/blog/posts/:slug DELETE] error:", err);
    res.status(500).json({ error: "删除文章失败。" });
  }
});

const blogCommentCreateSchema = z.object({
  content: z.string().trim().min(2, "请输入至少 2 个字的留言或问题").max(1200),
  authorName: z.string().trim().min(1).max(48).optional(),
  parentId: z.number().int().positive().nullable().optional(),
});

app.post("/api/blog/posts/:slug/comments", requireAuth, async (req: AuthedRequest, res: Response) => {
  const slug = String(req.params.slug || "").trim();
  const isStaff = canViewInstructorMaterials(req.authContext);
  const detail = await getMergedBlogPostDetailForViewer({ slug, isStaff, previewRequested: isStaff });
  if (!detail.found || !detail.post || detail.post.status !== "published") {
    res.status(404).json({ error: "仅可对已公开发布的专栏内容发表互动回复。" });
    return;
  }

  const parsed = blogCommentCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "评论内容格式无效。" });
    return;
  }

  try {
    const user = req.authContext!.user;
    const displayName =
      parsed.data.authorName ||
      user.displayName ||
      user.email.split("@")[0] ||
      "学习者";
    const created = await createBlogComment({
      postSlug: slug,
      userId: user.id,
      authorName: displayName,
      authorEmail: user.email,
      content: parsed.data.content,
      parentId: parsed.data.parentId ?? null,
      isAuthorReply: isStaff,
    });
    res.status(201).json({ ok: true, comment: created });
  } catch (err) {
    console.error("[/api/blog/posts/:slug/comments POST] error:", err);
    res.status(500).json({ error: "发表评论失败，请稍后重试。" });
  }
});

app.get(
  "/api/instructor/blog-comments",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅主讲人与助教可管理专栏互动回复。" });
      return;
    }
    try {
      const comments = await listRecentBlogCommentsForStaff();
      res.json({ ok: true, comments });
    } catch (err) {
      console.error("[/api/instructor/blog-comments GET] error:", err);
      res.status(500).json({ error: "加载专栏评论失败。" });
    }
  }
);

const commentModerationSchema = z.object({
  status: z.enum(["visible", "hidden", "pending_federation"]),
});

app.patch(
  "/api/instructor/blog-comments/:id",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅主讲人与助教可审核专栏评论。" });
      return;
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "评论 ID 无效。" });
      return;
    }
    const parsed = commentModerationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "审核状态无效。" });
      return;
    }
    try {
      const updated = await setBlogCommentModerationStatus(id, parsed.data.status);
      if (!updated) {
        res.status(404).json({ error: "未找到对应评论。" });
        return;
      }
      res.json({ ok: true, comment: updated });
    } catch (err) {
      console.error("[/api/instructor/blog-comments/:id PATCH] error:", err);
      res.status(500).json({ error: "更新评论状态失败。" });
    }
  }
);

// Controlled Teacher KB Ingestion Queue
app.get("/api/kb/approved-additions", optionalAuth, async (_req: Request, res: Response) => {
  try {
    const items = await listKbCandidates("approved");
    res.json({ ok: true, items });
  } catch (err) {
    console.warn("[/api/kb/approved-additions GET] DB unavailable, returning empty list:", err instanceof Error ? err.message : err);
    res.json({ ok: true, items: [] });
  }
});

app.get(
  "/api/instructor/kb-usage-stats",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅主讲人或助教可查看知识库学情统计。" });
      return;
    }
    try {
      const stats = await getTeacherKbUsageStats();
      res.json({ ok: true, stats });
    } catch (err) {
      console.error("[/api/instructor/kb-usage-stats GET] error:", err);
      res.status(500).json({ error: "加载知识库学情统计失败。" });
    }
  }
);

app.get(
  "/api/instructor/kb-candidates",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅主讲人或教务管理员可查看知识采集候选队列。" });
      return;
    }
    try {
      const statusParam =
        req.query.status === "pending" ||
        req.query.status === "approved" ||
        req.query.status === "rejected"
          ? req.query.status
          : undefined;
      const items = await listKbCandidates(statusParam);
      res.json({ ok: true, items });
    } catch (err) {
      console.error("[/api/instructor/kb-candidates GET] error:", err);
      res.status(500).json({ error: "加载知识采集候选列表失败。" });
    }
  }
);

const kbCandidateFetchSchema = z.object({
  sourceUrl: z.string().trim().min(8).max(600),
  manualTitle: z.string().trim().max(160).optional(),
  manualSummary: z.string().trim().max(1000).optional(),
  targetTrack: z.enum(["engineering", "runtime-domain"]).default("engineering"),
  proposedModules: z.array(z.string().trim().max(24)).max(8).default(["M1"]),
  versionTag: z.string().trim().max(32).optional(),
});

app.post(
  "/api/instructor/kb-candidates/fetch",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅主讲人或助教可执行教师知识库采集入库。" });
      return;
    }
    const parsed = kbCandidateFetchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "采集参数无效。" });
      return;
    }
    try {
      const result = await ingestKbCandidateFromUrl(parsed.data);
      if (result.ok === false) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.status(201).json(result);
    } catch (err) {
      console.error("[/api/instructor/kb-candidates/fetch POST] error:", err);
      res.status(500).json({ error: "抓取候选知识条目失败。" });
    }
  }
);

const kbCandidateReviewSchema = z.object({
  reviewStatus: z.enum(["approved", "rejected"]),
  title: z.string().trim().max(160).optional(),
  extractedSummary: z.string().trim().max(1000).optional(),
  versionTag: z.string().trim().max(32).optional(),
});

app.patch(
  "/api/instructor/kb-candidates/:id",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅主讲人可审校并发布教师知识库补充条目。" });
      return;
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "候选条目 ID 无效。" });
      return;
    }
    const parsed = kbCandidateReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "审校参数无效。" });
      return;
    }
    try {
      const updated = await reviewKbCandidate({
        candidateId: id,
        reviewStatus: parsed.data.reviewStatus,
        reviewedByUserId: req.authContext!.user.id,
        title: parsed.data.title,
        extractedSummary: parsed.data.extractedSummary,
        versionTag: parsed.data.versionTag,
      });
      if (!updated) {
        res.status(404).json({ error: "未找到该采集候选条目。" });
        return;
      }
      res.json({ ok: true, candidate: updated });
    } catch (err) {
      console.error("[/api/instructor/kb-candidates/:id PATCH] error:", err);
      res.status(500).json({ error: "审校候选条目失败。" });
    }
  }
);

// Student Personal Knowledge Vault (always accessible while user account exists, even if paid pass expired)
app.get("/api/vault/items", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const items = await listUserVaultItems(req.authContext!.user.id);
    res.json({ ok: true, items });
  } catch (err) {
    console.error("[/api/vault/items GET] error:", err);
    res.status(500).json({ error: "加载个人知识库失败。" });
  }
});

const vaultUpsertSchema = z.object({
  id: z.string().trim().max(120).optional(),
  title: z.string().trim().min(1, "请填写笔记标题").max(160),
  entryKind: z.enum(["concept", "project_note", "mistake", "clip", "qa"]).optional(),
  moduleCode: z.string().trim().max(32).optional(),
  tags: z.array(z.string().trim().max(32)).max(16).optional(),
  personalNotes: z.string().max(24000).optional(),
  personalQuestions: z.string().max(8000).optional(),
  sourceType: z
    .enum([
      "blog",
      "teacher_kb",
      "unit",
      "tutor",
      "manual",
      "teacher_pushed_proposal",
      "guidance_review",
    ])
    .optional(),
  sourceId: z.string().trim().max(160).optional(),
  sourceTitle: z.string().trim().max(200).optional(),
  sourceUrl: z.string().trim().max(300).optional(),
  sourceVersion: z.string().trim().max(40).optional(),
  sourceSnapshot: z.string().max(24000).optional(),
  archived: z.boolean().optional(),
});

app.post("/api/vault/items", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = vaultUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "个人知识条目格式无效。" });
    return;
  }
  try {
    const item = await upsertUserVaultItem(req.authContext!.user.id, {
      clientItemId: parsed.data.id,
      ...parsed.data,
    });
    res.status(201).json({ ok: true, item });
  } catch (err) {
    console.error("[/api/vault/items POST] error:", err);
    res.status(500).json({ error: "保存个人知识条目失败。" });
  }
});

const vaultPatchSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  entryKind: z.enum(["concept", "project_note", "mistake", "clip", "qa"]).optional(),
  moduleCode: z.string().trim().max(32).optional(),
  tags: z.array(z.string().trim().max(32)).max(16).optional(),
  personalNotes: z.string().max(24000).optional(),
  personalQuestions: z.string().max(8000).optional(),
  archived: z.boolean().optional(),
});

app.patch("/api/vault/items/:clientItemId", requireAuth, async (req: AuthedRequest, res: Response) => {
  const clientItemId = String(req.params.clientItemId || "").trim();
  const parsed = vaultPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "更新参数无效。" });
    return;
  }
  try {
    const item = await updateUserVaultItem(req.authContext!.user.id, clientItemId, parsed.data);
    if (!item) {
      res.status(404).json({ error: "未找到对应的个人知识条目。" });
      return;
    }
    res.json({ ok: true, item });
  } catch (err) {
    console.error("[/api/vault/items/:id PATCH] error:", err);
    res.status(500).json({ error: "更新个人知识条目失败。" });
  }
});

app.delete("/api/vault/items/:clientItemId", requireAuth, async (req: AuthedRequest, res: Response) => {
  const clientItemId = String(req.params.clientItemId || "").trim();
  try {
    const deleted = await deleteUserVaultItem(req.authContext!.user.id, clientItemId);
    if (!deleted) {
      res.status(404).json({ error: "未找到对应的个人知识条目。" });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/vault/items/:id DELETE] error:", err);
    res.status(500).json({ error: "删除个人知识条目失败。" });
  }
});

const vaultClipUrlSchema = z.object({
  url: z.string().trim().min(8, "请填写完整的 http(s) 网址").max(600),
  moduleCode: z.string().trim().max(32).optional().default("M1"),
  tags: z.array(z.string().trim().max(32)).max(12).optional().default([]),
  persist: z.boolean().optional().default(true),
});

app.post("/api/vault/clip-url", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = vaultClipUrlSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "URL 剪藏参数无效。" });
    return;
  }
  try {
    const imported = await importBlogPostFromExternalUrl({
      url: parsed.data.url,
      status: "draft",
    });
    if (imported.ok === false) {
      res.status(imported.status).json({ error: imported.error });
      return;
    }
    const sourceUrl = imported.post.sourceExternalUrl || parsed.data.url;
    const snapshot = imported.post.bodyMarkdown.slice(0, 24000);
    const title = imported.post.title.slice(0, 160);

    if (!parsed.data.persist) {
      res.json({
        ok: true,
        fetchedLive: imported.fetchedLive,
        preview: {
          title,
          entryKind: "clip" as const,
          moduleCode: parsed.data.moduleCode,
          tags: parsed.data.tags,
          sourceType: "manual" as const,
          sourceUrl,
          sourceTitle: title,
          sourceSnapshot: snapshot,
        },
      });
      return;
    }

    const item = await upsertUserVaultItem(req.authContext!.user.id, {
      title,
      entryKind: "clip",
      moduleCode: parsed.data.moduleCode,
      tags: parsed.data.tags,
      personalNotes: "",
      personalQuestions: "",
      sourceType: "manual",
      sourceId: `url-${Date.now()}`,
      sourceTitle: title,
      sourceUrl,
      sourceVersion: "v1.0",
      sourceSnapshot: snapshot,
    });
    res.status(201).json({ ok: true, fetchedLive: imported.fetchedLive, item });
  } catch (err) {
    console.error("[/api/vault/clip-url POST] error:", err);
    res.status(500).json({ error: "网页剪藏失败，请稍后重试。" });
  }
});

const vaultResolveUpdateSchema = z.object({
  action: z.enum(["snapshot_only", "append_to_notes"]),
});

app.post(
  "/api/vault/items/:clientItemId/resolve-update",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const clientItemId = String(req.params.clientItemId || "").trim();
    const parsed = vaultResolveUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "版本同步动作参数无效。" });
      return;
    }
    try {
      const item = await resolveVaultSourceUpdate({
        userId: req.authContext!.user.id,
        clientItemId,
        action: parsed.data.action,
      });
      if (!item) {
        res.status(404).json({ error: "未找到对应的个人知识条目。" });
        return;
      }
      res.json({ ok: true, item });
    } catch (err) {
      console.error("[/api/vault/items/:id/resolve-update POST] error:", err);
      res.status(500).json({ error: "同步来源版本快照失败。" });
    }
  }
);

const vaultImportSchema = z.object({
  items: z.array(vaultUpsertSchema).max(100),
});

app.post("/api/vault/import", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = vaultImportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "导入数据结构不合法，每次最多导入 100 条。" });
    return;
  }
  try {
    const imported = await batchImportUserVaultItems(req.authContext!.user.id, parsed.data.items);
    res.status(201).json({ ok: true, importedCount: imported.length, items: imported });
  } catch (err) {
    console.error("[/api/vault/import POST] error:", err);
    res.status(500).json({ error: "导入个人知识库失败。" });
  }
});

app.get("/api/vault/export", requireAuth, async (req: AuthedRequest, res: Response) => {
  const format = req.query.format === "json" ? "json" : "markdown";
  try {
    const bundle = await exportUserVaultBundle(req.authContext!.user.id, format);
    res.setHeader("Content-Type", bundle.contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${bundle.filename}"`);
    res.send(bundle.body);
  } catch (err) {
    console.error("[/api/vault/export GET] error:", err);
    res.status(500).json({ error: "导出个人知识库失败。" });
  }
});

app.get("/api/vault/proposals", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const proposals = await listUserVaultProposals(req.authContext!.user.id);
    res.json({ ok: true, proposals });
  } catch (err) {
    console.error("[/api/vault/proposals GET] error:", err);
    res.status(500).json({ error: "加载梳理建议列表失败。" });
  }
});

const generateProposalSchema = z
  .object({
    targetClientItemId: z.string().trim().max(120).optional(),
    mode: z.enum(["single", "batch"]).optional(),
  })
  .optional();

app.post("/api/vault/proposals/generate", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const parsed = generateProposalSchema.safeParse(req.body);
    const body = parsed.success ? parsed.data : undefined;
    const snapshot = await getRequestAccessPolicy(req);
    const dailyLimitOverride =
      snapshot.accessTier === "free"
        ? 5
        : snapshot.accessTier === "single_course"
        ? 15
        : 40;
    const result = await generateVaultOrganizerProposals({
      userId: req.authContext!.user.id,
      dailyLimitOverride,
      targetClientItemId: body?.targetClientItemId,
      mode: body?.mode,
    });
    res.status(201).json({ ok: true, ...result });
  } catch (err) {
    console.error("[/api/vault/proposals/generate POST] error:", err);
    res.status(500).json({ error: "生成个人知识梳理建议失败。" });
  }
});

app.post("/api/vault/proposals/:id/apply", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "建议 ID 无效。" });
    return;
  }
  try {
    const result = await applyVaultProposal(req.authContext!.user.id, id);
    if (!result) {
      res.status(404).json({ error: "建议不存在或已处理。" });
      return;
    }
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error("[/api/vault/proposals/:id/apply POST] error:", err);
    res.status(500).json({ error: "应用梳理建议失败。" });
  }
});

app.post("/api/vault/proposals/:id/revert", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "建议 ID 无效。" });
    return;
  }
  try {
    const result = await revertVaultProposal(req.authContext!.user.id, id);
    if (!result) {
      res.status(404).json({ error: "建议不存在或无法撤销。" });
      return;
    }
    res.json({ ok: true, ...result });
  } catch (err) {
    console.error("[/api/vault/proposals/:id/revert POST] error:", err);
    res.status(500).json({ error: "撤销梳理建议失败。" });
  }
});

app.post("/api/vault/proposals/:id/dismiss", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "建议 ID 无效。" });
    return;
  }
  try {
    const proposal = await dismissVaultProposal(req.authContext!.user.id, id);
    if (!proposal) {
      res.status(404).json({ error: "建议不存在或已处理。" });
      return;
    }
    res.json({ ok: true, proposal });
  } catch (err) {
    console.error("[/api/vault/proposals/:id/dismiss POST] error:", err);
    res.status(500).json({ error: "忽略梳理建议失败。" });
  }
});

// ---------- Custom Project Proposals, Teacher Confirmation Push & Async Guidance (v2.1) ----------

const draftProposalSchema = z.object({
  proposalId: z.number().int().positive().optional(),
  title: z.string().max(140).optional(),
  projectGoal: z.string().min(6).max(1500),
  backgroundLevel: z.enum(["non_tech", "beginner", "engineer"]).default("beginner"),
  expectedOutcome: z.string().max(600).optional(),
  sourceArticleSlug: z.string().max(160).optional(),
});

const submitProposalReviewSchema = z.object({
  title: z.string().max(140).optional(),
  projectGoal: z.string().min(6).max(1500).optional(),
  expectedOutcome: z.string().max(600).optional(),
  clarificationNote: z.string().max(1000).optional(),
});

const staffClarifyProposalSchema = z.object({
  note: z.string().min(4).max(1000),
});

const staffConfirmPushSchema = z.object({
  summary: z.string().max(800).optional(),
  recommendedModuleIds: z.array(z.string().min(1).max(32)).min(1).max(14),
  moduleReasons: z.record(z.string(), z.string().max(300)).optional(),
  teacherGuidanceNote: z.string().min(4).max(2000),
  starterSpecOutline: z.string().max(3000).optional(),
  starterRulesHint: z.string().max(1200).optional(),
  milestones: z
    .array(
      z.object({
        step: z.number().int().positive(),
        title: z.string().min(1).max(120),
        deliverable: z.string().min(1).max(240),
      })
    )
    .max(5)
    .optional(),
});

const createGuidanceSchema = z.object({
  proposalId: z.number().int().positive().nullable().optional(),
  workspaceId: z.number().int().positive().nullable().optional(),
  moduleId: z.string().max(32).optional(),
  guidanceMode: z.enum(["async_review", "milestone_gate", "live_1on1"]).default("async_review"),
  parentRequestId: z.number().int().positive().nullable().optional(),
  title: z.string().min(3).max(140),
  blockerQuestion: z.string().min(8).max(1500),
  learnerAttempt: z.string().max(1500).optional(),
  contextSnapshot: z.string().max(2000).optional(),
});

const patchGuidanceSchema = z.object({
  action: z.enum(["append", "cancel"]),
  extraAttempt: z.string().max(1000).optional(),
});

const staffReplyGuidanceSchema = z.object({
  replyMarkdown: z.string().min(6).max(4000),
});

app.get("/api/proposals", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const proposals = await listProposalsForUser(req.authContext!.user.id);
    res.json({ ok: true, proposals });
  } catch (err) {
    console.error("[/api/proposals GET] error:", err);
    res.status(500).json({ error: "加载我的定制项目列表失败。" });
  }
});

app.post("/api/proposals/analyze-draft", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = draftProposalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "项目描述参数不完整或超过字数上限（最多 1500 字）。" });
    return;
  }
  try {
    const result = await createOrUpdateAiDraftProposal(req.authContext!.user.id, parsed.data);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ ok: true, proposal: result.proposal });
  } catch (err) {
    console.error("[/api/proposals/analyze-draft POST] error:", err);
    res.status(500).json({ error: "生成项目分析草案失败。" });
  }
});

app.post("/api/proposals/:id/submit-review", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "项目提案 ID 无效。" });
    return;
  }
  const parsed = submitProposalReviewSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: "提交审校的补充字段不合法。" });
    return;
  }
  try {
    const result = await submitProposalToTeacherQueue(req.authContext!, id, parsed.data);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    console.error("[/api/proposals/:id/submit-review POST] error:", err);
    res.status(500).json({ error: "提交给老师审校失败。" });
  }
});

app.post("/api/proposals/:id/launch-workspace", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "项目提案 ID 无效。" });
    return;
  }
  try {
    const result = await createWorkspaceFromConfirmedProposal(req.authContext!.user.id, id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(result.alreadyExisted ? 200 : 201).json({
      ok: true,
      alreadyExisted: result.alreadyExisted,
      workspace: result.workspace,
    });
  } catch (err) {
    console.error("[/api/proposals/:id/launch-workspace POST] error:", err);
    res.status(500).json({ error: "从确认方案创建工作区失败。" });
  }
});

app.post("/api/workspaces/:id/ack-proposal-version", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "工作区 ID 无效。" });
    return;
  }
  try {
    const result = await acknowledgeProposalWorkspaceVersion(req.authContext!.user.id, id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, workspace: result.workspace });
  } catch (err) {
    console.error("[/api/workspaces/:id/ack-proposal-version POST] error:", err);
    res.status(500).json({ error: "确认已查看新版本方案失败。" });
  }
});

app.post("/api/proposals/:id/withdraw", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "项目提案 ID 无效。" });
    return;
  }
  try {
    const result = await withdrawOrDeleteProposal(req.authContext!.user.id, id, "withdraw");
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    console.error("[/api/proposals/:id/withdraw POST] error:", err);
    res.status(500).json({ error: "撤回项目提案失败。" });
  }
});

app.delete("/api/proposals/:id", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "项目提案 ID 无效。" });
    return;
  }
  try {
    const result = await withdrawOrDeleteProposal(req.authContext!.user.id, id, "delete");
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, deleted: true });
  } catch (err) {
    console.error("[/api/proposals/:id DELETE] error:", err);
    res.status(500).json({ error: "删除项目提案失败。" });
  }
});

app.get("/api/guidance", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const requests = await listUserGuidanceRequests(req.authContext!.user.id);
    res.json({ ok: true, requests });
  } catch (err) {
    console.error("[/api/guidance GET] error:", err);
    res.status(500).json({ error: "加载异步指导记录失败。" });
  }
});

app.post("/api/guidance", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = createGuidanceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "请填写有效的指导主题（至少 3 字）与问题描述（8–1500 字）。" });
    return;
  }
  try {
    const entitlement = await getRequestAccessPolicy(req);
    const result = await createAsyncGuidanceRequest(
      req.authContext!.user.id,
      parsed.data,
      entitlement.accessTier
    );
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ ok: true, request: result.request });
  } catch (err) {
    console.error("[/api/guidance POST] error:", err);
    res.status(500).json({ error: "提交异步指导请求失败。" });
  }
});

app.patch("/api/guidance/:id", requireAuth, async (req: AuthedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "指导请求 ID 无效。" });
    return;
  }
  const parsed = patchGuidanceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "更新动作参数无效。" });
    return;
  }
  try {
    const result = await updateUserGuidanceRequest(
      req.authContext!.user.id,
      id,
      parsed.data.action,
      parsed.data.extraAttempt
    );
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, request: result.request });
  } catch (err) {
    console.error("[/api/guidance/:id PATCH] error:", err);
    res.status(500).json({ error: "更新指导请求状态失败。" });
  }
});

app.get("/api/custom-alerts", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const summary = await getUserUnreadCustomAlerts(req.authContext!.user.id);
    res.json({ ok: true, ...summary });
  } catch (err) {
    console.error("[/api/custom-alerts GET] error:", err);
    res.status(500).json({ error: "加载状态提醒失败。" });
  }
});

app.post("/api/custom-alerts/mark-read", requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    await markUserCustomAlertsRead(req.authContext!.user.id);
    res.json({ ok: true });
  } catch (err) {
    console.error("[/api/custom-alerts/mark-read POST] error:", err);
    res.status(500).json({ error: "标记已读失败。" });
  }
});

// Instructor / TA / Admin queues for custom proposals & async guidance
app.get("/api/instructor/proposals", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可访问定制项目审校队列。" });
    return;
  }
  try {
    const proposals = await listProposalsForStaff();
    res.json({ ok: true, proposals });
  } catch (err) {
    console.error("[/api/instructor/proposals GET] error:", err);
    res.status(500).json({ error: "加载教师定制项目队列失败。" });
  }
});

app.post("/api/instructor/proposals/:id/claim", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可执行认领操作。" });
    return;
  }
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "提案 ID 无效。" });
    return;
  }
  try {
    const result = await claimProposalForStaff(ctx, id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    console.error("[/api/instructor/proposals/:id/claim POST] error:", err);
    res.status(500).json({ error: "认领提案失败。" });
  }
});

app.post("/api/instructor/proposals/:id/clarify", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可退回补充。" });
    return;
  }
  const id = Number(req.params.id);
  const parsed = staffClarifyProposalSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: "退回补充说明参数无效（4–1000 字）。" });
    return;
  }
  try {
    const result = await requestProposalClarificationByStaff(ctx, id, parsed.data.note);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    console.error("[/api/instructor/proposals/:id/clarify POST] error:", err);
    res.status(500).json({ error: "退回补充操作失败。" });
  }
});

app.post("/api/instructor/proposals/:id/confirm-push", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可确认并推送定制方案。" });
    return;
  }
  const id = Number(req.params.id);
  const parsed = staffConfirmPushSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: "确认推送参数无效，请至少选择 1 个模块并填写破局指导。" });
    return;
  }
  try {
    const result = await confirmAndPushProposalByStaff(ctx, id, parsed.data);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    console.error("[/api/instructor/proposals/:id/confirm-push POST] error:", err);
    res.status(500).json({ error: "确认推送定制方案失败。" });
  }
});

app.get("/api/instructor/guidance", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可访问异步指导队列。" });
    return;
  }
  try {
    const requests = await listGuidanceRequestsForStaff();
    res.json({ ok: true, requests });
  } catch (err) {
    console.error("[/api/instructor/guidance GET] error:", err);
    res.status(500).json({ error: "加载异步指导队列失败。" });
  }
});

app.post("/api/instructor/guidance/:id/claim", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可认领指导请求。" });
    return;
  }
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "指导请求 ID 无效。" });
    return;
  }
  try {
    const result = await claimGuidanceRequestForStaff(ctx, id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, request: result.request });
  } catch (err) {
    console.error("[/api/instructor/guidance/:id/claim POST] error:", err);
    res.status(500).json({ error: "认领指导请求失败。" });
  }
});

app.post("/api/instructor/guidance/:id/reply", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可提交指导批复。" });
    return;
  }
  const id = Number(req.params.id);
  const parsed = staffReplyGuidanceSchema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: "指导批复内容须在 6 到 4000 字之间。" });
    return;
  }
  try {
    const result = await replyAndCompleteGuidanceByStaff(ctx, id, parsed.data.replyMarkdown);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, request: result.request });
  } catch (err) {
    console.error("[/api/instructor/guidance/:id/reply POST] error:", err);
    res.status(500).json({ error: "发送指导批复失败。" });
  }
});

app.get("/api/instructor/custom-capacity", requireAuth, async (req: AuthedRequest, res: Response) => {
  const ctx = req.authContext!;
  if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
    res.status(403).json({ error: "仅主讲人或助教可查看容量与耗时复盘数据。" });
    return;
  }
  try {
    const summary = await getStaffCustomCapacitySummary();
    res.json({ ok: true, summary });
  } catch (err) {
    console.error("[/api/instructor/custom-capacity GET] error:", err);
    res.status(500).json({ error: "加载项目定制与异步指导容量指标失败。" });
  }
});

// ============================================================
// Dual-Bayesian Living Courseware, IAIF & Cognitive Fog APIs (v4.1)
// ============================================================

app.get("/api/living-courseware/m1", optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const tddInvariants = runM1KernelTddInvariants();
    if (!req.authContext?.user?.id) {
      res.json({
        ok: true,
        courseware: M1_LIVING_COURSEWARE_PUBLIC,
        tddInvariants,
        learnerBundle: null,
      });
      return;
    }
    const learnerBundle = await getLearnerLivingStateBundle(req.authContext.user.id);
    res.json({
      ok: true,
      courseware: M1_LIVING_COURSEWARE_PUBLIC,
      tddInvariants,
      learnerBundle,
    });
  } catch (err) {
    console.error("[/api/living-courseware/m1 GET] error:", err);
    res.status(500).json({ error: "加载 M1 活体认知课件失败。" });
  }
});

const epistemicProfileSchema = z.object({
  rPrecisionRecall: z.number().min(0).max(1).optional(),
  presentationOrder: z.enum(["evidence_first", "concept_first"]).optional(),
  scaffoldingBudget: z.number().min(0).max(1).optional(),
  deliberatelyUnaware: z.boolean().optional(),
});

app.post(
  "/api/living-courseware/epistemic-profile",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = epistemicProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "认识论配置向量参数无效。" });
      return;
    }
    try {
      const state = await updateLearnerEpistemicProfile({
        userId: req.authContext!.user.id,
        epistemicProfile: parsed.data,
      });
      res.json({ ok: true, state });
    } catch (err) {
      console.error("[/api/living-courseware/epistemic-profile POST] error:", err);
      res.status(500).json({ error: "更新认识论偏好与独立思考开关失败。" });
    }
  }
);

const probeSchema = z.object({
  selectedOptionIndex: z.number().int().min(0).max(3),
  confidenceRating: z.number().int().min(1).max(5).default(3),
  hesitationMs: z.number().int().min(0).max(600000).optional(),
});

app.post(
  "/api/living-courseware/prior-probe",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = probeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "先验直觉测绘参数无效。" });
      return;
    }
    try {
      const result = await submitPriorProbeAssessment({
        userId: req.authContext!.user.id,
        ...parsed.data,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error("[/api/living-courseware/prior-probe POST] error:", err);
      res.status(500).json({ error: "记录课前先验直觉失败。" });
    }
  }
);

const sampleSchema = z.object({
  params: z.object({
    specBoundaryStrictness: z.number().min(0).max(100),
    priorEvidenceAnchoring: z.number().min(0).max(100),
    counterexampleFriction: z.number().min(0).max(100),
    aiAutonomyDelegation: z.number().min(0).max(100),
  }),
  branchLabel: z.string().trim().max(80).optional(),
  isRepairAction: z.boolean().optional(),
  hesitationMs: z.number().int().min(0).max(600000).optional(),
});

app.post(
  "/api/living-courseware/sample",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = sampleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "沙盒主动采样参数不合法。" });
      return;
    }
    try {
      const result = await recordSamplingStepAndEvaluateIaif({
        userId: req.authContext!.user.id,
        ...parsed.data,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error("[/api/living-courseware/sample POST] error:", err);
      res.status(500).json({ error: "记录主动采样与 IAIF 推理失败。" });
    }
  }
);

app.post(
  "/api/living-courseware/comprehension-gate",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = probeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "理解门控作答参数无效。" });
      return;
    }
    try {
      const result = await submitComprehensionGateAssessment({
        userId: req.authContext!.user.id,
        ...parsed.data,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error("[/api/living-courseware/comprehension-gate POST] error:", err);
      res.status(500).json({ error: "提交 5 秒理解门控失败。" });
    }
  }
);

const feynmanSchema = z.object({
  learnerRuleText: z.string().trim().min(10, "请填写至少 10 个字的契约规则修正方案").max(2500),
});

app.post(
  "/api/living-courseware/feynman-debug",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = feynmanSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "规则修正文本无效。" });
      return;
    }
    try {
      const result = await submitFeynmanDebugCalibration({
        userId: req.authContext!.user.id,
        learnerRuleText: parsed.data.learnerRuleText,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error("[/api/living-courseware/feynman-debug POST] error:", err);
      res.status(500).json({ error: "运行反教 AI 规则校准失败。" });
    }
  }
);

app.post(
  "/api/living-courseware/delayed-retrieval",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = probeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "延迟去脚手架回访参数无效。" });
      return;
    }
    try {
      const result = await submitDelayedRetrievalAssessment({
        userId: req.authContext!.user.id,
        ...parsed.data,
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      console.error("[/api/living-courseware/delayed-retrieval POST] error:", err);
      res.status(500).json({ error: "提交延迟去脚手架回访失败。" });
    }
  }
);

app.get(
  "/api/instructor/cognitive-fog",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const ctx = req.authContext!;
    if (!ctx.isAdmin && !ctx.isInstructorOrTa) {
      res.status(403).json({ error: "仅主讲人、助教或教务管理员可查看全班认知迷雾热图。" });
      return;
    }
    try {
      const cohortIdRaw =
        typeof req.query.cohortId === "string" ? Number(req.query.cohortId) : undefined;
      const cohortId =
        Number.isInteger(cohortIdRaw) && (cohortIdRaw as number) > 0
          ? (cohortIdRaw as number)
          : undefined;
      // Non-admin staff may only see learners in their assigned cohorts.
      const scopedCohortIds = ctx.isAdmin
        ? cohortId
          ? [cohortId]
          : undefined
        : (ctx.assignedCohortIds || []).filter((id) =>
            cohortId ? id === cohortId : true
          );
      if (!ctx.isAdmin && (!scopedCohortIds || scopedCohortIds.length === 0)) {
        res.status(403).json({ error: "当前账号未分配可查看的班级，无法加载认知迷雾。" });
        return;
      }
      const overview = await getInstructorCognitiveFogOverview({
        cohortIds: scopedCohortIds,
        highRiskThreshold: COGNITIVE_DEBT_HIGH_RISK_THRESHOLD,
      });
      res.json({ ok: true, overview });
    } catch (err) {
      console.error("[/api/instructor/cognitive-fog GET] error:", err);
      res.status(500).json({ error: "加载全班认知迷雾图谱失败。" });
    }
  }
);

// ============================================================
// v2.2 LectureMD One-Source-Five-Projections, Read-Only MCP & Co-Thinking APIs
// ============================================================

app.get(
  "/api/curriculum/modules/:moduleId/lecture-md",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const mode = req.query.mode === "instructor" ? "instructor" : "student";
    const cohortId = req.query.cohortId ? Number(req.query.cohortId) : null;
    try {
      const access = await getRequestAccessPolicy(req);
      const result = await getAuthorizedLectureMd({
        moduleId,
        authContext: req.authContext,
        hasPaidAccess: access.hasModuleAccess(moduleId),
        mode,
        cohortId: Number.isInteger(cohortId) && cohortId! > 0 ? cohortId : null,
      });
      if (!result.found) {
        res.status(404).json({ error: "未找到该模块的详细 MD 讲义。" });
        return;
      }
      // Response is per-viewer (access, notes, prior commitments) => private + short TTL; ETag lets
      // the client revalidate cheaply with If-None-Match (304).
      sendJsonWithEtag(
        req,
        res,
        { ok: true, ...result },
        { cacheControl: "private, max-age=5, must-revalidate", vary: "Authorization" }
      );
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId/lecture-md GET] error:", err);
      res.status(500).json({ error: "加载模块化详讲讲义失败。" });
    }
  }
);

const priorCommitSchema = z.object({
  hookBlockId: z.string().min(2).max(120),
  choiceOrHypothesis: z.string().min(1).max(1000),
  confidenceScore: z.number().int().min(1).max(5).optional(),
});

app.post(
  "/api/curriculum/modules/:moduleId/prior-commit",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const parsed = priorCommitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "请提交有效的先验预测选项或假设内容。" });
      return;
    }
    try {
      const access = await getRequestAccessPolicy(req);
      if (!isFreeTrialModule(moduleId) && !access.hasModuleAccess(moduleId)) {
        res.status(403).json({ error: "请先解锁该模块后再提交先验预测。" });
        return;
      }
      const result = await commitLecturePrior({
        userId: req.authContext!.user.id,
        moduleId,
        ...parsed.data,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId/prior-commit POST] error:", err);
      res.status(500).json({ error: "提交先验预测失败。" });
    }
  }
);

const verifyParsonsSchema = z.object({
  blockId: z.string().min(2).max(120),
  submittedIds: z.array(z.string().min(1).max(140)).min(1).max(30),
});

app.post(
  "/api/curriculum/modules/:moduleId/verify-parsons",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const parsed = verifyParsonsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "请提交至少 1 项顺序排列步骤。" });
      return;
    }
    try {
      const access = await getRequestAccessPolicy(req);
      if (!isFreeTrialModule(moduleId) && !access.hasModuleAccess(moduleId)) {
        res.status(403).json({ error: "请先解锁该模块后再校验重排练习。" });
        return;
      }
      const result = verifyLectureParsonsSubmission({
        moduleId,
        ...parsed.data,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId/verify-parsons POST] error:", err);
      res.status(500).json({ error: "校验顺序重排练习失败。" });
    }
  }
);

const localTraceSchema = z.object({
  diffStat: z.string().min(4).max(1200),
  testOutput: z.string().min(4).max(2000),
  jsonlTrace: z.string().max(4000).optional(),
});

app.post(
  "/api/curriculum/modules/:moduleId/verify-local-trace",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const parsed = localTraceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "请填写 git diff --stat 与测试输出摘要。" });
      return;
    }
    try {
      const result = await recordLocalIdeTrace({
        userId: req.authContext!.user.id,
        moduleId,
        ...parsed.data,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId/verify-local-trace POST] error:", err);
      res.status(500).json({ error: "保存本地验证轨迹失败。" });
    }
  }
);

const githubAttestationSchema = z.object({
  repoSlug: z.string().min(3).max(160),
  commitSha: z.string().min(7).max(64),
  runId: z.string().min(1).max(64),
  passedGates: z.array(z.string().max(80)).min(1).max(20),
  bundleHash: z.string().max(128).optional(),
  userId: z.number().int().positive().optional(),
});

app.post(
  "/api/curriculum/modules/m13-eng/github-attestation",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    const oidcSecret = process.env.GITHUB_ATTESTATION_WEBHOOK_SECRET?.trim();
    const authBearer = req.headers.authorization || "";
    if (oidcSecret && authBearer !== `Bearer ${oidcSecret}` && !req.authContext?.user.id) {
      res.status(401).json({ error: "缺少有效 GitHub OIDC 或已登录凭证。" });
      return;
    }
    const parsed = githubAttestationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "GitHub Actions 执行背书参数不完整。" });
      return;
    }
    try {
      const result = await recordGithubActionsAttestation({
        ...parsed.data,
        userId: req.authContext?.user.id ?? parsed.data.userId ?? null,
      });
      res.json(result);
    } catch (err) {
      console.error("[/api/curriculum/modules/m13-eng/github-attestation POST] error:", err);
      res.status(500).json({ error: "记录 GitHub Actions OIDC 执行背书失败。" });
    }
  }
);

const lectureNotesSchema = z.object({
  sectionId: z.string().max(80).optional(),
  hypothesisMarkdown: z.string().max(6000).optional(),
});

app.put(
  "/api/curriculum/modules/:moduleId/lecture-notes",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const parsed = lectureNotesSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "笔记内容长度超过限制。" });
      return;
    }
    try {
      const result = await saveLearnerLectureNote({
        userId: req.authContext!.user.id,
        moduleId,
        ...parsed.data,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId/lecture-notes PUT] error:", err);
      res.status(500).json({ error: "保存三层讲义笔记失败。" });
    }
  }
);

app.get(
  "/api/curriculum/modules/:moduleId/lecture-md/export",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const formatRaw = String(req.query.format || "md");
    const format: "md" | "typst" | "socratic-pack" | "promptfoo" =
      formatRaw === "typst" || formatRaw === "socratic-pack" || formatRaw === "promptfoo"
        ? formatRaw
        : "md";
    try {
      const access = await getRequestAccessPolicy(req);
      const isStaff = canViewInstructorMaterials(req.authContext);
      const result = await exportLectureArtifactForViewer({
        moduleId,
        format,
        userId: req.authContext?.user.id,
        hasPaidAccess: access.hasModuleAccess(moduleId),
        isStaff,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.setHeader("Content-Type", result.contentType);
      res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
      res.send(result.content);
    } catch (err) {
      console.error("[/api/curriculum/modules/:moduleId/lecture-md/export GET] error:", err);
      res.status(500).json({ error: "导出讲义工程资产失败。" });
    }
  }
);

// MCP courseware contract routes live in ./routes/mcp.ts
app.use(mcpRouter);

app.post("/api/staff/books/ingest", requireAuth, async (req: AuthedRequest, res: Response) => {
  if (!canViewInstructorMaterials(req.authContext)) {
    res.status(403).json({ error: "仅主讲人、助教或管理员可入库书目索引。" });
    return;
  }
  const bookId = String(req.body?.bookId || "").trim();
  const targetModules = Array.isArray(req.body?.targetModules)
    ? req.body.targetModules.map((m: unknown) => String(m))
    : [];
  if (!bookId) {
    res.status(400).json({ error: "请提供 bookId。" });
    return;
  }
  const result = await ingestBookIndexEntry({
    bookId,
    edition: req.body?.edition ? String(req.body.edition) : undefined,
    targetModules,
    chapterSummary: req.body?.chapterSummary ? String(req.body.chapterSummary) : undefined,
  });
  res.json(result);
});

app.get(
  "/api/staff/modules/:moduleId/evidence-patches",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅教研人员可查看原书证据补丁。" });
      return;
    }
    const moduleId = String(req.params.moduleId || "").trim().toLowerCase();
    const result = await listAndSeedEvidencePatches(moduleId);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  }
);

app.post(
  "/api/staff/books/:bookId/tombstone",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅教研人员可执行书目 Tombstone 标记。" });
      return;
    }
    const bookId = String(req.params.bookId || "").trim();
    const supersededByBookId = req.body?.supersededByBookId
      ? String(req.body.supersededByBookId)
      : undefined;
    const result = await markBookTombstoneAndScanImpact({ bookId, supersededByBookId });
    res.json(result);
  }
);

app.post(
  "/api/staff/cohorts/:cohortId/upgrade-lecture-pin",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅教研人员可升级班级讲义锁定版本。" });
      return;
    }
    const cohortId = Number(req.params.cohortId);
    if (!Number.isInteger(cohortId) || cohortId <= 0) {
      res.status(400).json({ error: "班级 ID 无效。" });
      return;
    }
    const moduleId = req.body?.moduleId ? String(req.body.moduleId) : undefined;
    const result = await upgradeCohortBundlePin({ cohortId, moduleId });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  }
);

// ==================== Three-Track Syllabi, Internal Instructor Docs & Assessment Gates ====================

app.get("/api/tracks/public", (_req: Request, res: Response) => {
  res.json({
    tracks: getAllPublicTrackSyllabi(),
  });
});

app.get(
  "/api/instructor/internal-docs",
  requireAuth,
  (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅内部讲师与管理员可查阅控制面架构手册与母库索引。" });
      return;
    }
    res.json({
      docs: loadInternalInstructorDocs(),
    });
  }
);

app.get(
  "/api/assessment-gates/me",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const userId = req.authContext!.user.id;
    const rows = await db
      .select()
      .from(trackAssessmentGates)
      .where(eq(trackAssessmentGates.learnerId, userId))
      .orderBy(desc(trackAssessmentGates.updatedAt));
    res.json({ gates: rows });
  }
);

app.post(
  "/api/assessment-gates/submit",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = z
      .object({
        trackId: TrackIdSchema,
        processArtifactUrl: z.string().url("请填写有效的产出链接地址。"),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "参数格式有误。" });
      return;
    }
    const userId = req.authContext!.user.id;
    const existing = await db
      .select()
      .from(trackAssessmentGates)
      .where(
        and(
          eq(trackAssessmentGates.learnerId, userId),
          eq(trackAssessmentGates.trackId, parsed.data.trackId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      const current = existing[0];
      const nextState = resolveCertificationState({
        processArtifactSubmitted: true,
        inClassGatePassed: current.inClassGatePassed,
        delayedMasteryPassed: current.delayedMasteryPassed,
      });
      const [updated] = await db
        .update(trackAssessmentGates)
        .set({
          processArtifactSubmitted: true,
          processArtifactUrl: parsed.data.processArtifactUrl,
          certificationState: nextState,
          updatedAt: new Date(),
        })
        .where(eq(trackAssessmentGates.id, current.id))
        .returning();
      res.json({ gate: updated });
      return;
    }

    const [created] = await db
      .insert(trackAssessmentGates)
      .values({
        learnerId: userId,
        trackId: parsed.data.trackId,
        processArtifactSubmitted: true,
        processArtifactUrl: parsed.data.processArtifactUrl,
        inClassGatePassed: false,
        delayedMasteryPassed: false,
        certificationState: "pending",
      })
      .returning();
    res.json({ gate: created });
  }
);

app.post(
  "/api/instructor/assessment-gates/:learnerId/review",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅讲师与管理员可核验结业硬门。" });
      return;
    }
    const learnerId = Number(req.params.learnerId);
    if (!Number.isInteger(learnerId) || learnerId <= 0) {
      res.status(400).json({ error: "学员 ID 无效。" });
      return;
    }
    const parsed = z
      .object({
        trackId: TrackIdSchema,
        inClassGatePassed: z.boolean(),
        delayedMasteryPassed: z.boolean(),
        reviewerNote: z.string().max(1000).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "核验参数无效。" });
      return;
    }

    const existing = await db
      .select()
      .from(trackAssessmentGates)
      .where(
        and(
          eq(trackAssessmentGates.learnerId, learnerId),
          eq(trackAssessmentGates.trackId, parsed.data.trackId)
        )
      )
      .limit(1);

    const processArtifactSubmitted = existing[0]?.processArtifactSubmitted ?? false;
    const certificationState = resolveCertificationState({
      processArtifactSubmitted,
      inClassGatePassed: parsed.data.inClassGatePassed,
      delayedMasteryPassed: parsed.data.delayedMasteryPassed,
    });

    if (existing.length > 0) {
      const [updated] = await db
        .update(trackAssessmentGates)
        .set({
          inClassGatePassed: parsed.data.inClassGatePassed,
          delayedMasteryPassed: parsed.data.delayedMasteryPassed,
          certificationState,
          reviewerNote: parsed.data.reviewerNote ?? existing[0].reviewerNote,
          reviewedByUserId: req.authContext!.user.id,
          updatedAt: new Date(),
        })
        .where(eq(trackAssessmentGates.id, existing[0].id))
        .returning();
      res.json({ gate: updated });
      return;
    }

    const [created] = await db
      .insert(trackAssessmentGates)
      .values({
        learnerId,
        trackId: parsed.data.trackId,
        processArtifactSubmitted: false,
        inClassGatePassed: parsed.data.inClassGatePassed,
        delayedMasteryPassed: parsed.data.delayedMasteryPassed,
        certificationState,
        reviewerNote: parsed.data.reviewerNote,
        reviewedByUserId: req.authContext!.user.id,
      })
      .returning();
    res.json({ gate: created });
  }
);

// ==================== Phase 2 Interactive Sandboxes (Track 02 & Track 03) ====================

app.post(
  "/api/sandbox/multi-model-compare",
  optionalAuth,
  async (req: AuthedRequest, res: Response) => {
    const parsed = MultiModelCompareRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "对比输入参数有误。" });
      return;
    }
    const result = await runMultiModelCompareSandbox(parsed.data);
    res.json(result);
  }
);

app.post(
  "/api/sandbox/u09-dyno/run",
  optionalAuth,
  (req: AuthedRequest, res: Response) => {
    const parsed = U09DynoRunRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "测功机运行参数有误。" });
      return;
    }
    const result = runU09BombDisposalDyno(parsed.data);
    res.json(result);
  }
);

app.post("/api/seo-aeo-geo/audit", optionalAuth, (req: AuthedRequest, res: Response) => {
  const parsed = z
    .object({
      brandName: z.string().trim().min(1).max(120),
      targetKeywords: z.array(z.string().trim().max(48)).max(12).optional(),
      tldrSummary: z.string().trim().max(600).default(""),
      bodyMarkdown: z.string().trim().min(10).max(120_000),
      faqItems: z
        .array(z.object({ question: z.string().max(300), answer: z.string().max(2000) }))
        .max(20)
        .optional(),
      hasSchemaJsonLd: z.boolean().optional(),
      hasLlmsTxt: z.boolean().optional(),
      aiCrawlersAllowed: z.boolean().optional(),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "SEO/AEO/GEO 审计参数无效。" });
    return;
  }
  const report = evaluateEnterpriseSeoAeoGeo(parsed.data);
  res.json({ ok: true, report });
});

app.use("/api", (_req: Request, res: Response) => {
  res.status(404).json({ error: "API 路由不存在。" });
});

