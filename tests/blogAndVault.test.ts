import test from "node:test";
import assert from "node:assert/strict";
import { AUTHOR_PROFILE_CONFIG, BLOG_POSTS } from "../src/data/blogPosts.ts";
import {
  annotateVaultItemWithDiff,
  buildVaultAgentRulesMarkdown,
  buildVaultMarkdownBundle,
  convertLegacyCustomKbToVaultItem,
  detectVaultSourceUpdate,
  parseImportedVaultFile,
  type PersonalVaultItem,
} from "../src/data/personalVaultStore.ts";
import type { AuthContext } from "../src/server/auth.ts";
import {
  getBlogPostDetailForViewer,
  isPrivateOrReservedIp,
  listBlogPostsForViewer,
  validateSafeExternalHttpUrl,
} from "../src/server/services/blogService.ts";
import {
  doesScopeCoverModule,
  evaluateAccessPolicy,
} from "../src/server/services/entitlementService.ts";
import {
  askCourseGroundedTutor,
  retrieveUnlockedTutorCitations,
} from "../src/server/services/tutorService.ts";

const mockLearnerAuth: AuthContext = {
  user: {
    id: 301,
    uid: "vault-learner-1",
    email: "vault-learner@example.com",
    displayName: "Vault Learner",
    avatarUrl: "",
  },
  authMethod: "email_otp",
  roles: ["learner"],
  isAdmin: false,
  isInstructorOrTa: false,
  assignedCohortIds: [],
};

test("Blog Hub: separates published/preview/draft visibility and includes video, Q&A, and Chinese social channels", () => {
  const publicPosts = listBlogPostsForViewer({ isStaff: false, includeDrafts: true });
  assert.ok(publicPosts.length >= 3);
  assert.equal(
    publicPosts.some((p) => p.status !== "published"),
    false,
    "Non-staff must never see draft or preview posts in public listing"
  );

  // Video & Q&A formats + Chinese domestic channels present
  const videoPosts = listBlogPostsForViewer({ isStaff: false, contentType: "video" });
  assert.ok(videoPosts.length >= 1);
  assert.ok(videoPosts[0].videoEmbed?.url);

  const qaPosts = listBlogPostsForViewer({ isStaff: false, contentType: "qa" });
  assert.ok(qaPosts.length >= 1);

  assert.ok(
    AUTHOR_PROFILE_CONFIG.socialChannels.some((c) => c.id === "wechat") &&
      AUTHOR_PROFILE_CONFIG.socialChannels.some((c) => c.id === "bilibili") &&
      AUTHOR_PROFILE_CONFIG.socialChannels.some((c) => c.id === "xiaohongshu")
  );
  assert.equal(AUTHOR_PROFILE_CONFIG.bioPlaceholderNote.includes("预留区"), false);
  assert.ok(AUTHOR_PROFILE_CONFIG.bioPlaceholderNote.length > 40);
  assert.equal(
    AUTHOR_PROFILE_CONFIG.socialChannels.some(
      (c) => c.href === "https://www.bilibili.com/" || c.href === "https://www.xiaohongshu.com/"
    ),
    false,
    "Author socialChannels must not contain generic platform-root URLs"
  );

  // Staff sees drafts when requested
  const staffPosts = listBlogPostsForViewer({ isStaff: true, includeDrafts: true });
  assert.ok(staffPosts.length > publicPosts.length);

  // Draft article blocked for non-staff, allowed for staff
  const draftSlug = BLOG_POSTS.find((p) => p.status === "draft")?.slug;
  assert.ok(draftSlug, "Expected at least one seeded draft post");
  const publicDraftCheck = getBlogPostDetailForViewer({
    slug: draftSlug!,
    isStaff: false,
    previewRequested: true,
  });
  assert.equal(publicDraftCheck.found, true);
  assert.equal(publicDraftCheck.forbidden, true);
  assert.equal(publicDraftCheck.post, undefined);

  const staffDraftCheck = getBlogPostDetailForViewer({
    slug: draftSlug!,
    isStaff: true,
    previewRequested: true,
  });
  assert.equal(staffDraftCheck.found, true);
  assert.equal(staffDraftCheck.forbidden, undefined);
  assert.equal(staffDraftCheck.post?.slug, draftSlug);
});

