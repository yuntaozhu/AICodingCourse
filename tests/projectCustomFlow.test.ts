import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { COURSE_MODULES } from "../src/data/courseCurriculum.ts";
import { VAULT_SOURCE_TYPE_LABELS } from "../src/data/personalVaultStore.ts";
import {
  ANALYSIS_SOURCE_LABELS,
  analyzeProjectDeterministic,
  GUIDANCE_STATUS_LABELS,
  PRIVACY_AND_AI_DISCLOSURE,
  PROPOSAL_STATUS_LABELS,
} from "../src/data/projectCustomStore.ts";

test("Deterministic project analyzer enforces vague-input honesty and maps real curriculum modules", () => {
  const vague = analyzeProjectDeterministic({
    projectGoal: "做个AI工具",
    backgroundLevel: "non_tech",
  });
  assert.equal(vague.insufficientDetail, true);
  assert.ok(vague.recommendedModules.some((m) => m.moduleId === "m1"));
  assert.ok(vague.recommendedModules.some((m) => m.moduleId === "m13-gov"));
  assert.ok(vague.confidenceNotice.includes("补充"));

  const richEngineer = analyzeProjectDeterministic({
    title: "企业私域知识库与 GEO 引用评测系统",
    projectGoal:
      "搭建一个带 ACL 权限预过滤、RAG 检索溯源的知识库系统，要求所有改动必须通过 GitHub PR 静态检查和自动化测试门禁。",
    backgroundLevel: "engineer",
    expectedOutcome: "完整可部署的前后端服务、Eval 评测集以及规范化 Cursor Rules",
  });
  assert.equal(richEngineer.insufficientDetail, false);
  const validIds = new Set(COURSE_MODULES.map((m) => m.id));
  assert.ok(richEngineer.recommendedModules.length >= 3);
  for (const mod of richEngineer.recommendedModules) {
    assert.ok(validIds.has(mod.moduleId), `Unknown moduleId ${mod.moduleId}`);
    assert.ok(mod.reason.length > 8);
  }
  assert.ok(
    richEngineer.recommendedModules.some((m) => m.moduleId === "m12"),
    "RAG/ACL project should recommend M12"
  );
  assert.ok(
    richEngineer.recommendedModules.some((m) => m.moduleId === "m13-eng"),
    "Engineer background should recommend M13-Eng capstone"
  );
  assert.ok(richEngineer.starterSpecOutline.includes("# SPEC 草案"));
  assert.equal(richEngineer.milestones.length, 3);
});

test("Personal Vault labels and project custom workflow statuses stay explicit and non-overwriting", () => {
  assert.equal(VAULT_SOURCE_TYPE_LABELS.teacher_pushed_proposal, "教师推送资料");
  assert.equal(VAULT_SOURCE_TYPE_LABELS.guidance_review, "指导复盘批注");

  assert.ok(PROPOSAL_STATUS_LABELS.ai_draft_ready.includes("不") || PROPOSAL_STATUS_LABELS.ai_draft_ready.includes("本人"));
  assert.ok(PROPOSAL_STATUS_LABELS.needs_clarification.includes("退回"));
  assert.ok(PROPOSAL_STATUS_LABELS.confirmed_pushed.includes("确认"));
  assert.ok(GUIDANCE_STATUS_LABELS.completed.includes("单轮"));
  assert.ok(ANALYSIS_SOURCE_LABELS.rule_preview.includes("本地"));
  assert.ok(PRIVACY_AND_AI_DISCLOSURE.includes("API 密钥"));
});

