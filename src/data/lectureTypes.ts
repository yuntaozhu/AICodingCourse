export type LectureDirectiveKind =
  | "hook"
  | "answer"
  | "concept"
  | "scrollycode"
  | "sandbox"
  | "misconception"
  | "parsons"
  | "reverse-teach"
  | "teacher";

export type ConceptSlotKind = "narrative" | "fact" | "primer" | "extension";

export type SandboxEngineKind =
  | "deterministic"
  | "sandpack"
  | "pglite"
  | "local-ide";

export type GlassBoxWidgetId =
  | "bpe-attention-budget"
  | "kv-routing-economics"
  | "vector-dot-product";

export interface StudentParsonsItem {
  id: string;
  text: string;
}

export interface ParsonsAnswerTopology {
  blockId: string;
  causalChains: string[][];
  expectedIndents: Record<string, number>;
  distractorReasons: Record<string, string>;
  lineFailureHints: Record<string, string>;
}

export interface TwoslashDiagnosticSummary {
  line: number;
  message: string;
  code: number;
  hoverTokens?: Array<{ text: string; typeDisplay: string; line: number }>;
}

export interface ScrollyVirtualFile {
  filename: string;
  language: "ts" | "tsx" | "sql" | "yaml" | "gitignore" | "json";
  code: string;
  diagnostics: TwoslashDiagnosticSummary[];
}

export interface ConceptSlotBlock {
  type: ConceptSlotKind;
  ttlDays?: number;
  bookIds?: string[];
  audience?: "all" | "eng" | "pm" | "teens" | "ai-coach";
  bodyMarkdown: string;
}

export interface LectureAnchorMeta {
  sectionId: string;
  slideId: string;
  slideLabel: string;
  resolvedSlideIndex?: number;
}

export interface LectureBookRef {
  bookId: string;
  pages: number[];
}

export interface LectureFrontmatter {
  moduleId: string;
  moduleCode: string;
  trackId?: string;
  displayCode?: string;
  internalUnit?: string;
  version: string;
  ttlDays: number;
  spineRepo: string;
  title: string;
  estimatedReadingMinutes: number;
  estimatedTeachingMinutes: number;
  antiFittingDimensions: string[];
  sandboxIds: string[];
  slideDeckRef: string;
  bookRefs: LectureBookRef[];
  anchors: LectureAnchorMeta[];
}

export interface CompiledLectureBlock {
  blockId: string;
  kind: Exclude<LectureDirectiveKind, "teacher" | "answer">;
  contentHash: string;
  title: string;
  bodyMarkdown?: string;
  slots?: ConceptSlotBlock[];
  slideId?: string;
  resolvedSlideIndex?: number;
  sandboxId?: string;
  engine?: SandboxEngineKind;
  widgetId?: GlassBoxWidgetId;
  pgliteConfig?: {
    extensions: Array<"vector" | "pg_trgm">;
    vectorDimensions?: 4 | 6 | 8;
    seedSql: string;
    verificationSql: string;
  };
  scrollyFiles?: ScrollyVirtualFile[];
  scrollySteps?: Array<{
    stepId: string;
    file: string;
    narrativeMarkdown: string;
    focusLines: string;
  }>;
  requiresPriorHookId?: string;
  hookOptions?: Array<{ id: string; label: string }>;
  exportableRuleSlug?: string;
  reverseTeachMode?: "trace-autopsy" | "spec-fix";
  mcpSanitizedGuardrail?: {
    constraint: string;
    antiPatternPattern: string;
  };
  bookCitations?: LectureBookRef[];
  parsonsPromptItems?: StudentParsonsItem[];
  audience?: "all" | "eng" | "pm" | "teens" | "ai-coach";
  chapterFile?: string;
  chapterTitle?: string;
}