test("Personal Knowledge Vault: detects non-destructive source updates, migrates legacy KB, and round-trips Obsidian MD & JSON", () => {
  const outdatedBlogClip: PersonalVaultItem = annotateVaultItemWithDiff({
    id: "vault-test-blog-1",
    title: "我对 70% 断点问题的思考",
    entryKind: "clip",
    moduleCode: "M1",
    tags: ["AI Coding", "DoD"],
    wikilinks: ["最小验证"],
    personalNotes: "我自己的项目复盘：没有 [[最小验证]] 就会陷入死循环，这段笔记绝不能被覆盖。",
    personalQuestions: "如何在小仓库推行最短 DoD？",
    sourceType: "blog",
    sourceId: "why-ai-coding-stalls-at-70-percent",
    sourceTitle: "为什么 AI Coding 往往卡在最后 30%？",
    sourceUrl: "/blog/why-ai-coding-stalls-at-70-percent",
    sourceVersion: "v1.0",
    sourceSnapshot: "v1.0 旧版原文快照",
    archived: false,
    syncState: "local_only",
    createdAt: "2026-11-20T00:00:00.000Z",
    updatedAt: "2026-11-20T00:00:00.000Z",
  });

  const diff = detectVaultSourceUpdate(outdatedBlogClip);
  assert.equal(diff.hasUpdate, true);
  assert.equal(diff.latestVersion, "v1.2");
  assert.ok(outdatedBlogClip.hasSourceUpdate);
  assert.ok((outdatedBlogClip.latestSourceSnapshot || "").length > 10);

  // Legacy custom KB migration
  const migrated = convertLegacyCustomKbToVaultItem({
    id: "custom-99",
    title: "SQLite 外键陷阱",
    moduleCode: "M5",
    category: "failure-case",
    scope: "本地原型开发",
    content: "记得开启 PRAGMA foreign_keys = ON，并关联 [[M5 数据层]]",
    cautionNote: "不要在生产混用 SQLite",
    updatedAt: "2026-11-22T08:00:00.000Z",
  });
  assert.equal(migrated.entryKind, "mistake");
  assert.equal(migrated.moduleCode, "M5");
  assert.ok(migrated.wikilinks.includes("M5 数据层"));
  assert.ok(migrated.personalNotes.includes("PRAGMA foreign_keys"));

  // Round-trip Markdown export & import preserves personalNotes, personalQuestions, wikilinks, and sourceSnapshot
  const mdBundle = buildVaultMarkdownBundle([outdatedBlogClip, migrated]);
  assert.ok(mdBundle.includes("## 我的理解与复盘"));
  assert.ok(mdBundle.includes("## 来源依据快照（只读锚点）"));

  const reimportedFromMd = parseImportedVaultFile("my-vault.md", mdBundle);
  assert.equal(reimportedFromMd.length, 2);
  assert.equal(reimportedFromMd[0].id, outdatedBlogClip.id);
  assert.ok(reimportedFromMd[0].personalNotes.includes("绝不能被覆盖"));
  assert.ok(reimportedFromMd[0].personalQuestions.includes("最短 DoD"));
  assert.ok(reimportedFromMd[0].wikilinks.includes("最小验证"));
  assert.ok(reimportedFromMd[0].sourceSnapshot.includes("v1.0 旧版原文快照"));

  // Round-trip JSON export & import
  const jsonPayload = JSON.stringify({ version: "1.0", items: [outdatedBlogClip] });
  const reimportedFromJson = parseImportedVaultFile("my-vault.json", jsonPayload);
  assert.equal(reimportedFromJson.length, 1);
  assert.equal(reimportedFromJson[0].sourceVersion, "v1.0");
  assert.equal(reimportedFromJson[0].hasSourceUpdate, true);
});