test("Website 5-block streamline, Blog P0/P1/P2 fixes, and non-overwrite workspace invariants hold", () => {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.resolve(root, rel), "utf8");

  const homeDir = path.resolve(root, "src/website/features/home");
  const homeSrc = fs
    .readdirSync(homeDir)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => read(path.join("src/website/features/home", f)))
    .join("\n");
  const homePageSrc = read("src/website/features/home/OfficialHomePage.tsx");
  const blogHubSrc = read("src/website/features/blog/hub/BlogHubPage.tsx");
  const blogDetailDir = path.resolve(root, "src/website/features/blog/detail");
  const blogDetailSrc = fs
    .readdirSync(blogDetailDir)
    .filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"))
    .map((f) => read(path.join("src/website/features/blog/detail", f)))
    .join("\n");
  const caseDir = path.resolve(root, "src/website/features/cases");
  const caseLibSrc = fs
    .readdirSync(caseDir)
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => read(path.join("src/website/features/cases", f)))
    .join("\n");
  const intakeSrc = read("src/website/shared/widgets/ProjectIntakeWidget.tsx");
  const customPanelSrc = read("src/components/course/CustomProjectsGuidancePanel.tsx");
  const serviceSrc = read("src/server/services/projectCustomService.ts");

  // v2 6-act pure philosophy script anchors on OfficialHomePage
  for (const anchor of [
    'id="hero"',
    'id="copernican-turn"',
    'id="method-demo"',
    'id="coding-everything"',
    'id="sovereign-brain"',
    'id="long-termism"',
    'id="epilogue"',
  ]) {
    assert.ok(homePageSrc.includes(anchor), `OfficialHomePage missing v2 story anchor ${anchor}`);
  }
  assert.ok(
    homePageSrc.includes("SplitLegislativeStage") &&
      homePageSrc.includes("CodingEverythingThesis") &&
      homePageSrc.includes("SovereignLatticeCanvas") &&
      homePageSrc.includes("CompoundingLongTermismCanvas"),
    "Homepage must render the v2 full-bleed interactive visual components"
  );
  assert.ok(
    homePageSrc.includes('"blog"') && homePageSrc.includes('"courses"'),
    "Homepage Epilogue must link to blog and courses"
  );
  assert.equal(
    homePageSrc.includes("<ProjectIntakeWidget") || homePageSrc.includes("<HomePricingSection"),
    false,
    "Phase 1 pure-story homepage must not embed hard-sell pricing or long intake forms"
  );
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), "src/website/shared/widgets/ProjectIntakeWidget.tsx")),
    "ProjectIntakeWidget must remain available for /cases migration"
  );

  // CaseLibraryPage curriculum matrix migration (may live in extracted section components)
  assert.ok(caseLibSrc.includes('id="curriculum-matrix"'), "CaseLibraryPage must host #curriculum-matrix");
  assert.ok(caseLibSrc.includes("STANDARD_STARTER_KIT_TREE"), "CaseLibraryPage must show Starter Kit tree");

  // Blog funnel & P0/P1/P2 fixes (scan detail folder for extracted sections)
  assert.ok(blogHubSrc.includes("isStaff &&"), "BlogHubPage import/write button must be gated behind isStaff");
  assert.equal(blogDetailSrc.includes("#concept-"), false, "BlogPostDetailPage must not emit dead #concept- anchors");
  assert.ok(blogDetailSrc.includes("/blog?q="), "BlogPostDetailPage must map unmatched wikilinks to /blog?q=");
  assert.ok(blogDetailSrc.includes("用这篇文章的思路做你的项目"), "BlogPostDetailPage must offer article-to-project funnel CTA");

  // Non-overwrite & Phase 1 guidance backend guardrails
  assert.ok(
    serviceSrc.includes("appliedProposalVersion") && serviceSrc.includes("confirmedVersion"),
    "Backend must track appliedProposalVersion independently of confirmedVersion to avoid overwriting workspace Markdown"
  );
  assert.ok(
    serviceSrc.includes("activeCount >= 2") || serviceSrc.includes("activeRequests.length >= 2"),
    "Phase 1 async guidance must enforce max 2 concurrent active requests per project"
  );
  assert.ok(
    serviceSrc.includes("将在二期联动正式作业提交流程开放") &&
      serviceSrc.includes("将在三期按实战营/企业内训容量定向开放"),
    "Backend must honestly gate unlaunched Phase 2/3 guidance modes"
  );

  // Zero banned UI patterns in new/refactored components
  for (const [name, content] of [
    ["OfficialHomePage", homeSrc],
    ["BlogHubPage", blogHubSrc],
    ["BlogPostDetailPage", blogDetailSrc],
    ["ProjectIntakeWidget", intakeSrc],
    ["CustomProjectsGuidancePanel", customPanelSrc],
  ]) {
    assert.equal(content.includes("animate-pulse"), false, `${name} must not use animate-pulse status dots`);
    assert.equal(content.includes("border-l-4"), false, `${name} must not use border-l-4 bars`);
  }

  const appServerSrc = read("src/server/app.ts");
  assert.ok(
    appServerSrc.includes('"/api/instructor/custom-capacity"'),
    "Server must expose /api/instructor/custom-capacity for Step 5 capacity telemetry"
  );
});