export interface CompiledInstructorSnapshot {
  teacherBlocks: Array<{
    blockId: string;
    afterBlockId?: string;
    bodyMarkdown: string;
    durationMinutes?: number;
    scriptType?: string;
  }>;
  hookAnswerKeys: Record<
    string,
    {
      correctOption: string;
      explanationMarkdown: string;
    }
  >;
  instructorBookEvidenceRefs: Array<{
    blockId: string;
    bookId: string;
    pages: number[];
    bboxCropId: string;
  }>;
}

export interface LectureSourceFileMeta {
  filename: string;
  title: string;
  blockCount: number;
}

export interface CompiledLectureStudentAst {
  moduleId: string;
  moduleCode: string;
  version: string;
  bundleHash: string;
  lockedSlotIds: string[];
  frontmatter: LectureFrontmatter;
  sourceFiles?: LectureSourceFileMeta[];
  blocks: CompiledLectureBlock[];
  previewOnly?: boolean;
}

export interface EvidencePatchCardPayload {
  id: string;
  moduleId: string;
  slotBlockId: string;
  bookId: string;
  pageNumbers: number[];
  bboxCropId: string;
  currentFactAssertion: string;
  bookExcerpt: string;
  suggestedPatchDiff: string;
  status: "pending" | "approved" | "rejected";
}

export interface AgentAuditChainRecord {
  recordId: string;
  moduleId: "M8" | "M13-Eng";
  bundleHash: string;
  worktreeBranch?: string;
  commandDigestSha256: string;
  exitCode: number;
  prevRecordHash: string | null;
  canonicalPayloadJson: string;
  ed25519Signature: string;
  issuedAtIso: string;
}

export interface SlideIdRegistryEntry {
  slideId: string;
  moduleId: string;
  slideOffset: number;
  label: string;
}