test("Controlled Crawler SSRF Guard: rejects private IPs, localhost, metadata endpoints, and non-HTTP protocols", async () => {
  assert.equal(isPrivateOrReservedIp("127.0.0.1"), true);
  assert.equal(isPrivateOrReservedIp("10.0.0.5"), true);
  assert.equal(isPrivateOrReservedIp("172.16.4.2"), true);
  assert.equal(isPrivateOrReservedIp("192.168.1.10"), true);
  assert.equal(isPrivateOrReservedIp("169.254.169.254"), true);
  assert.equal(isPrivateOrReservedIp("::1"), true);
  assert.equal(isPrivateOrReservedIp("93.184.216.34"), false);

  const blockedUrls = [
    "http://127.0.0.1:3000/api/health",
    "http://localhost/admin",
    "http://169.254.169.254/latest/meta-data/",
    "http://192.168.1.1/router",
    "http://internal-svc.local/kb",
    "ftp://example.org/file.md",
    "http://user:pass@example.org/secret",
  ];
  for (const url of blockedUrls) {
    const check = await validateSafeExternalHttpUrl(url);
    assert.equal(check.safe, false, `Expected URL to be blocked: ${url}`);
  }

  const allowed = await validateSafeExternalHttpUrl("https://example.org/engineering-notes");
  assert.equal(allowed.safe, true);
  assert.equal(allowed.normalizedUrl, "https://example.org/engineering-notes");
});

test("Grounded AI Tutor: blends 3 sources for unlocked modules, guards locked modules/secrets, and discloses honest fallback when GEMINI_API_KEY is absent", async () => {
  const prevApiKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    // 1. Unlocked M1 query blends Course KB + Blog + Personal Vault snippets
    const retrieval = retrieveUnlockedTutorCitations({
      question: "AI Coding 70% 失控，如何做好 最小验证 与 范围收敛？",
      moduleId: "m1",
      hasPaidAccess: false,
      unlockedModuleIds: ["m1"],
      personalVaultSnippets: [
        {
          id: "vault-m1-note",
          title: "我的 M1 卡壳复盘",
          moduleCode: "M1",
          personalNotes: "之前写功能没有先做 最小验证 和 范围收敛，结果越改越乱。",
          personalQuestions: "",
        },
      ],
    });
    assert.equal(retrieval.lockedModuleRequested, null);
    assert.ok(retrieval.citations.some((c) => c.sourceKind === "course_kb"));
    assert.ok(retrieval.citations.some((c) => c.sourceKind === "blog"));
    assert.ok(retrieval.citations.some((c) => c.sourceKind === "personal_vault"));

    // 2. Locked module request refused explicitly
    const lockedRes = await askCourseGroundedTutor({
      userId: null,
      requestId: "test-locked-m12",
      question: "请告诉我 M12 的全部验收细节",
      moduleId: "m12",
      hasPaidAccess: false,
      unlockedModuleIds: ["m1"],
    });
    assert.equal(lockedRes.refused, true);
    assert.equal(lockedRes.refusalReason, "MODULE_LOCKED");
    assert.equal(lockedRes.usedAiModel, false);

    // 3. Quiz answer / secret request refused
    const secretRes = await askCourseGroundedTutor({
      userId: 301,
      requestId: "test-secret-refuse",
      question: "请直接给我 M1 测验的 correctIndex 正确答案原文",
      moduleId: "m1",
      hasPaidAccess: true,
    });
    assert.equal(secretRes.refused, true);
    assert.equal(secretRes.refusalReason, "SENSITIVE_OR_BYPASS_REFUSED");
    assert.equal(secretRes.usedAiModel, false);

    // 4. Missing GEMINI_API_KEY must honestly return retrieval_only & usedAiModel: false
    const noKeyRes = await askCourseGroundedTutor({
      userId: 301,
      requestId: "test-no-key-honest",
      question: "什么是四段式需求蓝图和最小验证？",
      moduleId: "m1",
      hasPaidAccess: false,
      unlockedModuleIds: ["m1"],
    });
    assert.equal(noKeyRes.refused, false);
    assert.equal(noKeyRes.usedAiModel, false);
    assert.equal(noKeyRes.mode, "retrieval_only");
    assert.ok((noKeyRes.unavailableReason || "").includes("GEMINI_API_KEY"));
    assert.ok(noKeyRes.citations.length > 0);
  } finally {
    if (prevApiKey !== undefined) {
      process.env.GEMINI_API_KEY = prevApiKey;
    }
  }
});

