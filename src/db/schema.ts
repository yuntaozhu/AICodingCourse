import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  phone: text("phone"),
  displayName: text("display_name").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const passwordAccounts = pgTable("password_accounts", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull()
    .unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const emailOtpChallenges = pgTable("email_otp_challenges", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(5),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const phoneOtpChallenges = pgTable("phone_otp_challenges", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull(),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(5),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userRoles = pgTable(
  "user_roles",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    role: text("role").notNull(), // 'learner' | 'ta' | 'instructor' | 'admin'
    grantedByUserId: integer("granted_by_user_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("user_roles_user_role_uidx").on(t.userId, t.role)]
);

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  skuCode: text("sku_code").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  productType: text("product_type").notNull(), // 'self_paced' | 'cohort_mentored'
  scopeType: text("scope_type").notNull(), // 'all_modules' | 'cohort_track'
  scopeRef: text("scope_ref").notNull(),
  featuresJson: jsonb("features_json").$type<string[]>().notNull().default([]),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const prices = pgTable("prices", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  billingInterval: text("billing_interval").notNull(), // 'month' | 'quarter' | 'year' | 'one_time'
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("CNY"),
  durationDays: integer("duration_days").notNull(),
  active: boolean("active").notNull().default(true),
});

export const cohorts = pgTable("cohorts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  productId: integer("product_id").references(() => products.id),
  description: text("description").notNull().default(""),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  maxSeats: integer("max_seats").notNull().default(30),
  status: text("status").notNull().default("active"), // 'upcoming' | 'active' | 'completed'
  pinnedCurriculumVersion: text("pinned_curriculum_version").notNull().default("2026.12"),
  pinnedBundleHashMapJson: jsonb("pinned_bundle_hash_map_json")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNo: text("order_no").notNull().unique(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  priceId: integer("price_id")
    .references(() => prices.id)
    .notNull(),
  cohortId: integer("cohort_id").references(() => cohorts.id),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("CNY"),
  provider: text("provider").notNull(), // 'redeem_code' | 'stripe' | 'alipay' | 'wechat' | 'admin_grant'
  status: text("status").notNull().default("pending"), // 'pending' | 'paid' | 'refunded' | 'cancelled'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

export const paymentEvents = pgTable(
  "payment_events",
  {
    id: serial("id").primaryKey(),
    provider: text("provider").notNull(),
    externalEventId: text("external_event_id").notNull(),
    orderId: integer("order_id").references(() => orders.id),
    eventType: text("event_type").notNull(),
    summaryJson: jsonb("summary_json").$type<Record<string, unknown>>().notNull().default({}),
    processedAt: timestamp("processed_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("payment_events_provider_ext_uidx").on(t.provider, t.externalEventId)]
);

export const redeemCodes = pgTable("redeem_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  priceId: integer("price_id")
    .references(() => prices.id)
    .notNull(),
  cohortId: integer("cohort_id").references(() => cohorts.id),
  maxUses: integer("max_uses").notNull().default(1),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: timestamp("expires_at"),
  createdByUserId: integer("created_by_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const entitlements = pgTable("entitlements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  sourceOrderId: integer("source_order_id").references(() => orders.id),
  scopeType: text("scope_type").notNull(),
  scopeRef: text("scope_ref").notNull(),
  status: text("status").notNull().default("active"), // 'active' | 'expired' | 'refunded' | 'revoked'
  validFrom: timestamp("valid_from").defaultNow().notNull(),
  validUntil: timestamp("valid_until").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const unitProgress = pgTable(
  "unit_progress",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    moduleId: text("module_id").notNull(),
    unitId: text("unit_id").notNull(),
    planId: text("plan_id").notNull(),
    curriculumVersion: text("curriculum_version").notNull(),
    completed: boolean("completed").notNull().default(false),
    dodCheckedJson: jsonb("dod_checked_json").$type<string[]>().notNull().default([]),
    artifactDraft: text("artifact_draft").notNull().default(""),
    reflectionNote: text("reflection_note").notNull().default(""),
    selectedTransferTier: text("selected_transfer_tier"),
    untrustedLegacy: boolean("untrusted_legacy").notNull().default(false),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("unit_progress_user_unit_uidx").on(t.userId, t.unitId)]
);

export const customKbEntries = pgTable(
  "custom_kb_entries",
  {
    id: serial("id").primaryKey(),
    clientEntryId: text("client_entry_id").notNull(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    title: text("title").notNull(),
    moduleCode: text("module_code").notNull(),
    category: text("category").notNull(),
    scope: text("scope").notNull(),
    content: text("content").notNull(),
    cautionNote: text("caution_note").notNull().default(""),
    updatedAt: text("updated_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("custom_kb_user_client_uidx").on(t.userId, t.clientEntryId)]
);

export const quizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  moduleId: text("module_id").notNull(),
  quizVersion: text("quiz_version").notNull(),
  answersJson: jsonb("answers_json").$type<Record<string, number>>().notNull(),
  scorePct: integer("score_pct").notNull(),
  correctCount: integer("correct_count").notNull(),
  totalCount: integer("total_count").notNull(),
  weakTopicsJson: jsonb("weak_topics_json").$type<string[]>().notNull().default([]),
  passed: boolean("passed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const skillGrants = pgTable("skill_grants", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  skillId: text("skill_id").notNull(),
  curriculumVersion: text("curriculum_version").notNull(),
  method: text("method").notNull(),
  evidenceSummary: text("evidence_summary").notNull(),
  evidenceSubmissionId: integer("evidence_submission_id"),
  grantedByUserId: integer("granted_by_user_id"),
  grantedAt: timestamp("granted_at").defaultNow().notNull(),
  revokedAt: timestamp("revoked_at"),
});

export const cohortInstructors = pgTable(
  "cohort_instructors",
  {
    id: serial("id").primaryKey(),
    cohortId: integer("cohort_id")
      .references(() => cohorts.id)
      .notNull(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    staffRole: text("staff_role").notNull().default("instructor"), // 'instructor' | 'ta'
    assignedAt: timestamp("assigned_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cohort_instructors_cohort_user_uidx").on(t.cohortId, t.userId)]
);

export const cohortEnrollments = pgTable(
  "cohort_enrollments",
  {
    id: serial("id").primaryKey(),
    cohortId: integer("cohort_id")
      .references(() => cohorts.id)
      .notNull(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    targetPathId: text("target_path_id").notNull().default("indie-dev"),
    status: text("status").notNull().default("active"), // 'active' | 'completed' | 'dropped'
    enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cohort_enrollments_cohort_user_uidx").on(t.cohortId, t.userId)]
);

export const cohortMilestones = pgTable("cohort_milestones", {
  id: serial("id").primaryKey(),
  cohortId: integer("cohort_id")
    .references(() => cohorts.id)
    .notNull(),
  title: text("title").notNull(),
  moduleId: text("module_id").notNull(),
  dueDate: text("due_date").notNull(),
  sortOrder: integer("sort_order").notNull().default(1),
});

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  cohortId: integer("cohort_id").references(() => cohorts.id),
  milestoneId: integer("milestone_id").references(() => cohortMilestones.id),
  moduleId: text("module_id").notNull(),
  labId: text("lab_id"),
  curriculumVersion: text("curriculum_version").notNull(),
  artifactTitle: text("artifact_title").notNull(),
  artifactText: text("artifact_text").notNull(),
  artifactUrl: text("artifact_url"),
  staticAuditJson: jsonb("static_audit_json").$type<Record<string, unknown> | null>(),
  status: text("status").notNull().default("submitted"), // 'submitted' | 'changes_requested' | 'approved'
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const submissionReviews = pgTable("submission_reviews", {
  id: serial("id").primaryKey(),
  submissionId: integer("submission_id")
    .references(() => submissions.id)
    .notNull(),
  reviewerUserId: integer("reviewer_user_id")
    .references(() => users.id)
    .notNull(),
  decision: text("decision").notNull(), // 'changes_requested' | 'approved'
  feedbackMarkdown: text("feedback_markdown").notNull(),
  grantedSkillId: text("granted_skill_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiUsageLogs = pgTable("ai_usage_logs", {
  id: serial("id").primaryKey(),
  requestId: text("request_id").notNull().unique(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  endpoint: text("endpoint").notNull(),
  modelId: text("model_id").notNull(),
  status: text("status").notNull(), // 'ok' | 'error' | 'rate_limited'
  latencyMs: integer("latency_ms").notNull().default(0),
  errorCode: text("error_code"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const leadInquiries = pgTable("lead_inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  organization: text("organization").notNull().default(""),
  inquiryType: text("inquiry_type").notNull(), // 'cohort' | 'enterprise' | 'school'
  message: text("message").notNull(),
  status: text("status").notNull().default("new"), // 'new' | 'contacted' | 'closed'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projectTemplates = pgTable("project_templates", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  trackType: text("track_type").notNull().default("geo-evidence"),
  targetModuleId: text("target_module_id").notNull().default("m13-eng"),
  allowedGlobsJson: jsonb("allowed_globs_json").$type<string[]>().notNull().default([]),
  blockedPathsJson: jsonb("blocked_paths_json").$type<string[]>().notNull().default([]),
  starterSpecMarkdown: text("starter_spec_markdown").notNull(),
  starterRulesContent: text("starter_rules_content").notNull(),
  firstHourChecklistJson: jsonb("first_hour_checklist_json")
    .$type<Array<{ id: string; label: string; detail: string }>>()
    .notNull()
    .default([]),
  boundaryDisclaimer: text("boundary_disclaimer").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projectWorkspaces = pgTable("project_workspaces", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  templateId: integer("template_id").references(() => projectTemplates.id),
  proposalId: integer("proposal_id"),
  appliedProposalVersion: integer("applied_proposal_version").notNull().default(0),
  cohortId: integer("cohort_id").references(() => cohorts.id),
  title: text("title").notNull(),
  repoUrl: text("repo_url").notNull().default(""),
  specMarkdown: text("spec_markdown").notNull(),
  rulesMarkdown: text("rules_markdown").notNull(),
  handoffMarkdown: text("handoff_markdown").notNull().default(""),
  firstHourCheckedJson: jsonb("first_hour_checked_json")
    .$type<string[]>()
    .notNull()
    .default([]),
  lifecycleState: text("lifecycle_state").notNull().default("draft"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const staticAuditRuns = pgTable("static_audit_runs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  workspaceId: integer("workspace_id").references(() => projectWorkspaces.id),
  submissionId: integer("submission_id").references(() => submissions.id),
  moduleId: text("module_id").notNull(),
  passed: boolean("passed").notNull().default(false),
  blockingCount: integer("blocking_count").notNull().default(0),
  warningCount: integer("warning_count").notNull().default(0),
  findingsJson: jsonb("findings_json")
    .$type<
      Array<{
        id: string;
        ruleId: string;
        severity: "blocking" | "warning";
        title: string;
        detail: string;
      }>
    >()
    .notNull()
    .default([]),
  changedFilesJson: jsonb("changed_files_json").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const submissionEvidences = pgTable("submission_evidences", {
  id: serial("id").primaryKey(),
  submissionId: integer("submission_id")
    .references(() => submissions.id)
    .notNull(),
  workspaceId: integer("workspace_id").references(() => projectWorkspaces.id),
  specSnapshot: text("spec_snapshot").notNull().default(""),
  rulesSnapshot: text("rules_snapshot").notNull().default(""),
  changedFilesJson: jsonb("changed_files_json").$type<string[]>().notNull().default([]),
  diffSummary: text("diff_summary").notNull().default(""),
  testCommandLog: text("test_command_log").notNull().default(""),
  handoffSummary: text("handoff_summary").notNull().default(""),
  evalRunId: integer("eval_run_id"),
  staticAuditRunId: integer("static_audit_run_id"),
  aiPrereviewJson: jsonb("ai_prereview_json").$type<Record<string, unknown> | null>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const evalDatasets = pgTable("eval_datasets", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  moduleId: text("module_id").notNull(),
  version: text("version").notNull(),
  casesJson: jsonb("cases_json")
    .$type<Array<Record<string, unknown>>>()
    .notNull()
    .default([]),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const evalRuns = pgTable("eval_runs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  workspaceId: integer("workspace_id").references(() => projectWorkspaces.id),
  datasetSlug: text("dataset_slug").notNull(),
  moduleId: text("module_id").notNull(),
  recallAtK: integer("recall_at_k_pct").notNull().default(0),
  citationPrecision: integer("citation_precision_pct").notNull().default(0),
  aclLeakCount: integer("acl_leak_count").notNull().default(0),
  staleRecallCount: integer("stale_recall_count").notNull().default(0),
  refusalAccuracy: integer("refusal_accuracy_pct").notNull().default(0),
  loopCircuitBreakRate: integer("loop_circuit_break_pct").notNull().default(0),
  passed: boolean("passed").notNull().default(false),
  reportJson: jsonb("report_json").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const examSessions = pgTable("exam_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  moduleId: text("module_id").notNull(),
  quizVersion: text("quiz_version").notNull(),
  questionIdsJson: jsonb("question_ids_json").$type<string[]>().notNull().default([]),
  currentIndex: integer("current_index").notNull().default(0),
  answersJson: jsonb("answers_json").$type<Record<string, number>>().notNull().default({}),
  scorePct: integer("score_pct").notNull().default(0),
  passed: boolean("passed").notNull().default(false),
  weakTopicsJson: jsonb("weak_topics_json").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("in_progress"),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const diagnosticAssessments = pgTable("diagnostic_assessments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  title: text("title").notNull(),
  subject: text("subject").notNull().default("数学"),
  assessmentType: text("assessment_type").notNull().default("exam"), // 'exam' | 'homework' | 'practice'
  scoringSource: text("scoring_source").notNull().default("deterministic_key"), // 'deterministic_key' | 'mixed' | 'ai_suggestion_only'
  totalScore: integer("total_score"),
  maxScore: integer("max_score"),
  consentSharedWithInstructor: boolean("consent_shared_with_instructor").notNull().default(false),
  consentUpdatedAt: timestamp("consent_updated_at"),
  notes: text("notes").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const diagnosticQuestionAttempts = pgTable("diagnostic_question_attempts", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id")
    .references(() => diagnosticAssessments.id)
    .notNull(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  questionNo: text("question_no").notNull(),
  topicTag: text("topic_tag").notNull(),
  promptText: text("prompt_text").notNull(),
  studentAnswer: text("student_answer").notNull().default(""),
  standardAnswer: text("standard_answer").notNull().default(""),
  isCorrect: boolean("is_correct"),
  errorCategory: text("error_category").notNull().default("concept_gap"), // 'concept_gap' | 'calculation_slip' | 'reading_misstep' | 'unstructured_approach' | 'none'
  aiSuggestionJson: jsonb("ai_suggestion_json").$type<{
    label: string;
    rootCause: string;
    nextStep: string;
    mappedModuleId: string | null;
    confidenceNote: string;
  } | null>(),
  remediationStatus: text("remediation_status").notNull().default("pending"), // 'pending' | 'in_progress' | 'reassessed_passed' | 'needs_review'
  reassessedAnswer: text("reassessed_answer").notNull().default(""),
  reassessedCorrect: boolean("reassessed_correct"),
  reassessedAt: timestamp("reassessed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const caseShowcaseConsents = pgTable("case_showcase_consents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  workspaceId: integer("workspace_id")
    .references(() => projectWorkspaces.id)
    .notNull(),
  caseKey: text("case_key").notNull().default("custom"),
  publicTitle: text("public_title").notNull(),
  publicSummary: text("public_summary").notNull(),
  visibilityScope: text("visibility_scope").notNull().default("private"), // 'private' | 'cohort_only' | 'public_sanitized'
  hideSourceCode: boolean("hide_source_code").notNull().default(true),
  creditName: text("credit_name").notNull().default("匿名学员（脱敏）"),
  approvedByStaffUserId: integer("approved_by_staff_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const lessonBlueprints = pgTable("lesson_blueprints", {
  id: serial("id").primaryKey(),
  moduleId: text("module_id").notNull().unique(),
  archetype: text("archetype").notNull(), // 'mindset_context' | 'rules_harness_loop' | 'pattern_changepoint' | 'runtime_governance_capstone'
  title: text("title").notNull(),
  publishedVersionId: integer("published_version_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const lessonBlueprintVersions = pgTable("lesson_blueprint_versions", {
  id: serial("id").primaryKey(),
  blueprintId: integer("blueprint_id")
    .references(() => lessonBlueprints.id)
    .notNull(),
  versionLabel: text("version_label").notNull(),
  status: text("status").notNull().default("draft"), // 'draft' | 'in_review' | 'approved' | 'published' | 'archived'
  payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
  lockedSectionsJson: jsonb("locked_sections_json").$type<string[]>().notNull().default([]),
  changeSummary: text("change_summary").notNull().default(""),
  generationSource: text("generation_source").notNull().default("seed"), // 'seed' | 'human_edit' | 'ai_draft'
  createdByUserId: integer("created_by_user_id"),
  reviewedByUserId: integer("reviewed_by_user_id"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const blueprintQualityAudits = pgTable("blueprint_quality_audits", {
  id: serial("id").primaryKey(),
  versionId: integer("version_id")
    .references(() => lessonBlueprintVersions.id)
    .notNull(),
  passed: boolean("passed").notNull().default(false),
  scorePct: integer("score_pct").notNull().default(0),
  checksJson: jsonb("checks_json").$type<Array<Record<string, unknown>>>().notNull().default([]),
  auditorType: text("auditor_type").notNull().default("deterministic"), // 'deterministic' | 'ai_assisted'
  auditedByUserId: integer("audited_by_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const liveClassroomSessions = pgTable("live_classroom_sessions", {
  id: serial("id").primaryKey(),
  cohortId: integer("cohort_id").references(() => cohorts.id),
  instructorUserId: integer("instructor_user_id")
    .references(() => users.id)
    .notNull(),
  moduleId: text("module_id").notNull(),
  blueprintVersionId: integer("blueprint_version_id"),
  activePhaseId: text("active_phase_id").notNull(),
  activeViewMode: text("active_view_mode").notNull().default("reveal"), // 'reveal' | 'sandbox' | 'repo_diff' | 'student_work'
  promptQuestion: text("prompt_question").notNull().default(""),
  status: text("status").notNull().default("live"), // 'live' | 'ended'
  startedAt: timestamp("started_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const learnerPhaseCheckins = pgTable("learner_phase_checkins", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").references(() => liveClassroomSessions.id),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  moduleId: text("module_id").notNull(),
  phaseId: text("phase_id").notNull(),
  predictionAnswer: text("prediction_answer").notNull().default(""),
  isCorrect: boolean("is_correct"),
  attemptReflection: text("attempt_reflection").notNull().default(""),
  aiHintJson: jsonb("ai_hint_json").$type<{
    hintText: string;
    citations: Array<{ title: string; sectionOrPage: string }>;
    disclaimer: string;
    mode: string;
  } | null>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const moduleParticipationEvents = pgTable(
  "module_participation_events",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    moduleId: text("module_id").notNull(),
    eventType: text("event_type").notNull(), // 'reveal_slide_viewed' | 'unit_visited' | 'phase_checkin'
    refKey: text("ref_key").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("module_part_user_mod_type_ref_uidx").on(t.userId, t.moduleId, t.eventType, t.refKey)]
);

export const personalVaultItems = pgTable(
  "personal_vault_items",
  {
    id: serial("id").primaryKey(),
    clientItemId: text("client_item_id").notNull(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    title: text("title").notNull(),
    entryKind: text("entry_kind").notNull().default("project_note"), // 'concept' | 'project_note' | 'mistake' | 'clip' | 'qa'
    moduleCode: text("module_code").notNull().default("M1"),
    tagsJson: jsonb("tags_json").$type<string[]>().notNull().default([]),
    wikilinksJson: jsonb("wikilinks_json").$type<string[]>().notNull().default([]),
    personalNotes: text("personal_notes").notNull().default(""),
    personalQuestions: text("personal_questions").notNull().default(""),
    sourceType: text("source_type").notNull().default("manual"), // 'blog' | 'teacher_kb' | 'unit' | 'tutor' | 'manual'
    sourceId: text("source_id").notNull().default(""),
    sourceTitle: text("source_title").notNull().default(""),
    sourceUrl: text("source_url").notNull().default(""),
    sourceVersion: text("source_version").notNull().default("v1.0"),
    sourceSnapshot: text("source_snapshot").notNull().default(""),
    archived: boolean("archived").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("personal_vault_user_client_uidx").on(t.userId, t.clientItemId)]
);

export const aiVaultProposals = pgTable("ai_vault_proposals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  proposalType: text("proposal_type").notNull(), // 'tag_suggestion' | 'summary_draft' | 'link_suggestion' | 'conflict_alert'
  targetClientItemId: text("target_client_item_id").notNull().default(""),
  title: text("title").notNull(),
  rationale: text("rationale").notNull().default(""),
  previewPayloadJson: jsonb("preview_payload_json")
    .$type<{
      suggestedTags?: string[];
      suggestedSummaryAppend?: string;
      suggestedWikilink?: string;
    }>()
    .notNull()
    .default({}),
  previousSnapshotJson: jsonb("previous_snapshot_json")
    .$type<{
      tags: string[];
      personalNotes: string;
    } | null>(),
  status: text("status").notNull().default("pending"), // 'pending' | 'applied' | 'dismissed' | 'reverted'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const blogComments = pgTable("blog_comments", {
  id: serial("id").primaryKey(),
  postSlug: text("post_slug").notNull(),
  userId: integer("user_id").references(() => users.id),
  authorName: text("author_name").notNull(),
  authorEmail: text("author_email").notNull().default(""),
  parentId: integer("parent_id"),
  content: text("content").notNull(),
  isAuthorReply: boolean("is_author_reply").notNull().default(false),
  status: text("status").notNull().default("visible"), // 'visible' | 'hidden' | 'pending_federation'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teacherKbCandidates = pgTable("teacher_kb_candidates", {
  id: serial("id").primaryKey(),
  sourceUrl: text("source_url").notNull(),
  title: text("title").notNull(),
  extractedSummary: text("extracted_summary").notNull().default(""),
  targetTrack: text("target_track").notNull().default("engineering"), // 'engineering' | 'runtime-domain'
  proposedModulesJson: jsonb("proposed_modules_json").$type<string[]>().notNull().default([]),
  fetchMethod: text("fetch_method").notNull().default("url_fetch"), // 'url_fetch' | 'manual_crawler_note'
  reviewStatus: text("review_status").notNull().default("pending"), // 'pending' | 'approved' | 'rejected'
  versionTag: text("version_tag").notNull().default("v1.0"),
  reviewedByUserId: integer("reviewed_by_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at"),
});

export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  summary: text("summary").notNull().default(""),
  contentType: text("content_type").notNull().default("article"), // 'article' | 'video' | 'qa'
  status: text("status").notNull().default("draft"), // 'published' | 'preview' | 'draft'
  version: text("version").notNull().default("v1.0"),
  publishedAt: text("published_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  readingMinutes: integer("reading_minutes").notNull().default(5),
  series: text("series").notNull().default(""),
  coverImageUrl: text("cover_image_url").notNull().default(""),
  changelogJson: jsonb("changelog_json").$type<string[]>().notNull().default([]),
  tagsJson: jsonb("tags_json").$type<string[]>().notNull().default([]),
  relatedModuleIdsJson: jsonb("related_module_ids_json").$type<string[]>().notNull().default([]),
  relatedCaseIdsJson: jsonb("related_case_ids_json").$type<string[]>().notNull().default([]),
  videoEmbedJson: jsonb("video_embed_json").$type<Record<string, unknown> | null>(),
  socialLinksJson: jsonb("social_links_json").$type<Record<string, string> | null>(),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  seoKeywordsJson: jsonb("seo_keywords_json").$type<string[]>().notNull().default([]),
  geoDirectAnswer: text("geo_direct_answer").notNull().default(""),
  geoKeyTakeawaysJson: jsonb("geo_key_takeaways_json").$type<string[]>().notNull().default([]),
  faqJson: jsonb("faq_json")
    .$type<Array<{ question: string; answer: string }>>()
    .notNull()
    .default([]),
  wikilinksJson: jsonb("wikilinks_json").$type<string[]>().notNull().default([]),
  bodyMarkdown: text("body_markdown").notNull(),
  sourceOrigin: text("source_origin").notNull().default("manual"), // 'seed' | 'imported_md' | 'imported_url' | 'manual'
  sourceExternalUrl: text("source_external_url").notNull().default(""),
  editorialKind: text("editorial_kind").notNull().default("empirical"), // 'empirical' | 'curated_til' | 'evergreen_synthesis'
  maturityStage: text("maturity_stage").notNull().default("evergreen"), // 'seedling' | 'growing' | 'evergreen'
  evidenceChainJson: jsonb("evidence_chain_json")
    .$type<Array<{ type: string; label: string; url?: string; note: string }>>()
    .notNull()
    .default([]),
  explorableModelId: text("explorable_model_id").notNull().default(""),
  createdByUserId: integer("created_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAtTs: timestamp("updated_at_ts").defaultNow().notNull(),
});

/** Blog newsletter / direct subscribers */
export const blogSubscribers = pgTable(
  "blog_subscribers",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    frequency: text("frequency").notNull().default("weekly"), // 'weekly' | 'monthly' | 'breaking'
    sourceSlug: text("source_slug").notNull().default(""),
    status: text("status").notNull().default("active"), // 'active' | 'unsubscribed'
    unsubscribeToken: text("unsubscribe_token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("blog_subscribers_email_uidx").on(t.email)]
);

/** Lightweight slug-level attribution events (no third-party trackers) */
export const blogEvents = pgTable("blog_events", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull(),
  eventType: text("event_type").notNull(), // 'view' | 'share_copy' | 'vault_save' | 'project_start' | 'subscribe' | 'unsubscribe' | 'module_click'
  utmSource: text("utm_source").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studentProjectProposals = pgTable("student_project_proposals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  title: text("title").notNull(),
  projectGoal: text("project_goal").notNull(),
  backgroundLevel: text("background_level").notNull().default("beginner"),
  expectedOutcome: text("expected_outcome").notNull().default(""),
  sourceArticleSlug: text("source_article_slug").notNull().default(""),
  status: text("status").notNull().default("ai_draft_ready"),
  analysisSource: text("analysis_source").notNull().default("rule_fallback"),
  modelUsed: text("model_used").notNull().default(""),
  fallbackReason: text("fallback_reason").notNull().default(""),
  confidenceNotice: text("confidence_notice").notNull().default(""),
  draftPackageJson: jsonb("draft_package_json")
    .$type<{
      summary: string;
      controlPlaneThesis: string;
      insufficientDetail: boolean;
      confidenceNotice: string;
      recommendedModules: Array<{
        moduleId: string;
        moduleCode: string;
        title: string;
        priority: "core" | "recommended" | "optional";
        reason: string;
      }>;
      prerequisiteSkills: string[];
      starterSpecOutline: string;
      starterRulesHint: string;
      milestones: Array<{ step: number; title: string; deliverable: string }>;
      referenceNoteIds: string[];
    }>()
    .notNull(),
  confirmedPackageJson: jsonb("confirmed_package_json").$type<{
    summary: string;
    controlPlaneThesis: string;
    insufficientDetail: boolean;
    confidenceNotice: string;
    recommendedModules: Array<{
      moduleId: string;
      moduleCode: string;
      title: string;
      priority: "core" | "recommended" | "optional";
      reason: string;
    }>;
    prerequisiteSkills: string[];
    starterSpecOutline: string;
    starterRulesHint: string;
    milestones: Array<{ step: number; title: string; deliverable: string }>;
    referenceNoteIds: string[];
  } | null>(),
  confirmedVersion: integer("confirmed_version").notNull().default(0),
  teacherGuidanceNote: text("teacher_guidance_note").notNull().default(""),
  clarificationHistoryJson: jsonb("clarification_history_json")
    .$type<
      Array<{
        at: string;
        actor: "teacher" | "learner";
        authorName: string;
        note: string;
        amendedGoalSnapshot?: string;
      }>
    >()
    .notNull()
    .default([]),
  sourceTeacherId: integer("source_teacher_id").references(() => users.id),
  claimedByUserId: integer("claimed_by_user_id").references(() => users.id),
  claimedAt: timestamp("claimed_at"),
  submittedAt: timestamp("submitted_at"),
  confirmedAt: timestamp("confirmed_at"),
  withdrawnAt: timestamp("withdrawn_at"),
  learnerUnreadUpdate: boolean("learner_unread_update").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const practiceGuidanceRequests = pgTable("practice_guidance_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  proposalId: integer("proposal_id").references(() => studentProjectProposals.id),
  workspaceId: integer("workspace_id").references(() => projectWorkspaces.id),
  moduleId: text("module_id").notNull().default("m1"),
  guidanceMode: text("guidance_mode").notNull().default("async_review"),
  parentRequestId: integer("parent_request_id"),
  title: text("title").notNull(),
  blockerQuestion: text("blocker_question").notNull(),
  learnerAttempt: text("learner_attempt").notNull().default(""),
  contextSnapshot: text("context_snapshot").notNull().default(""),
  status: text("status").notNull().default("pending"),
  claimedByUserId: integer("claimed_by_user_id").references(() => users.id),
  claimedAt: timestamp("claimed_at"),
  teacherReplyMarkdown: text("teacher_reply_markdown").notNull().default(""),
  responderUserId: integer("responder_user_id").references(() => users.id),
  firstRespondedAt: timestamp("first_responded_at"),
  learnerUnreadReply: boolean("learner_unread_reply").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


// v4.1 Living Courseware Spec & Dual-Bayesian Cognitive Resonance Tables
export const pedagogicalConceptNodes = pgTable("pedagogical_concept_nodes", {
  id: serial("id").primaryKey(),
  conceptId: text("concept_id").notNull().unique(),
  moduleId: text("module_id").notNull(),
  title: text("title").notNull(),
  versionLabel: text("version_label").notNull().default("v4.1"),
  prerequisitesJson: jsonb("prerequisites_json").$type<string[]>().notNull().default([]),
  invariantsJson: jsonb("invariants_json")
    .$type<Array<{ testName: string; inputParams: Record<string, number>; expectedConstraint: string }>>()
    .notNull()
    .default([]),
  misconceptionsJson: jsonb("misconceptions_json")
    .$type<
      Array<{
        misconceptionId: string;
        title: string;
        triggerPattern: string;
        minimalCounterexample: Record<string, number>;
        contrastiveExplanation: string;
      }>
    >()
    .notNull()
    .default([]),
  difficultyKnobsJson: jsonb("difficulty_knobs_json")
    .$type<Array<{ knobId: string; label: string; scaffoldingLevel: "HIGH" | "MEDIUM" | "LOW" | "NONE" }>>()
    .notNull()
    .default([]),
  maskingForbiddenTokensJson: jsonb("masking_forbidden_tokens_json").$type<string[]>().notNull().default([]),
  manifestJson: jsonb("manifest_json").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const learnerBayesianStates = pgTable(
  "learner_bayesian_states",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id)
      .notNull(),
    conceptId: text("concept_id").notNull(),
    moduleId: text("module_id").notNull(),
    pKnow: doublePrecision("p_know").notNull().default(0.25),
    pLearn: doublePrecision("p_learn").notNull().default(0.22),
    pGuess: doublePrecision("p_guess").notNull().default(0.18),
    pSlip: doublePrecision("p_slip").notNull().default(0.1),
    pForget: doublePrecision("p_forget").notNull().default(0.05),
    betaMemory: doublePrecision("beta_memory").notNull().default(0),
    kappaSampling: doublePrecision("kappa_sampling").notNull().default(1.0),
    kappaInference: doublePrecision("kappa_inference").notNull().default(1.0),
    omegaBiasEntropy: doublePrecision("omega_bias_entropy").notNull().default(0.15),
    epistemicProfileJson: jsonb("epistemic_profile_json")
      .$type<{
        rPrecisionRecall: number;
        presentationOrder: "evidence_first" | "concept_first";
        scaffoldingBudget: number;
        deliberatelyUnaware: boolean;
      }>()
      .notNull()
      .default({
        rPrecisionRecall: 0.65,
        presentationOrder: "evidence_first",
        scaffoldingBudget: 0.7,
        deliberatelyUnaware: false,
      }),
    repairActionCount: integer("repair_action_count").notNull().default(0),
    totalActionCount: integer("total_action_count").notNull().default(0),
    avgHesitationMs: integer("avg_hesitation_ms").notNull().default(0),
    ordinalConfidenceLogJson: jsonb("ordinal_confidence_log_json").$type<number[]>().notNull().default([]),
    exploredBranchesJson: jsonb("explored_branches_json").$type<string[]>().notNull().default([]),
    interactionCountSinceColdStart: integer("interaction_count_since_cold_start").notNull().default(0),
    firstInteractionAt: timestamp("first_interaction_at").defaultNow().notNull(),
    lastInterventionAt: timestamp("last_intervention_at"),
    lastInterventionActionCount: integer("last_intervention_action_count").notNull().default(0),
    klDivergenceEgoAlter: doublePrecision("kl_divergence_ego_alter").notNull().default(0.65),
    cognitiveDebtRiskScore: doublePrecision("cognitive_debt_risk_score").notNull().default(0),
    masteryTier: text("mastery_tier").notNull().default("none"), // 'none' | 'instant_pass' | 'steady_internalized'
    comprehensionGatePassed: boolean("comprehension_gate_passed").notNull().default(false),
    feynmanDebugPassed: boolean("feynman_debug_passed").notNull().default(false),
    delayedDueAt3d: timestamp("delayed_due_at_3d"),
    delayedDueAt7d: timestamp("delayed_due_at_7d"),
    delayedPassedAt: timestamp("delayed_passed_at"),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("learner_bayesian_user_concept_uidx").on(t.userId, t.conceptId)]
);

export const bayesianTelemetryLogs = pgTable("bayesian_telemetry_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  conceptId: text("concept_id").notNull(),
  moduleId: text("module_id").notNull(),
  eventKind: text("event_kind").notNull(), // 'prior_probe' | 'sampling_step' | 'repair' | 'iaif_probe' | 'comprehension_gate' | 'feynman_debug' | 'delayed_retrieval'
  confidenceRating: integer("confidence_rating"),
  hesitationMs: integer("hesitation_ms"),
  paramsSnapshotJson: jsonb("params_snapshot_json").$type<Record<string, unknown>>().notNull().default({}),
  outcomeCorrect: boolean("outcome_correct"),
  klBefore: doublePrecision("kl_before").notNull().default(0),
  klAfter: doublePrecision("kl_after").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sandboxMutationPatches = pgTable("sandbox_mutation_patches", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  conceptId: text("concept_id").notNull(),
  triggerReason: text("trigger_reason").notNull(), // 'KL_SPIKE' | 'MISCONCEPTION_HIT' | 'COGNITIVE_DEBT_ALERT' | 'MASTERY_GATE' | 'DELAYED_RETRIEVAL'
  trajectoryPhase: text("trajectory_phase").notNull(), // 'HUMAN_SAMPLING' | 'CONTRASTIVE_PROBE' | 'FEYNMAN_DEBUG' | 'COMPREHENSION_GATE'
  targetLayer: text("target_layer").notNull().default("LAYER_1_SLIDERS"),
  patchPayloadJson: jsonb("patch_payload_json").$type<Record<string, unknown>>().notNull().default({}),
  maskingAuditPassed: boolean("masking_audit_passed").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// v2.2 LectureMD One-Source-Five-Projections & Co-Thinking Tables
// ============================================================

export const moduleLectureRevisions = pgTable("module_lecture_revisions", {
  id: serial("id").primaryKey(),
  moduleId: text("module_id").notNull(),
  blueprintVersionId: integer("blueprint_version_id"),
  versionLabel: text("version_label").notNull(),
  gitCommitSha: text("git_commit_sha").notNull().default("git-head"),
  bundleHash: text("bundle_hash").notNull().unique(),
  compiledStudentAstJson: jsonb("compiled_student_ast_json")
    .$type<Record<string, unknown>>()
    .notNull(),
  compiledInstructorSnapshotJson: jsonb("compiled_instructor_snapshot_json")
    .$type<Record<string, unknown>>()
    .notNull(),
  parsonsAnswerTopologyJson: jsonb("parsons_answer_topology_json")
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  hookAnswerKeyJson: jsonb("hook_answer_key_json")
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  lockedSlotIdsJson: jsonb("locked_slot_ids_json").$type<string[]>().notNull().default([]),
  bookCitationsJson: jsonb("book_citations_json")
    .$type<Array<{ bookId: string; pages: number[] }>>()
    .notNull()
    .default([]),
  status: text("status").notNull().default("published"), // 'published' | 'archived'
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const learnerLecturePriorCommitments = pgTable("learner_lecture_prior_commitments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  moduleId: text("module_id").notNull(),
  hookBlockId: text("hook_block_id").notNull(),
  revisionId: integer("revision_id"),
  priorChoiceOrHypothesis: text("prior_choice_or_hypothesis").notNull(),
  confidenceScore: integer("confidence_score").notNull().default(3),
  posteriorReflectionMarkdown: text("posterior_reflection_markdown").notNull().default(""),
  committedAt: timestamp("committed_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const learnerLectureNotes = pgTable("learner_lecture_notes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  moduleId: text("module_id").notNull(),
  sectionId: text("section_id").notNull().default("main"),
  revisionId: integer("revision_id"),
  authoritativeCitationsJson: jsonb("authoritative_citations_json")
    .$type<Array<Record<string, unknown>>>()
    .notNull()
    .default([]),
  hypothesisMarkdown: text("hypothesis_markdown").notNull().default(""),
  empiricalEvidenceJson: jsonb("empirical_evidence_json")
    .$type<Array<Record<string, unknown>>>()
    .notNull()
    .default([]),
  legacyArchived: boolean("legacy_archived").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const bookSourceIndexes = pgTable("book_source_indexes", {
  id: serial("id").primaryKey(),
  bookId: text("book_id").notNull().unique(),
  edition: text("edition").notNull().default("1st"),
  status: text("status").notNull().default("active"), // 'active' | 'tombstone'
  supersededByBookId: text("superseded_by_book_id"),
  targetModulesJson: jsonb("target_modules_json").$type<string[]>().notNull().default([]),
  provenanceChunksJson: jsonb("provenance_chunks_json")
    .$type<Array<Record<string, unknown>>>()
    .notNull()
    .default([]),
  treeIndexJson: jsonb("tree_index_json").$type<Record<string, unknown>>().notNull().default({}),
  indexedAt: timestamp("indexed_at").defaultNow().notNull(),
});

export const lectureEvidencePatches = pgTable("lecture_evidence_patches", {
  id: serial("id").primaryKey(),
  moduleId: text("module_id").notNull(),
  slotBlockId: text("slot_block_id").notNull(),
  bookId: text("book_id").notNull(),
  pageNumbersJson: jsonb("page_numbers_json").$type<number[]>().notNull().default([]),
  bboxCropId: text("bbox_crop_id").notNull(),
  currentFactAssertion: text("current_fact_assertion").notNull(),
  bookExcerpt: text("book_excerpt").notNull(),
  suggestedPatchDiff: text("suggested_patch_diff").notNull(),
  status: text("status").notNull().default("pending"), // 'pending' | 'approved' | 'rejected'
  reviewedByUserId: integer("reviewed_by_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const trackAssessmentGates = pgTable("track_assessment_gates", {
  id: serial("id").primaryKey(),
  learnerId: integer("learner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  trackId: text("track_id").notNull(), // 'track_01_youth_stem' | 'track_02_expert_creator' | 'track_03_pro_enterprise'
  processArtifactSubmitted: boolean("process_artifact_submitted").notNull().default(false),
  processArtifactUrl: text("process_artifact_url"),
  inClassGatePassed: boolean("in_class_gate_passed").notNull().default(false),
  delayedMasteryPassed: boolean("delayed_mastery_passed").notNull().default(false),
  certificationState: text("certification_state").notNull().default("pending"), // 'pending' | 'provisional_in_class' | 'steady_mastery'
  reviewerNote: text("reviewer_note"),
  reviewedByUserId: integer("reviewed_by_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================
// Blog Ontology v2.1: 预置追问缓存与每日限流计数
// ============================================================

export const blogOntologyAskCache = pgTable("blog_ontology_ask_cache", {
  id: serial("id").primaryKey(),
  cacheKey: text("cache_key").notNull().unique(),
  slug: text("slug").notNull(),
  provider: text("provider").notNull(), // 'doubao' | 'gemini'
  intentMode: text("intent_mode").notNull(),
  answer: text("answer").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const blogOntologyRateLimits = pgTable("blog_ontology_rate_limits", {
  id: serial("id").primaryKey(),
  bucketKey: text("bucket_key").notNull().unique(),
  dayKey: text("day_key").notNull(), // YYYY-MM-DD
  count: integer("count").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});