export const SLIDE_ID_REGISTRY: Record<string, SlideIdRegistryEntry> = {
  "m1-why-one-shot-fails": { slideId: "m1-why-one-shot-fails", moduleId: "m1", slideOffset: 0, label: "为什么一句话盲写必然返工" },
  "m1-bottleneck-shift": { slideId: "m1-bottleneck-shift", moduleId: "m1", slideOffset: 2, label: "瓶颈转移与 70% 困境" },
  "m1-four-part-contract": { slideId: "m1-four-part-contract", moduleId: "m1", slideOffset: 4, label: "四段式执行契约对比" },
  "m1-plan-lab-practice": { slideId: "m1-plan-lab-practice", moduleId: "m1", slideOffset: 7, label: "蓝图沙盘与反例剖析" },
  "m1-reverse-teach-demo": { slideId: "m1-reverse-teach-demo", moduleId: "m1", slideOffset: 10, label: "JSONL 故障尸检与课堂验真" },

  "m2-context-rot-hook": { slideId: "m2-context-rot-hook", moduleId: "m2", slideOffset: 0, label: "上下文塞满导致的注意力稀释" },
  "m2-attention-dilution": { slideId: "m2-attention-dilution", moduleId: "m2", slideOffset: 3, label: "O(n^2) 衰减、Scratchpad 与 index.md" },
  "m2-ignore-and-slice": { slideId: "m2-ignore-and-slice", moduleId: "m2", slideOffset: 6, label: ".cursorignore 与三文件切片" },
  "m2-context-slice-lab": { slideId: "m2-context-slice-lab", moduleId: "m2", slideOffset: 9, label: "Token 预算与上下文切片沙盘" },
  "m2-handoff-reset": { slideId: "m2-handoff-reset", moduleId: "m2", slideOffset: 12, label: "零丢失交接摘要重启" },

  "m3-70-percent-cliff": { slideId: "m3-70-percent-cliff", moduleId: "m3", slideOffset: 0, label: "Webhook 伪造与并发重试漏洞" },
  "m3-vertical-slice": { slideId: "m3-vertical-slice", moduleId: "m3", slideOffset: 3, label: "Bootstrapper vs Iterator 与垂直切片" },
  "m3-webhook-auth-diff": { slideId: "m3-webhook-auth-diff", moduleId: "m3", slideOffset: 6, label: "rawBody + timingSafeEqual + 23505" },
  "m3-mvp-sandpack-pglite": { slideId: "m3-mvp-sandpack-pglite", moduleId: "m3", slideOffset: 9, label: "鉴权修补与 PGlite 唯一锁验证" },
  "m3-handoff-deliverable": { slideId: "m3-handoff-deliverable", moduleId: "m3", slideOffset: 12, label: "上线前六项自查与 Handoff" },

  "m4-always-apply-clash": { slideId: "m4-always-apply-clash", moduleId: "m4", slideOffset: 0, label: "18 条 alwaysApply 冲突与投毒事故" },
  "m4-globs-and-mcp-arch": { slideId: "m4-globs-and-mcp-arch", moduleId: "m4", slideOffset: 3, label: "AGENTS.md、.mdc 与 MCP/A2A 分层" },
  "m4-rules-mcp-diff": { slideId: "m4-rules-mcp-diff", moduleId: "m4", slideOffset: 7, label: "精确 globs、环境变量与审批门" },
  "m4-four-sandbox-chain": { slideId: "m4-four-sandbox-chain", moduleId: "m4", slideOffset: 10, label: "Rules 与 MCP 供应链审计沙盘" },
  "m4-export-to-ide": { slideId: "m4-export-to-ide", moduleId: "m4", slideOffset: 13, label: "防注入包装与 Socratic Pack 导出" },

  "m5-reward-hacking-hook": { slideId: "m5-reward-hacking-hook", moduleId: "m5", slideOffset: 0, label: "AI 改断言凑 exit code 0 作弊" },
  "m5-sonar-iasalut-dod": { slideId: "m5-sonar-iasalut-dod", moduleId: "m5", slideOffset: 4, label: "Sonar 七习惯、LSP 与测试冻结" },
  "m5-test-cheat-diff": { slideId: "m5-test-cheat-diff", moduleId: "m5", slideOffset: 8, label: "识别与修复作弊测试 Diff" },
  "m5-sandpack-and-local-ide": { slideId: "m5-sandpack-and-local-ide", moduleId: "m5", slideOffset: 12, label: "同台对抗：冻结测试 vs 自由自愈" },
  "m5-sanity-check-coach": { slideId: "m5-sanity-check-coach", moduleId: "m5", slideOffset: 16, label: "Data Sanity Check 与 2 次熔断法则" },

  "m6-3000-loc-pr-hook": { slideId: "m6-3000-loc-pr-hook", moduleId: "m6", slideOffset: 0, label: "夜间挂机 3200 行 PR 与 Log Injection" },
  "m6-self-bias-and-sleeper": { slideId: "m6-self-bias-and-sleeper", moduleId: "m6", slideOffset: 5, label: "DORA 返工率与独立 Code-Reviewer" },
  "m6-issue-to-pr-diff": { slideId: "m6-issue-to-pr-diff", moduleId: "m6", slideOffset: 10, label: "单 Issue 小粒度 PR 与密钥三道防线" },
  "m6-bugbot-health-labs": { slideId: "m6-bugbot-health-labs", moduleId: "m6", slideOffset: 14, label: "Bugbot 误报甄别与代码健康演进" },
  "m6-pr-triage-reverse": { slideId: "m6-pr-triage-reverse", moduleId: "m6", slideOffset: 18, label: "PR 审查分诊与退回重做实战" },

  "m7-loc-vanity-hook": { slideId: "m7-loc-vanity-hook", moduleId: "m7", slideOffset: 0, label: "按代码行数发奖金的返工灾难" },
  "m7-true-metrics-adr": { slideId: "m7-true-metrics-adr", moduleId: "m7", slideOffset: 4, label: "METR 幻觉差、DORA J 曲线与推理经济学" },
  "m7-decouple-adr-diff": { slideId: "m7-decouple-adr-diff", moduleId: "m7", slideOffset: 8, label: "Strategy 解耦、大小模型路由与 ADR" },
  "m7-heatmap-and-flow": { slideId: "m7-heatmap-and-flow", moduleId: "m7", slideOffset: 11, label: "KV Routing 经济学与耦合度热图" },
  "m7-roi-audit-reverse": { slideId: "m7-roi-audit-reverse", moduleId: "m7", slideOffset: 14, label: "14 天架构治债与 ROI 处方" },

  "m8-round15-amnesia-hook": { slideId: "m8-round15-amnesia-hook", moduleId: "m8", slideOffset: 0, label: "第 15 轮失忆并删除 Markdown 待办" },
  "m8-five-harness-pillars": { slideId: "m8-five-harness-pillars", moduleId: "m8", slideOffset: 1, label: "Harness 五机制与 Headless 循环" },
  "m8-harness-artifacts-diff": { slideId: "m8-harness-artifacts-diff", moduleId: "m8", slideOffset: 2, label: "init.sh、feature_list.json 与隔离 loop" },
  "m8-xyflow-and-local-worktree": { slideId: "m8-xyflow-and-local-worktree", moduleId: "m8", slideOffset: 3, label: "Harness 状态机与 git worktree" },
  "m8-handoff-card-reverse": { slideId: "m8-handoff-card-reverse", moduleId: "m8", slideOffset: 3, label: "跨会话 Handoff 与审计哈希链" },

  "m9-vanishing-state-hook": { slideId: "m9-vanishing-state-hook", moduleId: "m9", slideOffset: 0, label: "刷新丢数据与 CORS 401 事故" },
  "m9-three-tier-boundary": { slideId: "m9-three-tier-boundary", moduleId: "m9", slideOffset: 2, label: "UI / API / DB 三层边界与 Veracode 警报" },
  "m9-either-or-adr": { slideId: "m9-either-or-adr", moduleId: "m9", slideOffset: 4, label: "SET LOCAL 事务与五步报错解码" },
  "m9-pglite-tx-lab": { slideId: "m9-pglite-tx-lab", moduleId: "m9", slideOffset: 6, label: "PGlite 事务 COMMIT vs ROLLBACK" },
  "m9-whitebox-audit": { slideId: "m9-whitebox-audit", moduleId: "m9", slideOffset: 8, label: "反绕过 CORS 与环境预检自查" },

  "m10-ai-slop-hook": { slideId: "m10-ai-slop-hook", moduleId: "m10", slideOffset: 0, label: "紫蓝 Bento 渐变与低对比度灰字" },
  "m10-signal-to-noise": { slideId: "m10-signal-to-noise", moduleId: "m10", slideOffset: 2, label: "高信噪比布局与 WCAG 2.2 AA 阈值" },
  "m10-visual-spec-diff": { slideId: "m10-visual-spec-diff", moduleId: "m10", slideOffset: 4, label: "清透科研白卡与三态对比 Diff" },
  "m10-sandpack-refactor": { slideId: "m10-sandpack-refactor", moduleId: "m10", slideOffset: 6, label: "无障碍改写与对比度校验" },
  "m10-mcp-style-export": { slideId: "m10-mcp-style-export", moduleId: "m10", slideOffset: 7, label: "反 AI Slop .mdc 约束规则导出" },

  "m11-over-agentic-hook": { slideId: "m11-over-agentic-hook", moduleId: "m11", slideOffset: 0, label: "3 步路由硬上多轮 ReAct 惨案" },
  "m11-workflow-vs-agent": { slideId: "m11-workflow-vs-agent", moduleId: "m11", slideOffset: 1, label: "Anthropic 五模式与选型阶梯" },
  "m11-dual-prd-diff": { slideId: "m11-dual-prd-diff", moduleId: "m11", slideOffset: 2, label: "Data PRD + Prompt PRD 与 A2A 边界" },
  "m11-pilot-and-parsons": { slideId: "m11-pilot-and-parsons", moduleId: "m11", slideOffset: 3, label: "HITL 人工审批表与决策树" },
  "m11-pm-review-reverse": { slideId: "m11-pm-review-reverse", moduleId: "m11", slideOffset: 3, label: "EU AI Act Art.14 蓝图签收" },

  "m12-post-filter-leak": { slideId: "m12-post-filter-leak", moduleId: "m12", slideOffset: 0, label: "先召回后过滤的跨租户泄露" },
  "m12-acl-prefilter-rls": { slideId: "m12-acl-prefilter-rls", moduleId: "m12", slideOffset: 1, label: "LLM Wiki vs RLS 混合 RAG 铁律" },
  "m12-rag-sql-loop-diff": { slideId: "m12-rag-sql-loop-diff", moduleId: "m12", slideOffset: 2, label: "set_config + RESTRICTIVE RLS 契约" },
  "m12-pglite-rls-lab": { slideId: "m12-pglite-rls-lab", moduleId: "m12", slideOffset: 3, label: "同台对抗：PGlite 6 维向量 vs Wiki" },
  "m12-citation-reverse": { slideId: "m12-citation-reverse", moduleId: "m12", slideOffset: 3, label: "Citation Grounding 与 Wiki Lint 审计" },

  "m13-gov-green-demo-trap": { slideId: "m13-gov-green-demo-trap", moduleId: "m13-gov", slideOffset: 0, label: "3 条正向 Demo 100 分上线翻车" },
  "m13-gov-dual-eval-policy": { slideId: "m13-gov-dual-eval-policy", moduleId: "m13-gov", slideOffset: 1, label: "双层 Eval、EU AI Act 与签名边界" },
  "m13-gov-promptfoo-yaml": { slideId: "m13-gov-promptfoo-yaml", moduleId: "m13-gov", slideOffset: 1, label: "Promptfoo 声明式红队用例集" },
  "m13-gov-eval-lab": { slideId: "m13-gov-eval-lab", moduleId: "m13-gov", slideOffset: 2, label: "预制轨迹审查与 Policy 导出" },
  "m13-gov-signoff-reverse": { slideId: "m13-gov-signoff-reverse", moduleId: "m13-gov", slideOffset: 2, label: "No-Go 驳回与模拟评审边界声明" },

  "m13-eng-prod-avalanche": { slideId: "m13-eng-prod-avalanche", moduleId: "m13-eng", slideOffset: 0, label: "实验 Demo 切生产瞬间雪崩" },
  "m13-eng-e2e-architecture": { slideId: "m13-eng-e2e-architecture", moduleId: "m13-eng", slideOffset: 1, label: "M1–M13 端到端生产架构" },
  "m13-eng-eval-and-otel": { slideId: "m13-eng-eval-and-otel", moduleId: "m13-eng", slideOffset: 1, label: "双层 Eval、Replay 与 Ed25519 链" },
  "m13-eng-local-ide-promptfoo": { slideId: "m13-eng-local-ide-promptfoo", moduleId: "m13-eng", slideOffset: 2, label: "Actions OIDC 背书与 5 类混沌降级" },
  "m13-eng-typst-handoff": { slideId: "m13-eng-typst-handoff", moduleId: "m13-eng", slideOffset: 2, label: "Failure-to-Replay 与 Typst 结业手册" },
};

export interface CompiledLectureLookupResult {
  studentAst: CompiledLectureStudentAst;
  instructorSnapshot?: CompiledInstructorSnapshot;
  parsonsTopologies: Record<string, ParsonsAnswerTopology>;
  priorCommitments?: Record<string, { choiceOrHypothesis: string; confidenceScore: number; committedAt: string }>;
}