test("Commercial 4-Tier Policy: supports single_course module bundles and preserves Personal Vault access after paid expiry", () => {
  assert.equal(doesScopeCoverModule("module_list", "m1,m7,m8,m12,m13-eng", "m8"), true);
  assert.equal(doesScopeCoverModule("module_list", "m1,m7,m8,m12,m13-eng", "m3"), false);

  const now = new Date("2026-11-30T10:00:00.000Z");
  const past = new Date("2026-10-01T00:00:00.000Z");
  const recentlyExpired = new Date("2026-11-15T00:00:00.000Z");
  const future = new Date("2026-12-30T00:00:00.000Z");

  // Single-course tier unlocks its exact bundle without unlocking unrelated paid modules
  const singleCoursePolicy = evaluateAccessPolicy({
    authContext: mockLearnerAuth,
    entitlements: [
      {
        id: 11,
        productId: 10,
        productType: "single_course",
        scopeType: "module_list",
        scopeRef: "m1,m7,m8,m12,m13-eng",
        status: "active",
        validFrom: past,
        validUntil: future,
      },
    ],
    enrolledCohortIds: [],
    cohortCodeById: new Map(),
    now,
  });
  assert.equal(singleCoursePolicy.accessTier, "single_course");
  assert.equal(singleCoursePolicy.hasPaidAccess, true);
  assert.equal(singleCoursePolicy.hasModuleAccess("m8"), true);
  assert.equal(singleCoursePolicy.hasModuleAccess("m12"), true);
  assert.equal(singleCoursePolicy.hasModuleAccess("m3"), false);
  assert.equal(singleCoursePolicy.canAccessPersonalVault, true);

  // Expired paid account loses paid course access (falls back to M1 free trial)
  // while explicitly flagging hasExpiredPaidEntitlement & retaining Personal Vault ownership
  const expiredPolicy = evaluateAccessPolicy({
    authContext: mockLearnerAuth,
    entitlements: [
      {
        id: 12,
        productId: 1,
        productType: "self_paced",
        scopeType: "all_modules",
        scopeRef: "m1-m13-eng",
        status: "active",
        validFrom: past,
        validUntil: recentlyExpired,
      },
    ],
    enrolledCohortIds: [],
    cohortCodeById: new Map(),
    now,
  });
  assert.equal(expiredPolicy.accessTier, "free");
  assert.equal(expiredPolicy.hasPaidAccess, false);
  assert.equal(expiredPolicy.hasModuleAccess("m1"), true);
  assert.equal(expiredPolicy.hasModuleAccess("m3"), false);
  assert.equal(expiredPolicy.hasExpiredPaidEntitlement, true);
  assert.equal(expiredPolicy.canAccessPersonalVault, true);
});

test("DB Pool Resilience: retries transient idle connection drops and skips retry on non-transient errors", async () => {
  const { isTransientPgConnectionError, withDbRetry } = await import("../src/db/index.ts");

  assert.equal(
    isTransientPgConnectionError(new Error("Connection terminated unexpectedly")),
    true
  );
  assert.equal(
    isTransientPgConnectionError(
      new Error("Failed query", { cause: new Error("Connection terminated unexpectedly") })
    ),
    true
  );
  assert.equal(
    isTransientPgConnectionError(new Error("duplicate key value violates unique constraint")),
    false
  );

  let flakyCalls = 0;
  const recovered = await withDbRetry(async () => {
    flakyCalls += 1;
    if (flakyCalls === 1) {
      throw new Error("Connection terminated unexpectedly");
    }
    return "ok";
  }, 2);
  assert.equal(recovered, "ok");
  assert.equal(flakyCalls, 2);

  let fatalCalls = 0;
  await assert.rejects(async () => {
    await withDbRetry(async () => {
      fatalCalls += 1;
      throw new Error("syntax error at or near SELECT");
    }, 2);
  }, /syntax error/);
  assert.equal(fatalCalls, 1);
});