test("computeCustomCapacitySummary accurately computes conversion rates, latency minutes, and Phase 2/3 readiness", async () => {
  const { computeCustomCapacitySummary } = await import(
    "../src/server/services/projectCustomService.ts"
  );

  const summary = computeCustomCapacitySummary(
    [
      { status: "ai_draft_ready", submittedAt: null, confirmedAt: null },
      {
        status: "confirmed_pushed",
        submittedAt: new Date("2026-12-01T10:00:00Z"),
        confirmedAt: new Date("2026-12-01T11:00:00Z"),
      },
      { status: "needs_clarification", submittedAt: new Date("2026-12-01T12:00:00Z"), confirmedAt: null },
      { status: "withdrawn_or_closed", submittedAt: new Date("2026-12-01T13:00:00Z"), confirmedAt: null },
    ],
    [
      {
        status: "completed",
        createdAt: new Date("2026-12-01T10:00:00Z"),
        firstRespondedAt: new Date("2026-12-01T10:30:00Z"),
      },
      {
        status: "pending",
        createdAt: new Date("2026-12-01T11:00:00Z"),
        firstRespondedAt: null,
      },
      {
        status: "cancelled",
        createdAt: new Date("2026-12-01T12:00:00Z"),
        firstRespondedAt: null,
      },
    ]
  );

  assert.equal(summary.proposalMetrics.totalDraftsAndProposals, 4);
  assert.equal(summary.proposalMetrics.aiDraftOnlyCount, 1);
  assert.equal(summary.proposalMetrics.submittedCount, 3);
  assert.equal(summary.proposalMetrics.draftToSubmitRate, 75);
  assert.equal(summary.proposalMetrics.clarificationOrWithdrawRate, 67);
  assert.equal(summary.proposalMetrics.avgReviewLatencyMinutes, 60);

  assert.equal(summary.guidanceMetrics.totalRequests, 3);
  assert.equal(summary.guidanceMetrics.activeQueueCount, 1);
  assert.equal(summary.guidanceMetrics.completedCount, 1);
  assert.equal(summary.guidanceMetrics.cancelledCount, 1);
  assert.equal(summary.guidanceMetrics.cancelRate, 33);
  assert.equal(summary.guidanceMetrics.avgResponseLatencyMinutes, 30);

  assert.equal(summary.phaseReadiness.phase1Status, "open");
  assert.equal(summary.phaseReadiness.phase2Ready, true);
  assert.equal(summary.phaseReadiness.phase3Ready, false);
});

test("P0 structural fixes: ?q= sync, guidance loadData deps, escaped non-blocking email, unified SEO title", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const read = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");

  const blogHubSrc =
    read("src/website/features/blog/hub/BlogHubPage.tsx") +
    "\n" +
    read("src/website/shared/hooks/useCatalogFilter.ts");
  assert.ok(blogHubSrc.includes('.get("q")') || blogHubSrc.includes('queryParamKey: "q"'));
  assert.ok(blogHubSrc.includes('"popstate"'));

  const guidanceSrc = read("src/components/course/CustomProjectsGuidancePanel.tsx");
  assert.ok(guidanceSrc.includes("}, [session]);"));
  assert.equal(guidanceSrc.includes("}, [session, selectedProposalId]);"), false);

  const customServiceSrc = read("src/server/services/projectCustomService.ts");
  assert.ok(customServiceSrc.includes("function escapeEmailHtml("));
  assert.ok(customServiceSrc.includes("AbortSignal.timeout(2500)"));
  assert.equal(customServiceSrc.includes("void sendNonBlockingStatusEmail("), false);
  assert.ok(customServiceSrc.includes("await sendNonBlockingStatusEmail("));

  const appSrc = read("src/App.tsx");
  assert.ok(appSrc.includes("公开专栏 · Coding Everything ·"));
});

