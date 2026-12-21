import type { Stage4PilotMetricsSummary } from "@/data/pilotMetrics";
import type {
  CompiledInstructorSnapshot,
  CompiledLectureStudentAst,
  EvidencePatchCardPayload,
} from "@/data/lectureTypes";
import type {
  EvidenceTraceabilityChain,
  IsolatedRunnerContract,
  ModuleProgressStage,
  ProjectLifecycleState,
  SubmissionHistoryStatItem,
  TraceableEvalSummary,
} from "@/data/projectTemplatesPublic";
import { getAuthHeaders } from "@/lib/authTokenStore";

export class ApiError extends Error {
  status: number;
  code?: string;
  audit?: StaticAuditResultPayload;
  /** 完整的错误响应体（如发布被拦截时附带的 report），供调用方读取附加字段。 */
  body?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code?: string,
    audit?: StaticAuditResultPayload,
    body?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.audit = audit;
    this.body = body;
  }
}

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const baseHeaders: Record<string, string> = {};
  if (init.body && typeof init.body === "string") {
    baseHeaders["Content-Type"] = "application/json";
  }
  const authHeaders = await getAuthHeaders(baseHeaders);
  const res = await fetch(url, {
    ...init,
    headers: {
      ...authHeaders,
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    code?: string;
    audit?: StaticAuditResultPayload;
  } & T;

  if (!res.ok) {
    throw new ApiError(
      payload.error || `请求失败 (HTTP ${res.status})`,
      res.status,
      payload.code,
      payload.audit,
      payload as unknown as Record<string, unknown>
    );
  }
  return payload as T;
}

export interface CatalogPrice {
  id: number;
  productId: number;
  label: string;
  billingCycle: string;
  amountCents: number;
  currency: string;
  durationDays: number;
  active: boolean;
}

export interface CatalogProduct {
  id: number;
  slug: string;
  title: string;
  description: string;
  productType: string;
  scopeType: string;
  scopeRef: string;
  active: boolean;
  prices: CatalogPrice[];
}

export interface PublicModuleOverview {
  id: string;
  code: string;
  order: number;
  trackId: string;
  title: string;
  audience: string;
  prerequisites: string[];
  prerequisiteModuleIds: string[];
  prerequisiteSkillIds: string[];
  grantsSkillIds: string[];
  learningObjectives: string[];
  estimatedMinutes: number;
  slideCount: number;
  labIds: string[];
  deliverables: string[];
  boundaryNote: string;
  isFreeTrial: boolean;
  unlocked: boolean;
}

export interface CatalogResponse {
  products: CatalogProduct[];
  activeCohorts: Array<{
    id: number;
    code: string;
    title: string;
    startDate: string;
    endDate: string;
    maxSeats: number;
    status: string;
  }>;
  curriculum: {
    curriculumVersion: string;
    quizVersion: string;
    modules: PublicModuleOverview[];
  };
  hasPaidAccess: boolean;
  accessTier?:
    | "free"
    | "single_course"
    | "self_paced"
    | "cohort_mentored"
    | "enterprise_training"
    | "staff";
  unlockedModuleIds?: string[];
  canSubmitToCohort?: boolean;
  hasExpiredPaidEntitlement?: boolean;
  latestExpiredAt?: string | null;
  canAccessPersonalVault?: boolean;
}

export interface AuthSessionData {
  user: {
    id: number;
    uid: string;
    email: string;
    phone?: string | null;
    displayName: string;
    avatarUrl: string;
  };
  authMethod?: "email_otp" | "phone_otp" | "firebase";
  authPolicy?: {
    primary: "email_otp";
    channels?: string[];
    secondary: "firebase_auth";
    deprecated: string[];
  };
  roles: string[];
  isAdmin: boolean;
  isInstructorOrTa: boolean;
  assignedCohortIds: number[];
  canClaimInitialAdmin: boolean;
  adminBootstrapRequiresToken?: boolean;
  hasPaidAccess: boolean;
  accessTier?:
    | "free"
    | "single_course"
    | "self_paced"
    | "cohort_mentored"
    | "enterprise_training"
    | "staff";
  unlockedModuleIds?: string[];
  canSubmitToCohort?: boolean;
  allowedCohortCodes?: string[];
  hasExpiredPaidEntitlement?: boolean;
  latestExpiredAt?: string | null;
  canAccessPersonalVault?: boolean;
  entitlements: Array<{
    id: number;
    productId: number;
    productType?: string;
    productTitle?: string;
    scopeType: string;
    scopeRef: string;
    status: string;
    validFrom: string;
    validUntil: string | null;
    isCurrentlyValid?: boolean;
  }>;
  cohortEnrolled: boolean;
  cohorts: LearnerCohortItem[];
}

export interface LearnerCohortMilestone {
  id: number;
  cohortId: number;
  moduleId: string;
  title: string;
  dueDate: string;
  sortOrder: number;
  latestSubmissionStatus: string | null;
  isOverdue: boolean;
}

export interface LearnerCohortItem {
  id: number;
  code: string;
  title: string;
  startDate: string;
  endDate: string;
  status: string;
  enrollment?: {
    id: number;
    targetPathId: string;
    status: string;
  };
  milestones: LearnerCohortMilestone[];
}

export interface SubmissionRecord {
  id: number;
  userId: number;
  cohortId: number | null;
  milestoneId: number | null;
  moduleId: string;
  labId: string | null;
  curriculumVersion: string;
  artifactTitle: string;
  artifactText: string;
  artifactUrl: string | null;
  staticAuditJson: Record<string, unknown> | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionReviewRecord {
  id: number;
  submissionId: number;
  reviewerUserId: number;
  decision: string;
  feedbackMarkdown: string;
  grantedSkillId: string | null;
  createdAt: string;
}

export interface SanitizedQuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  reviewTarget?: {
    label: string;
    labId?: string;
    moduleId?: string;
  };
}

export interface QuizGradeResponse {
  ok: true;
  quizVersion: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  weakTopics: string[];
  questionResults: Array<{
    questionId: string;
    topic: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
    reviewTarget?: {
      label: string;
      labId?: string;
      moduleId?: string;
    };
    remediationAction: string;
  }>;
}

export function fetchCatalog() {
  return apiFetch<CatalogResponse>("/api/catalog");
}

export function submitInquiry(payload: {
  name: string;
  contact: string;
  organization?: string;
  inquiryType: "cohort" | "enterprise" | "school";
  message: string;
}) {
  return apiFetch<{ ok: true; id: number }>("/api/inquiries", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMySession() {
  return apiFetch<AuthSessionData>("/api/auth/me");
}

export function claimFirstAdminApi(bootstrapToken?: string) {
  return apiFetch<{ ok: true; role: string }>("/api/auth/claim-admin", {
    method: "POST",
    body: JSON.stringify(bootstrapToken ? { bootstrapToken } : {}),
  });
}

export type AuthOtpMode = "login" | "register" | "auto";

export interface AuthOtpOptions {
  mode?: AuthOtpMode;
  displayName?: string;
}

export interface EmailOtpRequestResponse {
  ok: true;
  deliveryMode: "email" | "dev_preview";
  expiresInSeconds: number;
  cooldownSeconds: number;
  devPreviewCode?: string;
}

export function requestEmailOtpApi(email: string, options: AuthOtpOptions = {}) {
  return apiFetch<EmailOtpRequestResponse>("/api/auth/email/request-otp", {
    method: "POST",
    body: JSON.stringify({
      email,
      ...(options.mode ? { mode: options.mode } : {}),
      ...(options.displayName ? { displayName: options.displayName } : {}),
    }),
  });
}

export function verifyEmailOtpApi(email: string, code: string, options: AuthOtpOptions = {}) {
  return apiFetch<{
    ok: true;
    token: string;
    isNewUser?: boolean;
    user: {
      id: number;
      email: string;
      displayName: string;
      avatarUrl: string;
    };
  }>("/api/auth/email/verify-otp", {
    method: "POST",
    body: JSON.stringify({
      email,
      code,
      ...(options.mode ? { mode: options.mode } : {}),
      ...(options.displayName ? { displayName: options.displayName } : {}),
    }),
  });
}

export interface PhoneOtpRequestResponse {
  ok: true;
  deliveryMode: "sms" | "dev_preview";
  maskedPhone: string;
  expiresInSeconds: number;
  cooldownSeconds: number;
  devPreviewCode?: string;
}

export function requestPhoneOtpApi(phone: string, options: AuthOtpOptions = {}) {
  return apiFetch<PhoneOtpRequestResponse>("/api/auth/phone/request-otp", {
    method: "POST",
    body: JSON.stringify({
      phone,
      ...(options.mode ? { mode: options.mode } : {}),
      ...(options.displayName ? { displayName: options.displayName } : {}),
    }),
  });
}

export function verifyPhoneOtpApi(phone: string, code: string, options: AuthOtpOptions = {}) {
  return apiFetch<{
    ok: true;
    token: string;
    isNewUser?: boolean;
    user: {
      id: number;
      email: string;
      phone: string | null;
      displayName: string;
      avatarUrl: string;
    };
  }>("/api/auth/phone/verify-otp", {
    method: "POST",
    body: JSON.stringify({
      phone,
      code,
      ...(options.mode ? { mode: options.mode } : {}),
      ...(options.displayName ? { displayName: options.displayName } : {}),
    }),
  });
}

export function registerWithPasswordApi(payload: {
  username: string;
  password: string;
  displayName?: string;
}) {
  return apiFetch<{
    ok: true;
    token: string;
    isNewUser?: boolean;
    user: {
      id: number;
      email: string;
      displayName: string;
      avatarUrl: string;
    };
  }>("/api/auth/password/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginWithPasswordApi(payload: {
  username: string;
  password: string;
}) {
  return apiFetch<{
    ok: true;
    token: string;
    isNewUser?: boolean;
    user: {
      id: number;
      email: string;
      displayName: string;
      avatarUrl: string;
    };
  }>("/api/auth/password/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface InstructorLessonPhasePayload {
  phaseIndex: string;
  title: string;
  durationMinutes: number;
  goal: string;
  instructorAction: string;
  liveRepoCue: string;
  facilitationPrompt: string;
}

export interface InstructorPatternPilotScriptPayload {
  moduleId: "m3" | "m5" | "m8" | "m9";
  pairTitle: string;
  lessonTitle: string;
  totalMinutes: 90;
  preClassMaterialsNote: string;
  phases: InstructorLessonPhasePayload[];
  overAbstractionRedFlags: string[];
  oralDefenseQuestions: string[];
}

export function fetchAuthorizedModuleDetail(moduleId: string) {
  return apiFetch<{
    found: true;
    allowed: true;
    curriculumVersion: string;
    instructorAuthorized: boolean;
    simulationDisclaimer?: string;
    module: Record<string, unknown>;
    teachingPackage: Record<string, unknown> | null;
    patternPilotScript?: InstructorPatternPilotScriptPayload | null;
  }>(`/api/curriculum/modules/${encodeURIComponent(moduleId)}`);
}

export function fetchInstructorLessonPlanMarkdownApi(moduleId: string, planId?: string) {
  const qs = planId ? `?planId=${encodeURIComponent(planId)}` : "";
  return apiFetch<{ ok: true; filename: string; markdown: string }>(
    `/api/curriculum/modules/${encodeURIComponent(moduleId)}/lesson-plan${qs}`
  );
}

export function fetchInstructorHandbookMarkdownApi(selectedPlanByModule?: Record<string, string>) {
  const qs =
    selectedPlanByModule && Object.keys(selectedPlanByModule).length > 0
      ? `?plans=${encodeURIComponent(JSON.stringify(selectedPlanByModule))}`
      : "";
  return apiFetch<{ ok: true; filename: string; markdown: string }>(
    `/api/curriculum/instructor-handbook${qs}`
  );
}

export function fetchSanitizedQuiz(moduleId: string) {
  return apiFetch<{
    found: true;
    allowed: true;
    quizVersion: string;
    quiz: {
      moduleId: string;
      moduleNumber: number;
      moduleTitle: string;
      subtitle: string;
      questions: SanitizedQuizQuestion[];
    };
  }>(`/api/quizzes/${encodeURIComponent(moduleId)}`);
}

export interface SingleQuestionCheckResponse {
  ok: true;
  moduleId: string;
  questionId: string;
  topic: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
  reviewTarget?: {
    label: string;
    labId?: string;
    moduleId?: string;
  };
  remediationAction: string;
}

export function checkSingleQuizQuestionApi(
  moduleId: string,
  questionId: string,
  selectedIndex: number
) {
  return apiFetch<SingleQuestionCheckResponse>(
    `/api/quizzes/${encodeURIComponent(moduleId)}/check-question`,
    {
      method: "POST",
      body: JSON.stringify({ questionId, selectedIndex }),
    }
  );
}

export interface PreviewM1QuizResponse {
  ok: true;
  moduleId: "m1";
  answeredCount: number;
  correctCount: number;
  totalCount: number;
  scorePct: number;
  questionResults: Array<{
    questionId: string;
    topic: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
    reviewTarget?: {
      label: string;
      labId?: string;
      moduleId?: string;
    };
    remediationAction: string;
  }>;
}

export function previewM1QuizApi(answers: Record<string, number>) {
  return apiFetch<PreviewM1QuizResponse>("/api/quizzes/m1/preview-grade", {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
}

export function submitQuizAnswers(moduleId: string, answers: Record<string, number>) {
  return apiFetch<QuizGradeResponse>(`/api/quizzes/${encodeURIComponent(moduleId)}/submit`, {
    method: "POST",
    body: JSON.stringify({ answers }),
  });
}

export function fetchWorkspaceCloudState() {
  return apiFetch<{
    curriculumVersion: string;
    completedUnitIds: Record<string, boolean>;
    dodCheckedByUnit: Record<string, string[]>;
    selectedPlanByModule: Record<string, string>;
    practiceNotes: Record<
      string,
      {
        artifactDraft: string;
        reflectionNote: string;
        selectedTransferTier?: string;
        updatedAt: string;
        untrustedLegacy?: boolean;
      }
    >;
    customKbEntries: Array<{
      id: string;
      title: string;
      moduleCode: string;
      category: string;
      scope: string;
      content: string;
      cautionNote: string;
      updatedAt: string;
    }>;
    latestQuizByModule: Record<
      string,
      {
        moduleId: string;
        quizVersion: string;
        scorePct: number;
        correctCount: number;
        totalCount: number;
        passed: boolean;
        weakTopics: string[];
        answers: Record<string, number>;
        createdAt: string;
      }
    >;
    verifiedSkills: Record<
      string,
      {
        skillId: string;
        method: string;
        evidenceSummary: string;
        curriculumVersion: string;
        verifiedAt: string;
      }
    >;
    moduleStageById?: Record<string, ModuleProgressStage>;
  }>("/api/workspace/state");
}

export function saveWorkspaceUnitProgress(payload: {
  moduleId: string;
  unitId: string;
  planId: string;
  completed?: boolean;
  dodChecked?: string[];
  artifactDraft?: string;
  reflectionNote?: string;
  selectedTransferTier?: string | null;
}) {
  return apiFetch<{ ok: true }>("/api/workspace/progress", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function importLegacyWorkspace(payload: {
  completedUnitIds: Record<string, boolean>;
  dodCheckedByUnit: Record<string, string[]>;
  practiceNotes: Record<
    string,
    {
      artifactDraft?: string;
      reflectionNote?: string;
      selectedTransferTier?: string;
    }
  >;
  customKbEntries: Array<{
    id: string;
    title: string;
    moduleCode: string;
    category: string;
    scope: string;
    content: string;
    cautionNote: string;
    updatedAt: string;
  }>;
}) {
  return apiFetch<{
    ok: true;
    importedUnits: number;
    importedKb: number;
    note: string;
  }>("/api/workspace/import-legacy", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveCustomKbEntry(payload: {
  clientEntryId: string;
  title: string;
  moduleCode: string;
  category: string;
  scope: string;
  content: string;
  cautionNote: string;
}) {
  return apiFetch<{ ok: true }>("/api/workspace/kb", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteCustomKbEntry(clientEntryId: string) {
  return apiFetch<{ ok: true }>(`/api/workspace/kb/${encodeURIComponent(clientEntryId)}`, {
    method: "DELETE",
  });
}

export function previewSkillDiagnosticApi(skillId: string, answers: Record<string, number>) {
  return apiFetch<{
    ok: true;
    passed: boolean;
    results: Array<{ id: string; isCorrect: boolean; explanation: string }>;
  }>("/api/skills/diagnostic/preview", {
    method: "POST",
    body: JSON.stringify({ skillId, answers }),
  });
}

export function submitSkillDiagnostic(skillId: string, answers: Record<string, number>) {
  return apiFetch<{
    ok: true;
    passed: boolean;
    results: Array<{ id: string; isCorrect: boolean; explanation: string }>;
    grant: {
      skillId: string;
      method: string;
      evidenceSummary: string;
      grantedAt: string;
    } | null;
  }>("/api/skills/diagnostic", {
    method: "POST",
    body: JSON.stringify({ skillId, answers }),
  });
}

export function fetchBillingHistory() {
  return apiFetch<{
    orders: Array<{
      id: number;
      orderNo: string;
      productId: number;
      priceId: number;
      cohortId: number | null;
      amountCents: number;
      currency: string;
      provider: string;
      status: string;
      paidAt: string | null;
      createdAt: string;
    }>;
    entitlements: Array<{
      id: number;
      productId: number;
      scopeType: string;
      scopeRef: string;
      status: string;
      validFrom: string;
      validUntil: string | null;
    }>;
  }>("/api/billing/me");
}

export function createOrder(payload: {
  priceId: number;
  provider?: "stripe" | "alipay" | "wechat" | "redeem_code";
  cohortId?: number;
}) {
  return apiFetch<{
    ok: true;
    order: {
      id: number;
      orderNo: string;
      amountCents: number;
      currency: string;
      status: string;
      provider: string;
    };
  }>("/api/billing/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function redeemCode(code: string) {
  return apiFetch<{
    ok: true;
    product: CatalogProduct;
    entitlement: { id: number; validUntil: string | null };
  }>("/api/billing/redeem", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

export interface StaticAuditFindingItem {
  id: string;
  ruleId: string;
  severity: "blocking" | "warning";
  title: string;
  detail: string;
}

export interface StaticAuditResultPayload {
  passed: boolean;
  blockingCount: number;
  warningCount: number;
  findings: StaticAuditFindingItem[];
  changedFiles: string[];
  auditedAt: string;
  ruleVersion?: string;
  verificationMode?: string;
}

export interface StaticAuditRunRecord {
  id: number;
  userId: number;
  workspaceId: number | null;
  submissionId: number | null;
  moduleId: string;
  passed: boolean;
  blockingCount: number;
  warningCount: number;
  findingsJson: StaticAuditFindingItem[];
  changedFilesJson: string[];
  createdAt: string;
}

export interface AiPrereviewPayload {
  advisoryOnly: boolean;
  generatedAt: string;
  generatedByUserId: number;
  usedAiModel: boolean;
  staticPassed: boolean;
  warningCount: number;
  draftMarkdown: string;
}

export interface SubmissionEvidenceRecord {
  id: number;
  submissionId: number;
  workspaceId: number | null;
  specSnapshot: string;
  rulesSnapshot: string;
  changedFilesJson: string[];
  diffSummary: string;
  testCommandLog: string;
  handoffSummary: string;
  evalRunId: number | null;
  staticAuditRunId: number | null;
  aiPrereviewJson: AiPrereviewPayload | null;
  createdAt: string;
}

export function fetchMyCohorts() {
  return apiFetch<{
    enrolled: boolean;
    blobUploadEnabled?: boolean;
    cohorts: LearnerCohortItem[];
    submissions: SubmissionRecord[];
    reviewsBySubmissionId: Record<number, SubmissionReviewRecord[]>;
    evidenceBySubmissionId?: Record<number, SubmissionEvidenceRecord>;
    auditBySubmissionId?: Record<number, StaticAuditRunRecord>;
    evalBySubmissionId?: Record<number, TraceableEvalSummary>;
    traceabilityBySubmissionId?: Record<number, EvidenceTraceabilityChain>;
  }>("/api/cohorts/my");
}

export function uploadSubmissionAttachment(payload: {
  filename: string;
  contentType: string;
  contentBase64: string;
}) {
  return apiFetch<{
    ok: true;
    url: string;
    pathname: string;
    size: number;
  }>("/api/submissions/upload", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitCohortWork(payload: {
  cohortId?: number | null;
  milestoneId?: number | null;
  moduleId: string;
  labId?: string | null;
  artifactTitle: string;
  artifactText: string;
  artifactUrl?: string | null;
  workspaceId?: number | null;
  specSnapshot?: string;
  rulesSnapshot?: string;
  changedFiles?: string[];
  diffSummary?: string;
  testCommandLog?: string;
  handoffSummary?: string;
  decisionRationale?: string;
  knownLimitations?: string;
  evalRunId?: number | null;
}) {
  return apiFetch<{
    ok: true;
    submission: SubmissionRecord;
    audit?: StaticAuditRunRecord;
  }>("/api/submissions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface InstructorCockpitSubmission extends SubmissionRecord {
  learnerEmail: string;
  learnerName: string;
  cohortTitle: string;
  milestoneTitle: string;
  reviews: SubmissionReviewRecord[];
  evidence?: SubmissionEvidenceRecord | null;
  latestAudit?: StaticAuditRunRecord | null;
  linkedEvalRun?: TraceableEvalSummary | null;
  humanEvidenceNotes?: {
    decisionRationale: string;
    knownLimitations: string;
  } | null;
  traceabilityChain?: EvidenceTraceabilityChain;
  simulationDisclaimer?: string;
}

export interface InstructorCockpitOverdueItem {
  cohortId: number;
  cohortTitle: string;
  milestoneId: number;
  milestoneTitle: string;
  moduleId: string;
  dueDate: string;
  userId: number;
  learnerName: string;
  learnerEmail: string;
}

export interface InstructorCockpitResponse {
  scopedCohortCount: number;
  cohorts: Array<{
    id: number;
    code: string;
    title: string;
    startDate: string;
    endDate: string;
    learnerCount: number;
    milestones: Array<{
      id: number;
      moduleId: string;
      title: string;
      dueDate: string;
    }>;
  }>;
  queues: {
    submitted: InstructorCockpitSubmission[];
    overdue: InstructorCockpitOverdueItem[];
    changes_requested: InstructorCockpitSubmission[];
    approved: InstructorCockpitSubmission[];
  };
  skills: Array<{ id: string; title: string; shortLabel: string }>;
}

export function fetchInstructorCockpit() {
  return apiFetch<InstructorCockpitResponse>("/api/instructor/cockpit");
}

export function reviewSubmission(
  submissionId: number,
  payload: {
    decision: "changes_requested" | "approved";
    feedbackMarkdown: string;
    grantSkillId?: string | null;
  }
) {
  return apiFetch<{ ok: true; submission: SubmissionRecord }>(
    `/api/instructor/submissions/${submissionId}/review`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export interface AdminOverviewResponse {
  users: Array<{
    id: number;
    email: string;
    displayName: string;
    roles: string[];
    createdAt: string;
  }>;
  products: CatalogProduct[];
  prices: CatalogPrice[];
  entitlements: Array<{
    id: number;
    userId: number;
    productId: number;
    scopeType: string;
    scopeRef: string;
    status: string;
    validFrom: string;
    validUntil: string | null;
  }>;
  orders: Array<{
    id: number;
    orderNo: string;
    userId: number;
    productId: number;
    amountCents: number;
    currency: string;
    provider: string;
    status: string;
    createdAt: string;
  }>;
  redeemCodes: Array<{
    id: number;
    code: string;
    productId: number;
    priceId: number;
    cohortId: number | null;
    maxUses: number;
    usedCount: number;
    expiresAt: string | null;
  }>;
  cohorts: Array<{
    id: number;
    code: string;
    title: string;
    startDate: string;
    endDate: string;
    maxSeats: number;
    status: string;
    milestones: Array<{ id: number; title: string; moduleId: string; dueDate: string }>;
    instructors: Array<{ id: number; userId: number; staffRole: string }>;
    enrollments: Array<{ id: number; userId: number; targetPathId: string; status: string }>;
  }>;
  inquiries: Array<{
    id: number;
    name: string;
    contact: string;
    organization: string;
    inquiryType: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
}

export function fetchAdminOverview() {
  return apiFetch<AdminOverviewResponse>("/api/admin/overview");
}

export function adminUpdateRole(payload: {
  email: string;
  role: "learner" | "ta" | "instructor" | "admin";
  action: "add" | "remove";
}) {
  return apiFetch<{ ok: true }>("/api/admin/roles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminGrantEntitlementApi(payload: {
  email: string;
  productId: number;
  durationDays: number;
  cohortId?: number;
}) {
  return apiFetch<{ ok: true }>("/api/admin/entitlements/grant", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminRevokeEntitlementApi(
  entitlementId: number,
  status: "refunded" | "revoked"
) {
  return apiFetch<{ ok: true }>(
    `/api/admin/entitlements/${entitlementId}/revoke`,
    {
      method: "POST",
      body: JSON.stringify({ status }),
    }
  );
}

export function adminCreateRedeemCodeApi(payload: {
  productId: number;
  priceId: number;
  cohortId?: number;
  maxUses: number;
}) {
  return apiFetch<{
    ok: true;
    redeemCode: { id: number; code: string; maxUses: number };
  }>("/api/admin/redeem-codes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminCreateCohortApi(payload: {
  code: string;
  title: string;
  startDate: string;
  endDate: string;
  maxSeats: number;
}) {
  return apiFetch<{ ok: true }>("/api/admin/cohorts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminAssignInstructorApi(
  cohortId: number,
  payload: { email: string; staffRole: "instructor" | "ta" }
) {
  return apiFetch<{ ok: true }>(
    `/api/admin/cohorts/${cohortId}/instructors`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function adminEnrollLearnerApi(
  cohortId: number,
  payload: {
    email: string;
    targetPathId: "non-tech" | "indie-dev" | "eng-team" | "cs-student";
  }
) {
  return apiFetch<{ ok: true }>(`/api/admin/cohorts/${cohortId}/enroll`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminConfirmOrderApi(orderId: number) {
  return apiFetch<{ ok: true }>(`/api/admin/orders/${orderId}/confirm`, {
    method: "POST",
  });
}

export function adminCancelOrderApi(orderId: number) {
  return apiFetch<{ ok: true }>(`/api/admin/orders/${orderId}/cancel`, {
    method: "POST",
  });
}

export function adminCreateMilestoneApi(
  cohortId: number,
  payload: {
    title: string;
    moduleId: string;
    dueDate: string;
    sortOrder?: number;
  }
) {
  return apiFetch<{ ok: true }>(`/api/admin/cohorts/${cohortId}/milestones`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminUpdateInquiryStatusApi(
  inquiryId: number,
  status: "new" | "contacted" | "closed"
) {
  return apiFetch<{ ok: true }>(`/api/admin/inquiries/${inquiryId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// Coding Everything: Starter Kits, Project Workspaces & Server Static Audit
export interface ProjectTemplateRecord {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  trackType: string;
  targetModuleId: string;
  allowedGlobsJson: string[];
  blockedPathsJson: string[];
  firstHourChecklistJson: string[];
  starterSpecMarkdown: string;
  starterRulesContent: string;
  boundaryDisclaimer: string;
  active: boolean;
}

export interface ProjectWorkspaceRecord {
  id: number;
  userId: number;
  templateId: number | null;
  proposalId?: number | null;
  appliedProposalVersion?: number;
  cohortId: number | null;
  title: string;
  repoUrl: string;
  specMarkdown: string;
  rulesMarkdown: string;
  handoffMarkdown: string;
  firstHourCheckedJson: string[];
  lifecycleState: ProjectLifecycleState;
  createdAt: string;
  updatedAt: string;
  template?: ProjectTemplateRecord | null;
  latestAudit?: StaticAuditRunRecord | null;
  latestEval?: EvalRunRecord | null;
  submissionCount?: number;
}

export interface EvalCaseReport {
  id: string;
  query: string;
  retrievedDocIds: string[];
  passed: boolean;
  note: string;
  reason?: string;
}

export interface EvalSuiteReport {
  datasetSlug: string;
  datasetTitle: string;
  datasetVersion: string;
  evalPolicyVersion?: string;
  curriculumVersion?: string;
  verificationMode?: string;
  isolatedRunnerStatus?: string;
  moduleId: string;
  recallAtK: number;
  citationPrecision: number;
  aclLeakCount: number;
  staleRecallCount: number;
  refusalAccuracy: number;
  loopCircuitBreakRate: number;
  passed: boolean;
  caseReports: EvalCaseReport[];
  simulationDisclaimer?: string;
}

export interface EvalRunRecord {
  id: number;
  userId: number;
  workspaceId: number | null;
  datasetSlug: string;
  moduleId: string;
  recallAtK: number;
  citationPrecision: number;
  aclLeakCount: number;
  staleRecallCount: number;
  refusalAccuracy: number;
  loopCircuitBreakRate: number;
  passed: boolean;
  reportJson: {
    datasetTitle?: string;
    datasetVersion?: string;
    evalPolicyVersion?: string;
    curriculumVersion?: string;
    verificationMode?: string;
    isolatedRunnerStatus?: string;
    caseReports?: EvalCaseReport[];
    simulationDisclaimer?: string | null;
  };
  createdAt: string;
}

export interface TutorCitationItem {
  sourceId: string;
  sourceKind?: "course_kb" | "blog" | "personal_vault";
  label: string;
  moduleId: string;
  unitId?: string;
  labId?: string;
  sourceUrl?: string;
  excerpt: string;
}

export interface TutorAskResponse {
  ok: true;
  refused: boolean;
  refusalReason?: string;
  mode?: "ai_grounded" | "retrieval_only" | "quota_exhausted" | "refused";
  unavailableReason?: string;
  answer: string;
  citations: TutorCitationItem[];
  nextPractice: {
    label: string;
    moduleId: string;
    labId?: string;
    actionHint: string;
  } | null;
  usedAiModel: boolean;
  remainingToday?: number;
}

export interface ExamQuestionPrompt {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  index: number;
}

export interface ExamSessionRecord {
  id: number;
  userId: number;
  moduleId: string;
  quizVersion: string;
  questionIdsJson: string[];
  currentIndex: number;
  answersJson: Record<string, number>;
  scorePct: number;
  passed: boolean;
  weakTopicsJson: string[];
  status: string;
  startedAt: string;
  completedAt: string | null;
}

export interface AdminPilotMetrics {
  totalWorkspaces: number;
  completedProjects: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  changesRequestedSubmissions: number;
  submissionPassRatePct: number;
  totalAudits: number;
  blockedAudits: number;
  staticBlockRatePct: number;
  totalReviews: number;
  totalEvalRuns: number;
  passedEvalRuns: number;
  completedExams: number;
  passedExams: number;
  totalAiCalls: number;
  prereviewCalls: number;
  tutorCalls: number;
  stage4?: Stage4PilotMetricsSummary;
}

export function fetchProjectTemplatesApi() {
  return apiFetch<{ ok: true; templates: ProjectTemplateRecord[] }>(
    "/api/projects/templates"
  );
}

export function fetchProjectWorkspacesApi() {
  return apiFetch<{
    ok: true;
    curriculumVersion?: string;
    staticAuditRuleVersion?: string;
    evalPolicyVersion?: string;
    isolatedRunnerContract?: IsolatedRunnerContract;
    templates: ProjectTemplateRecord[];
    workspaces: ProjectWorkspaceRecord[];
    submissions?: SubmissionHistoryStatItem[];
    recentAudits: StaticAuditRunRecord[];
    recentEvals: EvalRunRecord[];
  }>("/api/projects/workspaces");
}

export function createProjectWorkspaceApi(payload: {
  templateSlug: string;
  title?: string;
  cohortId?: number | null;
  repoUrl?: string;
}) {
  return apiFetch<{
    ok: true;
    workspace: ProjectWorkspaceRecord;
    template: ProjectTemplateRecord;
  }>("/api/projects/workspaces", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateProjectWorkspaceApi(
  workspaceId: number,
  payload: {
    title?: string;
    repoUrl?: string;
    specMarkdown?: string;
    rulesMarkdown?: string;
    handoffMarkdown?: string;
    firstHourChecked?: string[];
    markArchived?: boolean;
  }
) {
  return apiFetch<{ ok: true; workspace: ProjectWorkspaceRecord }>(
    `/api/projects/workspaces/${workspaceId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function fetchProjectArchiveApi(workspaceId: number) {
  return apiFetch<{ ok: true; filename: string; markdown: string }>(
    `/api/projects/workspaces/${workspaceId}/archive`
  );
}

export function runServerStaticAuditApi(payload: {
  workspaceId?: number | null;
  moduleId: string;
  codeOrArtifactText: string;
  specText?: string;
  rulesText?: string;
  diffSummary?: string;
  testCommandLog?: string;
  changedFiles?: string[];
  allowedGlobs?: string[];
  blockedPaths?: string[];
  requireProjectStructure?: boolean;
}) {
  return apiFetch<{
    ok: true;
    audit: StaticAuditResultPayload;
    savedRunId: number;
  }>("/api/projects/static-audit", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchEvalRunsApi() {
  return apiFetch<{ ok: true; runs: EvalRunRecord[] }>("/api/eval/runs");
}

export function runEvalSuiteApi(payload: {
  workspaceId?: number | null;
  datasetSlug: string;
  specMarkdown?: string;
  rulesMarkdown?: string;
  testCommandLog?: string;
  simulateBrokenAcl?: boolean;
  simulateStaleLeak?: boolean;
}) {
  return apiFetch<{ ok: true; run: EvalRunRecord; report: EvalSuiteReport }>(
    "/api/eval/runs",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function askTutorApi(payload: {
  question: string;
  learnerAttempt?: string;
  moduleId?: string;
  requestId?: string;
}) {
  return apiFetch<TutorAskResponse>("/api/tutor/ask", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchExamSessionsApi() {
  return apiFetch<{ ok: true; sessions: ExamSessionRecord[] }>("/api/exam/sessions");
}

export function startExamSessionApi(moduleId: string) {
  return apiFetch<{
    ok: true;
    session: ExamSessionRecord;
    moduleTitle: string;
    totalCount: number;
    currentQuestion: ExamQuestionPrompt | null;
  }>("/api/exam/sessions", {
    method: "POST",
    body: JSON.stringify({ moduleId }),
  });
}

export function submitExamAnswerApi(
  sessionId: number,
  payload: { questionId: string; selectedIndex: number }
) {
  return apiFetch<{
    ok: true;
    session: ExamSessionRecord;
    stepFeedback: {
      questionId: string;
      topic: string;
      isCorrect: boolean;
      correctIndex: number;
      explanation: string;
      reviewTarget?: { label: string; labId?: string; moduleId?: string };
      remediationAction: string;
    };
    nextQuestion: ExamQuestionPrompt | null;
    remediationPlan: Array<{ topic: string; recommendation: string }>;
  }>(`/api/exam/sessions/${sessionId}/answer`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function generateInstructorAiPrereviewApi(
  submissionId: number,
  requestId?: string
) {
  return apiFetch<{ ok: true; prereview: AiPrereviewPayload }>(
    `/api/instructor/submissions/${submissionId}/ai-prereview`,
    {
      method: "POST",
      body: JSON.stringify({ requestId }),
    }
  );
}

export function fetchAdminPilotMetricsApi() {
  return apiFetch<{ ok: true; metrics: AdminPilotMetrics }>("/api/admin/metrics");
}

export interface PublicPortfolioHighlight {
  id: number;
  caseKey: string;
  publicTitle: string;
  publicSummary: string;
  hideSourceCode: boolean;
  creditName: string;
  updatedAt: string;
}

export function fetchPublicCasesApi() {
  return apiFetch<{
    ok: true;
    publicPortfolioHighlights: PublicPortfolioHighlight[];
  }>("/api/cases");
}

export type DiagnosticErrorCategory =
  | "concept_gap"
  | "calculation_slip"
  | "reading_misstep"
  | "unstructured_approach"
  | "none";

export interface DiagnosticQuestionRecord {
  id: number;
  assessmentId: number;
  userId: number;
  questionNo: string;
  topicTag: string;
  promptText: string;
  studentAnswer: string;
  standardAnswer: string;
  isCorrect: boolean | null;
  errorCategory: DiagnosticErrorCategory;
  aiSuggestionJson: {
    label: string;
    rootCause: string;
    nextStep: string;
    mappedModuleId: string | null;
    confidenceNote: string;
  } | null;
  remediationStatus: "pending" | "in_progress" | "reassessed_passed" | "needs_review";
  reassessedAnswer: string;
  reassessedCorrect: boolean | null;
  reassessedAt: string | null;
  createdAt: string;
}

export interface DiagnosticAssessmentRecord {
  id: number;
  userId: number;
  title: string;
  subject: string;
  assessmentType: "exam" | "homework" | "practice";
  scoringSource: "deterministic_key" | "mixed" | "ai_suggestion_only";
  totalScore: number | null;
  maxScore: number | null;
  consentSharedWithInstructor: boolean;
  consentUpdatedAt: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
  questions: DiagnosticQuestionRecord[];
}

export function fetchDiagnosticAssessmentsApi() {
  return apiFetch<{
    ok: true;
    assessments: DiagnosticAssessmentRecord[];
    summary: {
      totalAssessments: number;
      totalQuestions: number;
      passedOrReassessed: number;
      pendingRemediation: number;
    };
  }>("/api/diagnosis/assessments");
}

export function createDiagnosticAssessmentApi(payload: {
  title: string;
  subject: string;
  assessmentType: "exam" | "homework" | "practice";
  notes?: string;
  questions: Array<{
    questionNo: string;
    topicTag: string;
    promptText: string;
    studentAnswer: string;
    standardAnswer?: string;
    errorCategory?: DiagnosticErrorCategory;
  }>;
}) {
  return apiFetch<{ ok: true; assessment: DiagnosticAssessmentRecord }>(
    "/api/diagnosis/assessments",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function analyzeDiagnosticAssessmentApi(assessmentId: number) {
  return apiFetch<{
    ok: true;
    mode: "deterministic_complete" | "ai_guarded" | "deterministic_fallback";
    notice: string;
    assessment: DiagnosticAssessmentRecord;
  }>(`/api/diagnosis/assessments/${assessmentId}/ai-analyze`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function reassessDiagnosticQuestionApi(questionId: number, reassessedAnswer: string) {
  return apiFetch<{
    ok: true;
    question: DiagnosticQuestionRecord;
    scoringNote: string;
  }>(`/api/diagnosis/questions/${questionId}/reassess`, {
    method: "POST",
    body: JSON.stringify({ reassessedAnswer }),
  });
}

export function confirmDiagnosticMasteryApi(questionId: number, note?: string) {
  return apiFetch<{
    ok: true;
    question: DiagnosticQuestionRecord;
    scoringNote: string;
  }>(`/api/diagnosis/questions/${questionId}/confirm-mastery`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });
}

export function toggleDiagnosticConsentApi(
  assessmentId: number,
  consentSharedWithInstructor: boolean
) {
  return apiFetch<{ ok: true; assessment: DiagnosticAssessmentRecord }>(
    `/api/diagnosis/assessments/${assessmentId}/consent`,
    {
      method: "PATCH",
      body: JSON.stringify({ consentSharedWithInstructor }),
    }
  );
}

export function deleteDiagnosticAssessmentApi(assessmentId: number) {
  return apiFetch<{ ok: true; deletedId: number }>(
    `/api/diagnosis/assessments/${assessmentId}`,
    {
      method: "DELETE",
    }
  );
}

export interface InstructorSharedDiagnosticRecord extends DiagnosticAssessmentRecord {
  learnerName: string;
  learnerEmail: string;
}

export function fetchInstructorSharedDiagnosticsApi() {
  return apiFetch<{ ok: true; records: InstructorSharedDiagnosticRecord[] }>(
    "/api/instructor/diagnosis-shared"
  );
}

export interface PortfolioConsentRecord {
  id: number;
  userId: number;
  workspaceId: number;
  caseKey: string;
  publicTitle: string;
  publicSummary: string;
  visibilityScope: "private" | "cohort_only" | "public_sanitized";
  hideSourceCode: boolean;
  creditName: string;
  approvedByStaffUserId: number | null;
  createdAt: string;
  updatedAt: string;
}

export function fetchPortfolioConsentsApi() {
  return apiFetch<{ ok: true; consents: PortfolioConsentRecord[] }>("/api/portfolio/consents");
}

export function upsertPortfolioConsentApi(payload: {
  workspaceId: number;
  caseKey: string;
  publicTitle: string;
  publicSummary: string;
  visibilityScope: "private" | "cohort_only" | "public_sanitized";
  hideSourceCode: boolean;
  creditName: string;
}) {
  return apiFetch<{ ok: true; consent: PortfolioConsentRecord }>("/api/portfolio/consents", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// LessonBlueprint, 3-State Progress & Live Classroom APIs
import type {
  BlueprintQualityAuditReport,
  BlueprintVersionStatus,
  LessonBlueprintPayload,
  ThreeStateModuleProgress,
} from "@/data/lessonBlueprints";

export interface BlueprintVersionRecord {
  id: number;
  blueprintId: number;
  versionLabel: string;
  status: BlueprintVersionStatus;
  payload: LessonBlueprintPayload;
  lockedSectionsJson: string[];
  changeSummary: string;
  generationSource: string;
  publishedAt: string | null;
  createdAt: string;
  latestAudit: {
    id: number;
    passed: boolean;
    scorePct: number;
    checksJson: BlueprintQualityAuditReport["checks"];
    createdAt: string;
  } | null;
}

export interface BlueprintModuleDetailResponse {
  ok: true;
  blueprint: {
    id: number;
    moduleId: string;
    archetype: string;
    title: string;
    publishedVersionId: number | null;
  };
  publishedVersion: {
    id: number;
    versionLabel: string;
    status: string;
    publishedAt: string | null;
    payload: LessonBlueprintPayload | null;
  } | null;
  latestAudit: {
    id: number;
    passed: boolean;
    scorePct: number;
    checksJson: BlueprintQualityAuditReport["checks"];
    createdAt: string;
  } | null;
  versions: BlueprintVersionRecord[];
}

export function fetchAllBlueprintsApi() {
  return apiFetch<{
    ok: true;
    blueprints: Array<{
      id: number;
      moduleId: string;
      archetype: string;
      title: string;
      versionLabel: string;
      payload: LessonBlueprintPayload | null;
    }>;
  }>("/api/blueprints");
}

export function fetchBlueprintDetailApi(moduleId: string) {
  return apiFetch<BlueprintModuleDetailResponse>(
    `/api/blueprints/${encodeURIComponent(moduleId)}`
  );
}

export function createStaffBlueprintDraftApi(
  moduleId: string,
  payload: {
    sourceNotes: string;
    targetFocus: string;
    targetPhaseId?: string;
    useAiDraft: boolean;
  }
) {
  return apiFetch<{ ok: true; notice: string; version: BlueprintVersionRecord }>(
    `/api/staff/blueprints/${encodeURIComponent(moduleId)}/draft`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function updateStaffBlueprintVersionApi(
  versionId: number,
  payload: {
    payload?: LessonBlueprintPayload;
    lockedSections?: string[];
    changeSummary?: string;
    status?: "draft" | "in_review";
  }
) {
  return apiFetch<{ ok: true; version: BlueprintVersionRecord }>(
    `/api/staff/blueprint-versions/${versionId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function auditStaffBlueprintVersionApi(versionId: number) {
  return apiFetch<{
    ok: true;
    report: BlueprintQualityAuditReport;
  }>(`/api/staff/blueprint-versions/${versionId}/audit`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function publishStaffBlueprintVersionApi(versionId: number) {
  return apiFetch<{
    ok: true;
    auditReport: BlueprintQualityAuditReport;
  }>(`/api/staff/blueprint-versions/${versionId}/publish`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function fetchThreeStateProgressApi(moduleId?: string) {
  const qs = moduleId ? `?moduleId=${encodeURIComponent(moduleId)}` : "";
  return apiFetch<{ ok: true; progress: ThreeStateModuleProgress[] }>(
    `/api/progress/three-state${qs}`
  );
}

export function recordModuleParticipationApi(payload: {
  moduleId: string;
  eventType: "reveal_slide_viewed" | "unit_visited" | "phase_checkin";
  refKey: string;
}) {
  return apiFetch<{ ok: true }>("/api/progress/participation", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface LiveClassroomSessionRecord {
  id: number;
  cohortId: number | null;
  instructorUserId: number;
  moduleId: string;
  blueprintVersionId: number | null;
  activePhaseId: string;
  activeViewMode: "reveal" | "sandbox" | "repo_diff" | "student_work";
  promptQuestion: string;
  status: "live" | "ended";
  updatedAt: string;
}

export interface ClassroomTelemetryRecord {
  moduleId: string;
  checkinCount: number;
  objectiveTotal: number;
  objectiveAccuracyPct: number | null;
  optionCounts: Record<string, number>;
  recentCheckins: Array<{
    id: number;
    phaseId: string;
    predictionAnswer: string;
    isCorrect: boolean | null;
    attemptReflection: string;
    learnerName: string;
    learnerEmail: string;
    createdAt: string;
  }>;
  recentSubmissions: Array<{
    id: number;
    artifactTitle: string;
    status: string;
    learnerName: string;
    updatedAt: string;
  }>;
}

export function fetchActiveClassroomSessionApi(moduleId?: string) {
  const qs = moduleId ? `?moduleId=${encodeURIComponent(moduleId)}` : "";
  return apiFetch<{ ok: true; session: LiveClassroomSessionRecord | null }>(
    `/api/classroom/session${qs}`
  );
}

export function updateStaffClassroomSessionApi(payload: {
  cohortId?: number | null;
  moduleId: string;
  activePhaseId: string;
  activeViewMode: "reveal" | "sandbox" | "repo_diff" | "student_work";
  promptQuestion: string;
  status: "live" | "ended";
}) {
  return apiFetch<{
    ok: true;
    session: LiveClassroomSessionRecord;
    telemetry: ClassroomTelemetryRecord;
  }>("/api/staff/classroom/session", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchStaffClassroomTelemetryApi(moduleId: string) {
  return apiFetch<{ ok: true; telemetry: ClassroomTelemetryRecord }>(
    `/api/staff/classroom/telemetry?moduleId=${encodeURIComponent(moduleId)}`
  );
}

export function submitClassroomCheckinApi(payload: {
  sessionId?: number | null;
  moduleId: string;
  phaseId: string;
  predictionAnswer: string;
  attemptReflection: string;
}) {
  return apiFetch<{
    ok: true;
    isCorrect: boolean | null;
    explanation: string;
  }>("/api/classroom/checkin", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function requestGroundedClassroomHintApi(payload: {
  moduleId: string;
  phaseId: string;
  attemptText: string;
}) {
  return apiFetch<{
    ok: true;
    hintText: string;
    citations: Array<{ title: string; sectionOrPage: string }>;
    disclaimer: string;
    mode: string;
  }>("/api/classroom/hint", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function triggerAuthenticatedPptxDownload(url: string, fallbackName: string) {
  const authHeaders = await getAuthHeaders({});
  const res = await fetch(url, {
    method: "GET",
    headers: authHeaders,
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(errBody.error || `导出 PPTX 失败 (HTTP ${res.status})`, res.status);
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") || "";
  const matched = disposition.match(/filename="([^"]+)"/i);
  const filename = matched?.[1] || fallbackName;

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
  return filename;
}

export function downloadStaffBlueprintPptxApi(versionId: number, fallbackName?: string) {
  return triggerAuthenticatedPptxDownload(
    `/api/staff/blueprint-versions/${versionId}/export-pptx`,
    fallbackName || `coding-everything-blueprint-${versionId}.pptx`
  );
}

export function downloadStaffModulePptxApi(moduleId: string, fallbackName?: string) {
  return triggerAuthenticatedPptxDownload(
    `/api/staff/blueprints/${encodeURIComponent(moduleId)}/export-pptx`,
    fallbackName || `coding-everything-${moduleId}.pptx`
  );
}

export async function downloadLectureMdExportApi(
  moduleId: string,
  format: "md" | "typst" | "socratic-pack" | "promptfoo"
) {
  const authHeaders = await getAuthHeaders({});
  const url = `/api/curriculum/modules/${encodeURIComponent(moduleId)}/lecture-md/export?format=${format}`;
  const res = await fetch(url, { method: "GET", headers: authHeaders });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(errBody.error || `导出讲义资产失败 (HTTP ${res.status})`, res.status);
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") || "";
  const matched = disposition.match(/filename="([^"]+)"/i);
  const ext =
    format === "typst" ? "typ" : format === "promptfoo" ? "yaml" : "md";
  const filename =
    matched?.[1] || `coding-everything-${moduleId}-${format}.${ext}`;
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
  return filename;
}

export interface StageProgressReportResponse {
  ok: true;
  report: {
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
  };
  markdown: string;
}

export function fetchStageProgressReportApi() {
  return apiFetch<StageProgressReportResponse>("/api/progress/stage-report");
}

export function fetchStaffLearnerStageReportApi(userId: number) {
  return apiFetch<StageProgressReportResponse>(
    `/api/staff/learners/${userId}/stage-report`
  );
}

// ============================================================
// Blog, Comments, Teacher KB Candidates & Personal Vault APIs
// ============================================================

import type {
  AuthorProfileConfig,
  BlogContentType,
  BlogPostRecord,
} from "@/data/blogPosts";
import type {
  BlogBacklinkItem,
  BlogHeadingTocItem,
  BlogSeoAuditReport,
} from "@/data/blogSeoAndImport";
import type {
  PersonalVaultItem,
  VaultEntryKind,
  VaultSourceType,
} from "@/data/personalVaultStore";

export interface BlogCommentItem {
  id: number;
  postSlug: string;
  userId: number | null;
  authorName: string;
  parentId: number | null;
  content: string;
  isAuthorReply: boolean;
  status: "visible" | "hidden" | "pending_federation";
  createdAt: string;
}

export interface TeacherKbCandidateItem {
  id: number;
  sourceUrl: string;
  title: string;
  extractedSummary: string;
  targetTrack: "engineering" | "runtime-domain";
  proposedModulesJson: string[];
  fetchMethod: "url_fetch" | "manual_crawler_note";
  reviewStatus: "pending" | "approved" | "rejected";
  versionTag: string;
  reviewedByUserId: number | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface AiVaultProposalRecord {
  id: number;
  userId: number;
  proposalType: string;
  targetClientItemId: string;
  title: string;
  rationale: string;
  previewPayloadJson: {
    suggestedTags?: string[];
    suggestedSummaryAppend?: string;
    suggestedWikilink?: string;
  };
  previousSnapshotJson: {
    tags: string[];
    personalNotes: string;
  } | null;
  status: "pending" | "applied" | "dismissed" | "reverted";
  createdAt: string;
  updatedAt: string;
}

export function fetchBlogPostsApi(params?: {
  type?: BlogContentType;
  series?: string;
  tag?: string;
  q?: string;
  includeDrafts?: boolean;
  includeBody?: boolean;
}) {
  const sp = new URLSearchParams();
  if (params?.type) sp.set("type", params.type);
  if (params?.series) sp.set("series", params.series);
  if (params?.tag) sp.set("tag", params.tag);
  if (params?.q) sp.set("q", params.q);
  if (params?.includeDrafts) sp.set("includeDrafts", "1");
  if (params?.includeBody) sp.set("includeBody", "1");
  const qs = sp.toString();
  return apiFetch<{
    ok: true;
    posts: BlogPostRecord[];
    authorProfile: AuthorProfileConfig;
  }>(`/api/blog/posts${qs ? `?${qs}` : ""}`);
}

export function fetchBlogPostDetailApi(slug: string, preview = false) {
  return apiFetch<{
    ok: true;
    post: BlogPostRecord;
    toc?: BlogHeadingTocItem[];
    backlinks?: BlogBacklinkItem[];
    seoAudit?: BlogSeoAuditReport;
    comments: BlogCommentItem[];
    authorProfile: AuthorProfileConfig;
  }>(`/api/blog/posts/${encodeURIComponent(slug)}${preview ? "?preview=1" : ""}`);
}

export function upsertBlogPostApi(post: BlogPostRecord) {
  return apiFetch<{
    ok: true;
    post: BlogPostRecord;
    seoAudit: BlogSeoAuditReport;
  }>("/api/blog/posts", {
    method: "POST",
    body: JSON.stringify(post),
  });
}

export function batchImportBlogFilesApi(payload: {
  files: Array<{ filename: string; content: string }>;
  defaultStatus: "published" | "preview" | "draft";
}) {
  return apiFetch<{
    ok: true;
    importedCount: number;
    posts: BlogPostRecord[];
  }>("/api/blog/import", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function importBlogFromUrlApi(payload: {
  url: string;
  status: "published" | "preview" | "draft";
  series?: string;
  persist?: boolean;
}) {
  return apiFetch<{
    ok: true;
    fetchedLive: boolean;
    post: BlogPostRecord;
    seoAudit: BlogSeoAuditReport;
  }>("/api/blog/import-url", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function optimizeBlogSeoGeoApi(payload: {
  title: string;
  subtitle?: string;
  summary?: string;
  bodyMarkdown: string;
  tags: string[];
  relatedModuleIds: string[];
  relatedCaseIds: string[];
  slug?: string;
  version?: string;
}) {
  return apiFetch<{
    ok: true;
    post: BlogPostRecord;
    audit: BlogSeoAuditReport;
    usedAiModel: boolean;
    notice: string;
  }>("/api/blog/seo-optimize", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteBlogPostApi(slug: string) {
  return apiFetch<{ ok: true; deleted: boolean }>(
    `/api/blog/posts/${encodeURIComponent(slug)}`,
    { method: "DELETE" }
  );
}

export function postBlogCommentApi(
  slug: string,
  payload: { content: string; authorName?: string; parentId?: number | null }
) {
  return apiFetch<{ ok: true; comment: BlogCommentItem }>(
    `/api/blog/posts/${encodeURIComponent(slug)}/comments`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function fetchInstructorBlogCommentsApi() {
  return apiFetch<{ ok: true; comments: BlogCommentItem[] }>(
    "/api/instructor/blog-comments"
  );
}

export type BlogSubscriberFrequency = "weekly" | "monthly" | "breaking";

export type BlogEventType =
  | "view"
  | "share_copy"
  | "vault_save"
  | "project_start"
  | "subscribe"
  | "unsubscribe"
  | "module_click"
  | "ax_fetch"
  | "pack_mount";

export function subscribeBlogApi(payload: {
  email: string;
  frequency?: BlogSubscriberFrequency;
  sourceSlug?: string;
}) {
  return apiFetch<{
    ok: true;
    subscriber: { email: string; frequency: BlogSubscriberFrequency; status: "active" };
    message: string;
  }>("/api/blog/subscribe", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function postBlogEventApi(payload: {
  slug: string;
  eventType: BlogEventType;
  utmSource?: string;
}) {
  return apiFetch<{ ok: true }>("/api/blog/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface BlogEventSlugAggregate {
  slug: string;
  counts: Record<BlogEventType, number>;
  shareByUtm?: Record<string, number>;
  total: number;
}

export function fetchInstructorBlogEventsApi(params?: { slug?: string; sinceDays?: number }) {
  const sp = new URLSearchParams();
  if (params?.slug) sp.set("slug", params.slug);
  if (params?.sinceDays) sp.set("sinceDays", String(params.sinceDays));
  const qs = sp.toString();
  return apiFetch<{
    ok: true;
    sinceDays: number;
    aggregates: BlogEventSlugAggregate[];
  }>(`/api/instructor/blog-events${qs ? `?${qs}` : ""}`);
}

export async function downloadBlogSubscribersCsvApi() {
  const authHeaders = await getAuthHeaders({});
  const res = await fetch("/api/blog/subscribers/export", {
    method: "GET",
    headers: authHeaders,
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(errBody.error || `导出失败 (HTTP ${res.status})`, res.status);
  }
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") || "";
  const matched = disposition.match(/filename="([^"]+)"/i);
  const filename = matched?.[1] || `blog-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
  return filename;
}

export function moderateInstructorBlogCommentApi(
  commentId: number,
  status: "visible" | "hidden" | "pending_federation"
) {
  return apiFetch<{ ok: true; comment: BlogCommentItem }>(
    `/api/instructor/blog-comments/${commentId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
}

export function fetchApprovedKbAdditionsApi() {
  return apiFetch<{ ok: true; items: TeacherKbCandidateItem[] }>(
    "/api/kb/approved-additions"
  );
}

export function fetchInstructorKbUsageStatsApi() {
  return apiFetch<{
    ok: true;
    stats: Record<string, { saveCount: number; questionCount: number }>;
  }>("/api/instructor/kb-usage-stats");
}

export function fetchInstructorKbCandidatesApi(status?: "pending" | "approved" | "rejected") {
  const qs = status ? `?status=${status}` : "";
  return apiFetch<{ ok: true; items: TeacherKbCandidateItem[] }>(
    `/api/instructor/kb-candidates${qs}`
  );
}

export function fetchUrlAsKbCandidateApi(payload: {
  sourceUrl: string;
  manualTitle?: string;
  manualSummary?: string;
  targetTrack: "engineering" | "runtime-domain";
  proposedModules: string[];
  versionTag?: string;
}) {
  return apiFetch<{
    ok: true;
    candidate: TeacherKbCandidateItem;
    fetchedLive: boolean;
  }>("/api/instructor/kb-candidates/fetch", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function reviewKbCandidateApi(
  candidateId: number,
  payload: {
    reviewStatus: "approved" | "rejected";
    title?: string;
    extractedSummary?: string;
    versionTag?: string;
  }
) {
  return apiFetch<{ ok: true; candidate: TeacherKbCandidateItem }>(
    `/api/instructor/kb-candidates/${candidateId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function fetchPersonalVaultItemsApi() {
  return apiFetch<{ ok: true; items: PersonalVaultItem[] }>("/api/vault/items");
}

export function upsertPersonalVaultItemApi(payload: {
  id?: string;
  title: string;
  entryKind?: VaultEntryKind;
  moduleCode?: string;
  tags?: string[];
  personalNotes?: string;
  personalQuestions?: string;
  sourceType?: VaultSourceType;
  sourceId?: string;
  sourceTitle?: string;
  sourceUrl?: string;
  sourceVersion?: string;
  sourceSnapshot?: string;
  archived?: boolean;
}) {
  return apiFetch<{ ok: true; item: PersonalVaultItem }>("/api/vault/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function clipUrlToVaultApi(payload: {
  url: string;
  moduleCode?: string;
  tags?: string[];
  persist?: boolean;
}) {
  return apiFetch<{ ok: true; fetchedLive: boolean; item?: PersonalVaultItem }>(
    "/api/vault/clip-url",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function patchPersonalVaultItemApi(
  clientItemId: string,
  payload: {
    title?: string;
    entryKind?: VaultEntryKind;
    moduleCode?: string;
    tags?: string[];
    personalNotes?: string;
    personalQuestions?: string;
    archived?: boolean;
  }
) {
  return apiFetch<{ ok: true; item: PersonalVaultItem }>(
    `/api/vault/items/${encodeURIComponent(clientItemId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function deletePersonalVaultItemApi(clientItemId: string) {
  return apiFetch<{ ok: true }>(
    `/api/vault/items/${encodeURIComponent(clientItemId)}`,
    { method: "DELETE" }
  );
}

export function resolveVaultSourceUpdateApi(
  clientItemId: string,
  action: "snapshot_only" | "append_to_notes"
) {
  return apiFetch<{ ok: true; item: PersonalVaultItem }>(
    `/api/vault/items/${encodeURIComponent(clientItemId)}/resolve-update`,
    {
      method: "POST",
      body: JSON.stringify({ action }),
    }
  );
}

export function importPersonalVaultItemsApi(items: PersonalVaultItem[]) {
  return apiFetch<{
    ok: true;
    importedCount: number;
    items: PersonalVaultItem[];
  }>("/api/vault/import", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export function fetchVaultProposalsApi() {
  return apiFetch<{ ok: true; proposals: AiVaultProposalRecord[] }>(
    "/api/vault/proposals"
  );
}

export function generateVaultProposalsApi(options?: {
  targetClientItemId?: string;
  mode?: "single" | "batch";
}) {
  return apiFetch<{
    ok: true;
    proposals: AiVaultProposalRecord[];
    usedAiModel: boolean;
    unavailableReason?: string;
  }>("/api/vault/proposals/generate", {
    method: "POST",
    body: JSON.stringify(options || {}),
  });
}

export function applyVaultProposalApi(proposalId: number) {
  return apiFetch<{
    ok: true;
    proposal: AiVaultProposalRecord;
    item: PersonalVaultItem;
  }>(`/api/vault/proposals/${proposalId}/apply`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function revertVaultProposalApi(proposalId: number) {
  return apiFetch<{
    ok: true;
    proposal: AiVaultProposalRecord;
    item: PersonalVaultItem;
  }>(`/api/vault/proposals/${proposalId}/revert`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function dismissVaultProposalApi(proposalId: number) {
  return apiFetch<{
    ok: true;
    proposal: AiVaultProposalRecord;
  }>(`/api/vault/proposals/${proposalId}/dismiss`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

// ---------- Custom Project Proposals & Phase 1 Async Guidance APIs ----------

export interface StudentProjectProposalRecord {
  id: number;
  userId: number;
  title: string;
  projectGoal: string;
  backgroundLevel: "non_tech" | "beginner" | "engineer";
  expectedOutcome: string;
  sourceArticleSlug: string;
  status:
    | "ai_draft_ready"
    | "submitted_pending_review"
    | "needs_clarification"
    | "confirmed_pushed"
    | "in_progress"
    | "completed"
    | "withdrawn_or_closed";
  analysisSource: "ai_model" | "rule_fallback" | "rule_preview";
  modelUsed: string;
  fallbackReason: string;
  confidenceNotice: string;
  draftPackageJson: import("@/data/projectCustomStore").ProjectKnowledgePackagePayload;
  confirmedPackageJson:
    | import("@/data/projectCustomStore").ProjectKnowledgePackagePayload
    | null;
  confirmedVersion: number;
  teacherGuidanceNote: string;
  clarificationHistoryJson: import("@/data/projectCustomStore").ProposalClarificationEntry[];
  sourceTeacherId: number | null;
  sourceTeacherName?: string | null;
  claimedByUserId: number | null;
  claimedByName?: string | null;
  confirmedByName?: string | null;
  learnerName?: string;
  learnerEmail?: string;
  claimedAt: string | null;
  submittedAt: string | null;
  confirmedAt: string | null;
  withdrawnAt: string | null;
  learnerUnreadUpdate: boolean;
  linkedWorkspace?: {
    id: number;
    proposalId: number | null;
    appliedProposalVersion: number;
    title: string;
  } | null;
  hasNewerTeacherVersion?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PracticeGuidanceRequestRecord {
  id: number;
  userId: number;
  proposalId: number | null;
  workspaceId: number | null;
  moduleId: string;
  guidanceMode: "async_review" | "milestone_gate" | "live_1on1";
  parentRequestId: number | null;
  title: string;
  blockerQuestion: string;
  learnerAttempt: string;
  contextSnapshot: string;
  status: "pending" | "in_review" | "completed" | "cancelled";
  claimedByUserId: number | null;
  claimedByName?: string | null;
  responderUserId: number | null;
  responderName?: string | null;
  learnerName?: string;
  learnerEmail?: string;
  claimedAt: string | null;
  teacherReplyMarkdown: string;
  firstRespondedAt: string | null;
  learnerUnreadReply: boolean;
  createdAt: string;
  updatedAt: string;
}

export function fetchMyProposalsApi() {
  return apiFetch<{ ok: true; proposals: StudentProjectProposalRecord[] }>("/api/proposals");
}

export function analyzeProposalDraftApi(payload: {
  proposalId?: number;
  title?: string;
  projectGoal: string;
  backgroundLevel: "non_tech" | "beginner" | "engineer";
  expectedOutcome?: string;
  sourceArticleSlug?: string;
}) {
  return apiFetch<{ ok: true; proposal: StudentProjectProposalRecord }>(
    "/api/proposals/analyze-draft",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function submitProposalReviewApi(
  proposalId: number,
  payload: {
    title?: string;
    projectGoal?: string;
    expectedOutcome?: string;
    clarificationNote?: string;
  } = {}
) {
  return apiFetch<{ ok: true; proposal: StudentProjectProposalRecord }>(
    `/api/proposals/${proposalId}/submit-review`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export function launchWorkspaceFromProposalApi(proposalId: number) {
  return apiFetch<{
    ok: true;
    alreadyExisted: boolean;
    workspace: ProjectWorkspaceRecord;
  }>(`/api/proposals/${proposalId}/launch-workspace`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function ackWorkspaceProposalVersionApi(workspaceId: number) {
  return apiFetch<{ ok: true; workspace: ProjectWorkspaceRecord }>(
    `/api/workspaces/${workspaceId}/ack-proposal-version`,
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  );
}

export function withdrawProposalApi(proposalId: number) {
  return apiFetch<{ ok: true; proposal: StudentProjectProposalRecord }>(
    `/api/proposals/${proposalId}/withdraw`,
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  );
}

export function deleteProposalApi(proposalId: number) {
  return apiFetch<{ ok: true; deleted: boolean }>(`/api/proposals/${proposalId}`, {
    method: "DELETE",
  });
}

export function fetchMyGuidanceRequestsApi() {
  return apiFetch<{ ok: true; requests: PracticeGuidanceRequestRecord[] }>("/api/guidance");
}

export function createGuidanceRequestApi(payload: {
  proposalId?: number | null;
  workspaceId?: number | null;
  moduleId?: string;
  guidanceMode?: "async_review" | "milestone_gate" | "live_1on1";
  parentRequestId?: number | null;
  title: string;
  blockerQuestion: string;
  learnerAttempt?: string;
  contextSnapshot?: string;
}) {
  return apiFetch<{ ok: true; request: PracticeGuidanceRequestRecord }>("/api/guidance", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function patchGuidanceRequestApi(
  requestId: number,
  payload: { action: "append" | "cancel"; extraAttempt?: string }
) {
  return apiFetch<{ ok: true; request: PracticeGuidanceRequestRecord }>(
    `/api/guidance/${requestId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export function fetchCustomAlertsSummaryApi() {
  return apiFetch<{
    ok: true;
    unreadProposals: number;
    unreadGuidanceReplies: number;
    totalUnread: number;
  }>("/api/custom-alerts");
}

export function markCustomAlertsReadApi() {
  return apiFetch<{ ok: true }>("/api/custom-alerts/mark-read", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export function fetchInstructorProposalsApi() {
  return apiFetch<{ ok: true; proposals: StudentProjectProposalRecord[] }>(
    "/api/instructor/proposals"
  );
}

export function claimInstructorProposalApi(proposalId: number) {
  return apiFetch<{ ok: true; proposal: StudentProjectProposalRecord }>(
    `/api/instructor/proposals/${proposalId}/claim`,
    { method: "POST", body: JSON.stringify({}) }
  );
}

export function clarifyInstructorProposalApi(proposalId: number, note: string) {
  return apiFetch<{ ok: true; proposal: StudentProjectProposalRecord }>(
    `/api/instructor/proposals/${proposalId}/clarify`,
    { method: "POST", body: JSON.stringify({ note }) }
  );
}

export function confirmPushInstructorProposalApi(
  proposalId: number,
  payload: {
    summary?: string;
    recommendedModuleIds: string[];
    moduleReasons?: Record<string, string>;
    teacherGuidanceNote: string;
    starterSpecOutline?: string;
    starterRulesHint?: string;
    milestones?: Array<{ step: number; title: string; deliverable: string }>;
  }
) {
  return apiFetch<{ ok: true; proposal: StudentProjectProposalRecord }>(
    `/api/instructor/proposals/${proposalId}/confirm-push`,
    { method: "POST", body: JSON.stringify(payload) }
  );
}

export function fetchInstructorGuidanceQueueApi() {
  return apiFetch<{ ok: true; requests: PracticeGuidanceRequestRecord[] }>(
    "/api/instructor/guidance"
  );
}

export function claimInstructorGuidanceApi(requestId: number) {
  return apiFetch<{ ok: true; request: PracticeGuidanceRequestRecord }>(
    `/api/instructor/guidance/${requestId}/claim`,
    { method: "POST", body: JSON.stringify({}) }
  );
}

export function replyInstructorGuidanceApi(requestId: number, replyMarkdown: string) {
  return apiFetch<{ ok: true; request: PracticeGuidanceRequestRecord }>(
    `/api/instructor/guidance/${requestId}/reply`,
    { method: "POST", body: JSON.stringify({ replyMarkdown }) }
  );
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

export function fetchInstructorCustomCapacityApi() {
  return apiFetch<{ ok: true; summary: StaffCustomCapacitySummary }>(
    "/api/instructor/custom-capacity"
  );
}

// ============================================================
// Dual-Bayesian Living Courseware & Cognitive Fog APIs (v4.1)
// ============================================================

import type {
  EpistemicProfile,
  LivingCoursewareUnitPublic,
  SandboxParams,
  SimulationOutput,
} from "@/data/livingCourseware";

export interface LearnerBayesianStateRecord {
  id: number;
  userId: number;
  conceptId: string;
  moduleId: string;
  pKnow: number;
  pLearn: number;
  pGuess: number;
  pSlip: number;
  pForget: number;
  betaMemory: number;
  klDivergenceEgoAlter: number;
  cognitiveDebtRiskScore: number;
  masteryTier: "none" | "instant_pass" | "steady_internalized";
  kappaSampling: number;
  totalActionCount: number;
  repairActionCount: number;
  interactionCountSinceColdStart: number;
  firstInteractionAt: string;
  lastInterventionAt: string | null;
  lastInterventionActionCount: number;
  avgHesitationMs: number;
  ordinalConfidenceLogJson: number[];
  exploredBranchesJson: string[];
  epistemicProfileJson: EpistemicProfile;
  comprehensionGatePassed: boolean;
  feynmanDebugPassed: boolean;
  delayedDueAt3d: string | null;
  delayedDueAt7d: string | null;
  delayedPassedAt: string | null;
  updatedAt: string;
}

export interface SandboxMutationPatchRecord {
  id: number;
  userId: number;
  conceptId: string;
  triggerReason: string;
  trajectoryPhase: string;
  targetLayer: string;
  patchPayloadJson: {
    triggerReason?: string;
    misconceptionTitle?: string;
    contrastiveExplanation?: string;
    minimalCounterexample?: SandboxParams;
    crvAdaptedHint?: string;
    maskingBlockedTokens?: string[];
  };
  maskingAuditPassed: boolean;
  createdAt: string;
}

export interface LivingCoursewareBundleResponse {
  ok: true;
  courseware: LivingCoursewareUnitPublic;
  tddInvariants: Array<{ testName: string; passed: boolean; detail: string }>;
  learnerBundle: {
    state: LearnerBayesianStateRecord;
    recentPatches: SandboxMutationPatchRecord[];
    delayedCheckDueNow: boolean;
    tddInvariants: Array<{ testName: string; passed: boolean; detail: string }>;
  } | null;
}

export function fetchM1LivingCoursewareApi() {
  return apiFetch<LivingCoursewareBundleResponse>("/api/living-courseware/m1");
}

export function updateEpistemicProfileApi(profile: Partial<EpistemicProfile>) {
  return apiFetch<{ ok: true; state: LearnerBayesianStateRecord }>(
    "/api/living-courseware/epistemic-profile",
    {
      method: "POST",
      body: JSON.stringify(profile),
    }
  );
}

export function submitPriorProbeApi(payload: {
  selectedOptionIndex: number;
  confidenceRating: number;
  hesitationMs?: number;
}) {
  return apiFetch<{
    ok: true;
    state: LearnerBayesianStateRecord;
    isCorrect: boolean;
    maskedFeedback: string;
    klAfter: number;
  }>("/api/living-courseware/prior-probe", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitLivingSampleApi(payload: {
  params: SandboxParams;
  branchLabel?: string;
  isRepairAction?: boolean;
  hesitationMs?: number;
}) {
  return apiFetch<{
    ok: true;
    state: LearnerBayesianStateRecord;
    simulation: SimulationOutput;
    iaifDecision: {
      decision: "SILENT" | "TRIGGER_PROBE";
      reason: string;
    };
    emittedPatch: {
      triggerReason: string;
      misconceptionTitle: string;
      contrastiveExplanation: string;
      minimalCounterexample: SandboxParams;
      crvAdaptedHint: string;
      maskingBlockedTokens: string[];
    } | null;
    repairRate: number;
  }>("/api/living-courseware/sample", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitComprehensionGateApi(payload: {
  selectedOptionIndex: number;
  confidenceRating: number;
  hesitationMs?: number;
}) {
  return apiFetch<{
    ok: true;
    state: LearnerBayesianStateRecord;
    isCorrect: boolean;
    explanation: string;
  }>("/api/living-courseware/comprehension-gate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitFeynmanDebugApi(learnerRuleText: string) {
  return apiFetch<{
    ok: true;
    state: LearnerBayesianStateRecord;
    evaluation: {
      passed: boolean;
      score: number;
      matchedSignals: string[];
      missingSignals: string[];
      feedback: string;
      calibratedParams: SandboxParams;
    };
    calibratedSimulation: SimulationOutput;
  }>("/api/living-courseware/feynman-debug", {
    method: "POST",
    body: JSON.stringify({ learnerRuleText }),
  });
}

export function submitDelayedRetrievalApi(payload: {
  selectedOptionIndex: number;
  confidenceRating: number;
}) {
  return apiFetch<{
    ok: true;
    state: LearnerBayesianStateRecord;
    isCorrect: boolean;
    explanation: string;
  }>("/api/living-courseware/delayed-retrieval", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface InstructorCognitiveFogOverview {
  conceptNode: {
    conceptId: string;
    title: string;
    versionLabel: string;
    misconceptionsJson: Array<{
      misconceptionId: string;
      title: string;
      triggerPattern: string;
      contrastiveExplanation: string;
    }>;
  } | null;
  summary: {
    totalTrackedLearners: number;
    avgKlDivergence: number;
    highCognitiveDebtCount: number;
    instantPassCount: number;
    steadyMasteryCount: number;
  };
  topMisconceptions: Array<{
    title: string;
    count: number;
    minimalCounterexample?: SandboxParams;
  }>;
  learnerFogRows: Array<{
    userId: number;
    displayName: string;
    pKnow: number;
    pForget: number;
    klDivergence: number;
    cognitiveDebtRiskScore: number;
    masteryTier: "none" | "instant_pass" | "steady_internalized";
    repairRate: number;
    exploredBranchesCount: number;
    feynmanDebugPassed: boolean;
  }>;
}

export function fetchInstructorCognitiveFogApi(options?: { cohortId?: number }) {
  const qs =
    options?.cohortId && Number.isInteger(options.cohortId) && options.cohortId > 0
      ? `?cohortId=${options.cohortId}`
      : "";
  return apiFetch<{ ok: true; overview: InstructorCognitiveFogOverview }>(
    `/api/instructor/cognitive-fog${qs}`
  );
}

// ============================================================
// v2.2 Modular LectureMD APIs
// ============================================================

export interface LectureMdResponse {
  ok: true;
  unlocked: boolean;
  effectiveRole: "student" | "instructor";
  studentAst: CompiledLectureStudentAst;
  instructorSnapshot?: CompiledInstructorSnapshot;
  priorCommitments: Record<
    string,
    { choiceOrHypothesis: string; confidenceScore: number; committedAt: string }
  >;
  learnerNote: {
    hypothesisMarkdown: string;
    empiricalEvidenceJson: Array<Record<string, unknown>>;
    updatedAt: string | null;
  };
  pinnedBundleHash: string | null;
  hasNewerGitRevision: boolean;
}

export function fetchModuleLectureMdApi(
  moduleId: string,
  options: { mode?: "student" | "instructor"; cohortId?: number } = {}
) {
  const params = new URLSearchParams();
  if (options.mode) params.set("mode", options.mode);
  if (options.cohortId) params.set("cohortId", String(options.cohortId));
  const qs = params.toString();
  return apiFetch<LectureMdResponse>(
    `/api/curriculum/modules/${encodeURIComponent(moduleId)}/lecture-md${qs ? `?${qs}` : ""}`
  );
}

export function commitLecturePriorApi(
  moduleId: string,
  payload: { hookBlockId: string; choiceOrHypothesis: string; confidenceScore?: number }
) {
  return apiFetch<{
    ok: true;
    hookBlockId: string;
    choiceOrHypothesis: string;
    confidenceScore: number;
    unlocked: boolean;
    posteriorComparison: {
      correctOption: string;
      isExactMatch: boolean;
      explanationMarkdown: string;
    } | null;
  }>(`/api/curriculum/modules/${encodeURIComponent(moduleId)}/prior-commit`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifyLectureParsonsApi(
  moduleId: string,
  payload: { blockId: string; submittedIds: string[] }
) {
  return apiFetch<{
    ok: true;
    passed: boolean;
    scorePct: number;
    distractorHits: Array<{ id: string; reason: string }>;
    lineDiagnostics: Array<{ id: string; ok: boolean; message: string }>;
  }>(`/api/curriculum/modules/${encodeURIComponent(moduleId)}/verify-parsons`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveLearnerLectureNoteApi(
  moduleId: string,
  payload: { sectionId?: string; hypothesisMarkdown?: string }
) {
  return apiFetch<{ ok: true; note: Record<string, unknown> }>(
    `/api/curriculum/modules/${encodeURIComponent(moduleId)}/lecture-notes`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
}

export function submitLocalIdeTraceApi(
  moduleId: string,
  payload: { diffStat: string; testOutput: string; jsonlTrace?: string }
) {
  return apiFetch<{
    ok: true;
    moduleId: string;
    traceDigest: string;
    recordedAt: string;
  }>(`/api/curriculum/modules/${encodeURIComponent(moduleId)}/verify-local-trace`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchStaffModuleEvidencePatchesApi(moduleId: string) {
  return apiFetch<{
    ok: true;
    moduleId: string;
    bundleHash: string;
    complianceGates: Array<{ id: string; label: string; passed: boolean; details: string[] }>;
    patches: EvidencePatchCardPayload[];
  }>(`/api/staff/modules/${encodeURIComponent(moduleId)}/evidence-patches`);
}

export function upgradeCohortLecturePinApi(cohortId: number, moduleId?: string) {
  return apiFetch<{
    ok: true;
    pinnedBundleHashMap: Record<string, string>;
  }>(`/api/staff/cohorts/${cohortId}/upgrade-lecture-pin`, {
    method: "POST",
    body: JSON.stringify(moduleId ? { moduleId } : {}),
  });
}

// ==================== Three-Track Internal Docs, Assessment Gates & Phase 2 Sandboxes ====================

export interface InternalInstructorDocPayload {
  id: "control-architecture" | "curriculum-index";
  filename: string;
  title: string;
  audienceNotice: string;
  contentMarkdown: string;
  loadedFromDisk: boolean;
}

export function fetchInternalInstructorDocsApi() {
  return apiFetch<{ docs: InternalInstructorDocPayload[] }>(
    "/api/instructor/internal-docs"
  );
}

export interface MultiModelCompareCardDto {
  blindSlot: "方案 A" | "方案 B" | "方案 C";
  nodeId: "compare_fast" | "compare_balanced" | "compare_reasoning";
  displayName: string;
  modelId: string;
  tier: "light" | "balanced" | "flagship";
  ok: boolean;
  degraded: boolean;
  degradedReason?: string;
  outputText: string;
  forbiddenHits: string[];
  missingFields: string[];
  latencyMs: number;
  estimatedCostCny: number;
  executionMode: "live_api" | "deterministic_preview";
}

export interface MultiModelCompareResponseDto {
  compareId: string;
  createdAt: string;
  scenarioTitle: string;
  candidates: MultiModelCompareCardDto[];
  reviewManifestMarkdown: string;
}

export function runMultiModelCompareApi(payload: {
  scenarioTitle: string;
  businessInput: string;
  forbiddenWords: string[];
  requiredFields: string[];
  routeNodes?: Array<"compare_fast" | "compare_balanced" | "compare_reasoning">;
  simulateTimeoutNode?: "compare_fast" | "compare_balanced" | "compare_reasoning";
}) {
  return apiFetch<MultiModelCompareResponseDto>("/api/sandbox/multi-model-compare", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface U09DynoSummaryDto {
  totalSamples: number;
  passedSamples: number;
  passRatePct: number;
  baselineTotal: number;
  baselinePassed: number;
  baselineRegressions: number;
  hardTotal: number;
  hardPassed: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  avgCostCny: number;
  totalCostCny: number;
}

export interface U09DynoRunResponseDto {
  runId: string;
  packId: "pack_a_extract_crutches" | "pack_b_monolith_routing";
  packTitle: string;
  sampleCount: number;
  baselineMetrics: U09DynoSummaryDto;
  currentMetrics: U09DynoSummaryDto;
  delta: {
    passRateDeltaPct: number;
    p95LatencyDeltaMs: number;
    avgCostDeltaCny: number;
    costReductionPct: number;
    removedCrutchCount: number;
  };
  sampleResults: Array<{
    sampleId: string;
    bucket: "baseline_success" | "hard_failure";
    passed: boolean;
    latencyMs: number;
    costCny: number;
    failureReason?: string;
  }>;
  reportMarkdown: string;
}

export function runU09DynoApi(payload: {
  packId: "pack_a_extract_crutches" | "pack_b_monolith_routing";
  packACrutches?: {
    forced_5step_chain: boolean;
    scare_prompt_300: boolean;
    fragile_regex_12: boolean;
  };
  packBRouting?: {
    dateExtractNode: "u09_extract_fast" | "u09_judge_strong";
    textCleanNode: "u09_extract_fast" | "u09_judge_strong";
    triageNode: "u09_extract_fast" | "u09_judge_strong";
    complexJudgeNode: "u09_extract_fast" | "u09_judge_strong";
  };
}) {
  return apiFetch<U09DynoRunResponseDto>("/api/sandbox/u09-dyno/run", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