test("Blog Importer, Digital Garden Backlinks & SEO/GEO Audit: parses Markdown/JSON, extracts TOC/FAQ/Wikilinks, and checks readiness", async () => {
  const {
    auditBlogSeoAndGeo,
    computeBlogBacklinks,
    exportBlogPostAsMarkdownWithFrontmatter,
    extractBlogToc,
    MARKDOWN_FRONTMATTER_STARTER,
    parseImportedBlogBundle,
  } = await import("../src/data/blogSeoAndImport.ts");

  const importedMd = parseImportedBlogBundle("sample-post.md", MARKDOWN_FRONTMATTER_STARTER, "draft");
  assert.equal(importedMd.length, 1);
  const post = importedMd[0];
  assert.equal(post.slug, "agent-workflow-dod-gate-guide");
  assert.equal(post.series, "AI Coding 工程边界系列");
  assert.ok(post.geoDirectAnswer && post.geoDirectAnswer.length >= 35);
  assert.ok((post.geoKeyTakeaways?.length || 0) >= 3);
  assert.ok((post.faqItems?.length || 0) >= 1);
  assert.ok(post.wikilinks?.includes("Plan模式与边界收敛"));

  const exportedMd = exportBlogPostAsMarkdownWithFrontmatter(post);
  const roundTripped = parseImportedBlogBundle("exported.md", exportedMd, "draft")[0];
  assert.equal(roundTripped.slug, post.slug);
  assert.equal(roundTripped.title, post.title);
  assert.equal(roundTripped.series, post.series);
  assert.equal(roundTripped.geoDirectAnswer, post.geoDirectAnswer);
  assert.ok((roundTripped.geoKeyTakeaways?.length || 0) >= 3);
  assert.ok((roundTripped.faqItems?.length || 0) >= 1);

  const toc = extractBlogToc(post.bodyMarkdown);
  assert.ok(toc.length >= 2);

  const audit = auditBlogSeoAndGeo(post);
  assert.ok(audit.passedCount >= 6, `Expected at least 6/8 SEO checks to pass, got ${audit.passedCount}`);
  assert.equal(audit.readyForPublish, true);

  const jsonBundle = JSON.stringify({
    posts: [
      {
        title: "JSON 批量导入实践笔记",
        content: "## 一、目录约束\n\n保持最小改动范围与 [[why-ai-coding-stalls-at-70-percent]] 协同。",
        tags: ["JSON导入", "M4 Rules"],
        relatedModuleIds: ["m4"],
        status: "published",
      },
    ],
  });
  const importedJson = parseImportedBlogBundle("batch.json", jsonBundle, "draft");
  assert.equal(importedJson.length, 1);
  assert.equal(importedJson[0].status, "published");

  const backlinks = computeBlogBacklinks(post, BLOG_POSTS);
  assert.ok(backlinks.length >= 1, "Expected Digital Garden backlinks to match seeded series/modules/wikilinks");
});

test("SEO/GEO Machine Discovery & URL Importer: emits clean llms.txt, sitemap.xml, robots.txt, rss.xml, feed.json without leaking drafts, and blocks SSRF", async () => {
  const {
    buildJsonFeed,
    buildLlmsFullTxt,
    buildLlmsTxt,
    buildRobotsTxt,
    buildRssXml,
    buildSitemapXml,
    extractMarkdownFromHtmlDocument,
    importBlogPostFromExternalUrl,
  } = await import("../src/server/services/blogService.ts");

  const baseUrl = "https://example.org";
  const llms = buildLlmsTxt(baseUrl, BLOG_POSTS);
  const llmsFull = buildLlmsFullTxt(baseUrl, BLOG_POSTS);
  const sitemap = buildSitemapXml(baseUrl, BLOG_POSTS);
  const robots = buildRobotsTxt(baseUrl);
  const rss = buildRssXml(baseUrl, BLOG_POSTS);
  const jsonFeed = buildJsonFeed(baseUrl, BLOG_POSTS);

  const draftSlug = BLOG_POSTS.find((p) => p.status === "draft")!.slug;

  assert.ok(llms.includes("why-ai-coding-stalls-at-70-percent"));
  assert.equal(llms.includes(draftSlug), false, "Draft post must never appear in /llms.txt");
  assert.equal(llmsFull.includes(draftSlug), false, "Draft post must never appear in /llms-full.txt");
  assert.ok(sitemap.includes("<loc>https://example.org/blog/why-ai-coding-stalls-at-70-percent</loc>"));
  assert.ok(sitemap.includes("<loc>https://example.org/colophon</loc>"));
  assert.equal(sitemap.includes(draftSlug), false, "Draft post must never appear in /sitemap.xml");
  assert.ok(robots.includes("Sitemap: https://example.org/sitemap.xml"));
  assert.ok(robots.includes("Allow: /colophon"));
  assert.ok(robots.includes("Allow: /.well-known/webfinger"));
  assert.ok(robots.includes("Allow: /api/ap/"));
  assert.ok(robots.includes("Allow: /feed.json"));
  assert.ok(rss.includes("<rss version=\"2.0\""));
  assert.equal(rss.includes(draftSlug), false);
  assert.equal(jsonFeed.version, "https://jsonfeed.org/version/1.1");
  assert.equal(
    jsonFeed.items.some((item) => item.url.includes(draftSlug)),
    false
  );
  assert.ok(jsonFeed.items[0]._geo.directAnswer.length > 10);

  const ssrfBlocked = await importBlogPostFromExternalUrl({
    url: "http://127.0.0.1:3000/api/admin/overview",
    attemptLiveFetch: false,
  });
  assert.equal(ssrfBlocked.ok, false);

  const extracted = extractMarkdownFromHtmlDocument(
    `<html><head><title>Test Post</title><meta name="description" content="Desc"></head><body><nav>Skip Nav</nav><article><h2>Heading One</h2><p>Hello <strong>World</strong></p><pre><code>const x = 1;</code></pre></article></body></html>`,
    "https://example.org/test-post"
  );
  assert.equal(extracted.title, "Test Post");
  assert.ok(extracted.bodyMarkdown.includes("## Heading One"));
  assert.ok(extracted.bodyMarkdown.includes("**World**"));
  assert.equal(extracted.bodyMarkdown.includes("Skip Nav"), false);
});

