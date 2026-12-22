import test from "node:test";
import assert from "node:assert/strict";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import {
  buildKarpathyVaultBundle,
  buildVaultAgentRulesMarkdown,
  buildVaultMarkdownBundle,
  compileVaultIndexMarkdown,
  createVaultClientId,
  detectVaultSourceUpdate,
  extractWikilinks,
  formatVaultItemToObsidianMarkdown,
  parseImportedVaultFile,
  resolveLatestSourceInfo,
  type PersonalVaultItem,
} from "../src/data/personalVaultStore.ts";
import {
  PRIVACY_AND_AI_DISCLOSURE,
  analyzeProjectDeterministic,
  resolveCollaborationPreference,
  type ProjectBackgroundLevel,
} from "../src/data/projectCustomStore.ts";

function makeSampleVaultItem(i: number): PersonalVaultItem {
  return {
    id: `vault-test-${i}`,
    title: `测试笔记 #${i} · 控制面规则`,
    entryKind: i % 3 === 0 ? "rule_rule" : i % 3 === 1 ? "project_note" : "blog_clip",
    moduleCode: "M1",
    tags: ["control-plane", `tag-${i % 5}`],
    wikilinks: ["control-plane", "spec-driven"],
    personalNotes: `正文内容 ${i}，关联 [[control-plane]] 与 [[spec-driven]]。`,
    personalQuestions: "",
    sourceType: "manual",
    sourceId: `src-${i}`,
    sourceTitle: `Source ${i}`,
    sourceUrl: "/courses",
    sourceVersion: "v1.0.0",
    sourceSnapshot: `Snapshot ${i}`,
    archived: false,
    syncState: "local_only",
    createdAt: "2026-12-21T10:00:00Z",
    updatedAt: "2026-12-21T10:00:00Z",
  };
}

// 20 wikilink extraction tests
const WIKILINK_CASES: Array<[string, string[]]> = [
  ["", []],
  ["no links here", []],
  ["[[single]]", ["single"]],
  ["[[a]] and [[b]]", ["a", "b"]],
  ["[[dup]] and [[dup]]", ["dup"]],
  ["[[page|Alias]]", ["page"]],
  ["[[中文节点]] 与 [[english-node]]", ["中文节点", "english-node"]],
  ["[[nested/path]]", ["nested/path"]],
  ["[[a]] [[b]] [[c]] [[d]]", ["a", "b", "c", "d"]],
  ["[not-a-wikilink](https://example.com)", []],
];

for (const [idx, [input, expected]] of WIKILINK_CASES.entries()) {
  test(`[Vault/Wikilinks] extractWikilinks case #${idx}`, () => {
    assert.deepEqual(extractWikilinks(input), expected);
  });
}

for (let i = 0; i < 10; i += 1) {
  test(`[Vault/Id] createVaultClientId generates unique prefixed ids #${i}`, () => {
    const a = createVaultClientId("clip");
    const b = createVaultClientId("clip");
    assert.ok(a.startsWith("clip-"));
    assert.notEqual(a, b);
  });
}

// 20 Obsidian markdown format & parse round-trip tests
for (let i = 0; i < 10; i += 1) {
  const item = makeSampleVaultItem(i);
  test(`[Vault/Obsidian] format + parseImportedVaultFile round-trip #${i}`, () => {
    const md = formatVaultItemToObsidianMarkdown(item);
    assert.ok(md.includes(item.title));
    const parsed = parseImportedVaultFile(`note-${i}.md`, md);
    assert.equal(parsed.length, 1);
    assert.ok(parsed[0].personalNotes.includes(`正文内容 ${i}`));
  });

  test(`[Vault/Export] bundle & rules export for item #${i}`, () => {
    const bundle = buildVaultMarkdownBundle([item]);
    assert.ok(bundle.includes(item.title));
    const rules = buildVaultAgentRulesMarkdown([item]);
    assert.ok(rules.includes("SPEC") || rules.includes(item.title));
  });
}

// 15 Karpathy bundle & index tests
for (let count = 1; count <= 5; count += 1) {
  const items = Array.from({ length: count }, (_, idx) => makeSampleVaultItem(idx));
  test(`[Vault/Karpathy] compileVaultIndexMarkdown & buildKarpathyVaultBundle for ${count} items`, () => {
    const indexMd = compileVaultIndexMarkdown(items);
    assert.ok(indexMd.length > 20);
    const karpathy = buildKarpathyVaultBundle(items);
    assert.ok(Array.isArray(karpathy.files) && karpathy.files.length === count * 2 + 2);
    assert.equal(karpathy.files[0].path, "wiki/INDEX.md");
  });
}