test("collaboration preference mapping, DB rate limit, guidance tier quota, and blog OG share HTML", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { analyzeProjectDeterministic, resolveCollaborationPreference } = await import(
    "../src/data/projectCustomStore.ts"
  );
  const { evaluateGuidanceQuotaPolicy } = await import(
    "../src/server/services/projectCustomService.ts"
  );
  const { buildBlogPostShareHtml } = await import("../src/server/services/blogService.ts");

  const strictPref = resolveCollaborationPreference("协作偏好：步步严格防错（E_u r=0.85）");
  assert.equal(strictPref.key, "strict_debug");

  const strictPkg = analyzeProjectDeterministic({
    projectGoal: "做一个支持多角色权限审批和自动测试的内部工单后台",
    backgroundLevel: "beginner",
    expectedOutcome: "协作偏好：步步严格防错（E_u r=0.85）",
  });
  assert.ok(strictPkg.recommendedModules.some((m) => m.moduleId === "m5"));
  assert.ok(strictPkg.starterRulesHint.includes("4)"));

  assert.equal(
    evaluateGuidanceQuotaPolicy({ accessTier: "free", nonCancelledTotal: 1, nonCancelledLast30Days: 1 }).allowed,
    true
  );
  const freeBlocked = evaluateGuidanceQuotaPolicy({
    accessTier: "free",
    nonCancelledTotal: 2,
    nonCancelledLast30Days: 2,
  });
  assert.equal(freeBlocked.allowed, false);
  if (!freeBlocked.allowed) assert.equal(freeBlocked.status, 403);

  const selfBlocked = evaluateGuidanceQuotaPolicy({
    accessTier: "self_paced",
    nonCancelledTotal: 20,
    nonCancelledLast30Days: 12,
  });
  assert.equal(selfBlocked.allowed, false);
  if (!selfBlocked.allowed) assert.equal(selfBlocked.status, 429);

  assert.equal(
    evaluateGuidanceQuotaPolicy({
      accessTier: "cohort_mentored",
      nonCancelledTotal: 50,
      nonCancelledLast30Days: 25,
    }).allowed,
    true
  );

  const shareHtml = buildBlogPostShareHtml("https://example.com", {
    slug: "test-post",
    title: 'Test <Title> & "Quote"',
    subtitle: "",
    summary: "Summary text",
    contentType: "article",
    bodyMarkdown: "# Hello",
    series: "工程实践",
    tags: ["AI Coding"],
    status: "published",
    version: "v1.0",
    publishedAt: "2026-12-01T00:00:00Z",
    updatedAt: "2026-12-01T00:00:00Z",
    readingMinutes: 3,
    changelog: ["v1.0：测试用修订记录"],
    relatedModuleIds: ["m1"],
    relatedCaseIds: [],
  });
  assert.ok(shareHtml.includes('property="og:title"'));
  assert.ok(shareHtml.includes("Test &lt;Title&gt; &amp; &quot;Quote&quot;"));
  assert.ok(shareHtml.includes("application/ld+json"));
  assert.ok(shareHtml.includes("核心结论") || shareHtml.includes("Hello"));

  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), "vercel.json"), "utf8");
  assert.ok(vercelJson.includes("/api/blog/share/:slug"));

  const customServiceSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/server/services/projectCustomService.ts"),
    "utf8"
  );
  assert.ok(customServiceSrc.includes("checkProposalAnalyzeRateLimit"));
});

test("Phase 2 guidance modes: milestone_gate & live_1on1 access gating, quotas, UI hooks, and 6th published article", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { GUIDANCE_MODE_LABELS } = await import("../src/data/projectCustomStore.ts");
  const { evaluateGuidanceQuotaPolicy } = await import(
    "../src/server/services/projectCustomService.ts"
  );
  const { getPublishedBlogPosts } = await import("../src/data/blogPosts.ts");

  assert.equal(GUIDANCE_MODE_LABELS.milestone_gate, "关键里程碑审校");
  assert.equal(GUIDANCE_MODE_LABELS.live_1on1, "1 对 1 连线预约");

  // Phase 2/3 modes are honestly gated until launch — entitlement does not unlock them yet.
  for (const tier of ["free", "self_paced", "cohort_mentored", "enterprise_training", "staff"] as const) {
    const milestone = evaluateGuidanceQuotaPolicy({
      accessTier: tier,
      guidanceMode: "milestone_gate",
      nonCancelledTotal: 0,
      nonCancelledLast30Days: 0,
    });
    assert.equal(milestone.allowed, false);
    if (!milestone.allowed) {
      assert.equal(milestone.status, 403);
      assert.match(milestone.error, /将在二期联动正式作业提交流程开放/);
    }

    const live = evaluateGuidanceQuotaPolicy({
      accessTier: tier,
      guidanceMode: "live_1on1",
      nonCancelledTotal: 0,
      nonCancelledLast30Days: 0,
    });
    assert.equal(live.allowed, false);
    if (!live.allowed) {
      assert.equal(live.status, 403);
      assert.match(live.error, /将在三期按实战营\/企业内训容量定向开放/);
    }
  }

  const guidancePanelSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/course/CustomProjectsGuidancePanel.tsx"),
    "utf8"
  );
  assert.ok(guidancePanelSrc.includes('setGuidanceMode("milestone_gate")'));
  assert.ok(guidancePanelSrc.includes('setGuidanceMode("live_1on1")'));

  const cockpitSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/lms/InstructorCockpit.tsx"),
    "utf8"
  );
  assert.ok(cockpitSrc.includes("GUIDANCE_MODE_LABELS"));

  const published = getPublishedBlogPosts();
  assert.ok(published.length >= 6);
  assert.ok(
    published.some((p) => p.slug === "from-idea-to-instructor-verified-project-workflow")
  );
});