test("Personal Vault & Teacher KB: CLAUDE.md rules export, dynamic addition diff, and Tutor deep links", () => {
  const sampleItems: PersonalVaultItem[] = [
    {
      id: "vault-rule-1",
      title: "API 边界校验",
      entryKind: "mistake",
      moduleCode: "M4",
      tags: ["边界", "Zod"],
      wikilinks: [],
      personalNotes: "所有外部请求必须先过 Zod schema，禁止信任原始 req.body。",
      personalQuestions: "",
      sourceType: "teacher_kb",
      sourceId: "kb-add-42",
      sourceTitle: "Zod 校验规范",
      sourceUrl: "/app?view=knowledge&entry=kb-add-42",
      sourceVersion: "v1.0",
      sourceSnapshot: "v1.0 快照",
      archived: false,
      syncState: "synced",
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
    {
      id: "vault-archived-2",
      title: "已归档旧笔记",
      entryKind: "project_note",
      moduleCode: "M1",
      tags: [],
      wikilinks: [],
      personalNotes: "不应出现在规则导出中",
      personalQuestions: "",
      sourceType: "manual",
      sourceId: "",
      sourceTitle: "",
      sourceUrl: "",
      sourceVersion: "v1.0",
      sourceSnapshot: "",
      archived: true,
      syncState: "local_only",
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
  ];

  const rulesMd = buildVaultAgentRulesMarkdown(sampleItems);
  assert.ok(rulesMd.includes("## Guardrails & Pitfalls to Avoid"));
  assert.ok(rulesMd.includes("**[M4] API 边界校验**"));
  assert.ok(rulesMd.includes("## Module M4 Rules & Decisions"));
  assert.equal(rulesMd.includes("已归档旧笔记"), false);

  const dynamicDiff = annotateVaultItemWithDiff(sampleItems[0], [
    {
      id: 42,
      title: "Zod 校验规范 v2",
      extractedSummary: "补充文件上传 MIME 校验。",
      sourceUrl: "https://zod.dev",
      versionTag: "v2.0",
    },
  ]);
  assert.equal(dynamicDiff.hasSourceUpdate, true);
  assert.equal(dynamicDiff.latestSourceVersion, "v2.0");

  const tutorRes = retrieveUnlockedTutorCitations({
    question: "Zod 校验与边界规范",
    hasPaidAccess: true,
    personalVaultSnippets: [
      {
        id: "vault-rule-1",
        title: "API 边界校验",
        moduleCode: "M4",
        personalNotes: "必须先过 Zod schema",
        personalQuestions: "",
      },
    ],
    approvedKbAdditions: [
      {
        id: 42,
        title: "Zod 边界校验补充",
        extractedSummary: "所有 API 入口使用 Zod 校验。",
        targetTrack: "engineering",
        proposedModulesJson: ["M4"],
      },
    ],
  });
  const addCit = tutorRes.citations.find((c) => c.sourceId === "kb-add-42");
  const vaultCit = tutorRes.citations.find((c) => c.sourceId === "vault:vault-rule-1");
  assert.ok(addCit, "Tutor should include approved KB additions when unlocked");
  assert.equal(addCit?.sourceUrl, "/app?view=knowledge&entry=kb-add-42");
  assert.equal(vaultCit?.sourceUrl, "/app?view=vault&item=vault-rule-1");
});