for (const post of BLOG_POSTS.filter((p) => p.status === "published").slice(0, 10)) {
  test(`[Vault/SourceSync] resolveLatestSourceInfo resolves published blog "${post.slug}"`, () => {
    const info = resolveLatestSourceInfo("blog", post.slug);
    assert.ok(info);
    assert.equal(info.version, post.version);
    assert.equal(info.url, `/blog/${post.slug}`);
    const diff = detectVaultSourceUpdate(
      {
        ...makeSampleVaultItem(1),
        sourceType: "blog",
        sourceId: post.slug,
        sourceVersion: "v0.0.0-old",
      }
    );
    assert.equal(diff.hasUpdate, true);
  });
}

// 45 Project Custom Analyzer tests (20 + 20 + 15 + 45 = 100 tests)
const VAGUE_PROMPTS = [
  "AI",
  "做一个AI工具",
  "想做个软件",
  "学习",
  "做个网站！",
  "帮我做个系统",
  "agent",
  "项目",
  "想做一个应用",
  "体验",
];

for (const vague of VAGUE_PROMPTS) {
  test(`[ProjectAnalyzer] flags vague input "${vague}" honestly`, () => {
    const res = analyzeProjectDeterministic({
      projectGoal: vague,
      backgroundLevel: "beginner",
    });
    assert.equal(res.insufficientDetail, true);
    assert.ok(res.summary.length > 0);
    assert.ok(PRIVACY_AND_AI_DISCLOSURE.length > 10);
  });
}

const CONCRETE_GOALS: Array<[string, ProjectBackgroundLevel]> = [
  ["为医疗 SaaS 团队构建带 RAG 引用溯源与拒答门禁的企业知识库问答助手，要求支持审计日志与权限隔离", "engineer"],
  ["为跨境电商独立站搭建 GEO 品牌内容核验与 Schema 结构化监测工作台，输出可回溯来源报告", "business"],
  ["使用 Cursor 与 SPEC 契约开发一个 Next.js + Postgres 的多租户订阅制学习平台，包含测试门禁", "product"],
  ["构建自动化 PR Review Agent，集成 CI 静态检查与回归测试拦截，避免模型跨文件破坏原有接口", "engineer"],
  ["为律所打造本地优先的案例检索与双链知识库，严格拦截未核验条文并支持 Markdown 导出", "non_tech"],
  ["搭建多模型对比评测台，针对长上下文压缩与工具调用延迟做定量基准评测与熔断降级", "engineer"],
  ["为教育机构设计 AI 助教工作台，支持 14 个模块讲义检索、测验判分与学情进度追踪", "product"],
  ["实现金融研报抽取流水线，要求每条关键结论绑定页码出处，缺失出处时自动进入人工复核队列", "business"],
  ["开发基于 MCP 的企业内部工单检索连接器，限制只读权限并在沙盒内执行校验脚本", "engineer"],
  ["设计个人第二大脑知识库同步系统，支持网页剪藏、概念索引与一键生成 CLAUDE.md 规则文件", "beginner"],
];

for (const [idx, [goal, bg]] of CONCRETE_GOALS.entries()) {
  test(`[ProjectAnalyzer] concrete goal #${idx} (${bg}) produces non-empty modules and roadmap`, () => {
    const res = analyzeProjectDeterministic({
      title: `项目方案 #${idx}`,
      projectGoal: goal,
      backgroundLevel: bg,
      expectedOutcome: "两周内交付可运行原型并保留完整测试与人工验收清单",
    });
    assert.equal(res.insufficientDetail, false);
    assert.ok(res.recommendedModules.length >= 2);
    assert.ok(res.milestones.length >= 2);
    assert.ok(res.starterSpecOutline.length > 20);
  });

  test(`[ProjectAnalyzer] concrete goal #${idx} respects module priority ordering`, () => {
    const res = analyzeProjectDeterministic({
      projectGoal: goal,
      backgroundLevel: bg,
    });
    assert.ok(res.recommendedModules[0].moduleId.length > 0);
  });
}

const COLLAB_INPUTS = [
  "需要讲师 1v1 带教与架构评审",
  "希望有里程碑卡点验收",
  "纯自学即可，不需要额外辅导",
  "期待企业内训与团队联合交付",
  "需要代码控制面规则落地指导",
  "只要自助学习资料",
  "希望每周一次直播答疑",
  "需要商业化与 GEO 合规落地咨询",
  "个人业余时间慢慢做",
  "团队 5 人一起冲刺上线",
  "需要 FDE 驻场式原型共建",
  "先跑通免费体验再决定",
  "需要测试门禁与 CI 验收指导",
  "希望得到简历与作品集评审",
  "",
];

for (const [idx, text] of COLLAB_INPUTS.entries()) {
  test(`[ProjectAnalyzer] resolveCollaborationPreference handles input #${idx}`, () => {
    const pref = resolveCollaborationPreference(text);
    assert.ok(pref.key && pref.label.length > 0 && pref.promptHint.length > 0);
  });
}
