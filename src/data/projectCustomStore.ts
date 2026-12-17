import { COURSE_MODULES, COURSE_TRACKS, type CourseModule } from "./courseCurriculum.ts";

export type ProjectBackgroundLevel = "non_tech" | "beginner" | "engineer";

export type ProjectProposalStatus =
  | "ai_draft_ready"
  | "submitted_pending_review"
  | "needs_clarification"
  | "confirmed_pushed"
  | "in_progress"
  | "completed"
  | "withdrawn_or_closed";

export type ProposalAnalysisSource = "ai_model" | "rule_fallback" | "rule_preview";

export type PracticeGuidanceMode = "async_review" | "milestone_gate" | "live_1on1";

export type PracticeGuidanceStatus = "pending" | "in_review" | "completed" | "cancelled";

export type CollaborationPreferenceKey = "strict_debug" | "balanced" | "exploratory";

export interface ResolvedCollaborationPreference {
  key: CollaborationPreferenceKey;
  label: string;
  promptHint: string;
  ruleHintAppend?: string;
}

export function resolveCollaborationPreference(
  expectedOutcome?: string,
  explicit?: CollaborationPreferenceKey
): ResolvedCollaborationPreference {
  const raw = (expectedOutcome || "").toLowerCase();
  const key: CollaborationPreferenceKey = explicit
    ? explicit
    : raw.includes("r=0.85") || raw.includes("严谨排错") || raw.includes("步步严格防错")
    ? "strict_debug"
    : raw.includes("r=0.25") || raw.includes("启发探索") || raw.includes("拓宽方案思路")
    ? "exploratory"
    : "balanced";

  if (key === "strict_debug") {
    return {
      key,
      label: "步步严格防错（先写边界与测试）",
      promptHint:
        "学习协作偏好：步步严格防错（对应 E_u r=0.85）。请优先前置 Spec 边界、类型检查与自动化验证门禁。",
      ruleHintAppend: "4) 每次让 AI 修改后先补充边界校验与自动化测试，未通过检查前不叠加新功能。",
    };
  }
  if (key === "exploratory") {
    return {
      key,
      label: "先帮我拓宽方案思路（多方案对比）",
      promptHint:
        "学习协作偏好：拓宽方案思路与多方案对比（对应 E_u r=0.25）。请在推荐理由与 Spec 中指出常见反例与备选架构取舍。",
      ruleHintAppend: "4) 动手前先用最小原型对比两种技术方案的复杂度与可维护性，再选定主路线。",
    };
  }
  return {
    key: "balanced",
    label: "边做边学讲透原理（稳健推进）",
    promptHint:
      "学习协作偏好：边做边学讲透原理（对应 E_u r=0.55）。请在推进最小可用原型的同时交代核心设计原因。",
  };
}

export interface ProposalRecommendedModule {
  moduleId: string;
  moduleCode: string;
  title: string;
  priority: "core" | "recommended" | "optional";
  reason: string;
}

export interface ProjectKnowledgePackagePayload {
  summary: string;
  controlPlaneThesis: string;
  insufficientDetail: boolean;
  confidenceNotice: string;
  recommendedModules: ProposalRecommendedModule[];
  prerequisiteSkills: string[];
  starterSpecOutline: string;
  starterRulesHint: string;
  milestones: Array<{
    step: number;
    title: string;
    deliverable: string;
  }>;
  referenceNoteIds: string[];
}

export interface ProposalClarificationEntry {
  at: string;
  actor: "teacher" | "learner";
  authorName: string;
  note: string;
  amendedGoalSnapshot?: string;
}

export interface PendingProjectDraftPayload {
  title: string;
  projectGoal: string;
  backgroundLevel: ProjectBackgroundLevel;
  expectedOutcome: string;
  sourceArticleSlug?: string;
  previewPackage: ProjectKnowledgePackagePayload;
  createdAt: string;
}

export interface ProjectIntakePrefillPayload {
  projectGoal: string;
  expectedOutcome?: string;
  sourceArticleSlug?: string;
  sourceArticleTitle?: string;
  suggestedModuleIds?: string[];
}

export const PENDING_PROJECT_DRAFT_STORAGE_KEY = "aicoding_pending_project_draft_v1";
export const PROJECT_INTAKE_PREFILL_STORAGE_KEY = "aicoding_project_intake_prefill_v1";

export const PROJECT_BACKGROUND_LABELS: Record<ProjectBackgroundLevel, string> = {
  non_tech: "非技术 / 产品 / 业务背景（希望零代码或低门槛起步）",
  beginner: "能用 AI 写简单原型，但容易在 70% 后越改越乱",
  engineer: "有研发基础，需要系统化 Harness、Eval 与领域知识库架构",
};

export const PROPOSAL_STATUS_LABELS: Record<ProjectProposalStatus, string> = {
  ai_draft_ready: "AI 草案已生成（仅本人可见·待确认送审）",
  submitted_pending_review: "已提交·待老师审校确认",
  needs_clarification: "老师退回·请补充项目描述",
  confirmed_pushed: "老师已确认并推送到工作区",
  in_progress: "工作区实操推进中",
  completed: "项目阶段已完成",
  withdrawn_or_closed: "已撤回 / 关闭",
};

export const GUIDANCE_STATUS_LABELS: Record<PracticeGuidanceStatus, string> = {
  pending: "已提交·排队待老师查看",
  in_review: "老师审阅中",
  completed: "已完成批复（单轮结单）",
  cancelled: "已取消",
};

export const GUIDANCE_MODE_LABELS: Record<PracticeGuidanceMode, string> = {
  async_review: "异步文字点评",
  milestone_gate: "关键里程碑审校",
  live_1on1: "1 对 1 连线预约",
};

export const ANALYSIS_SOURCE_LABELS: Record<ProposalAnalysisSource, string> = {
  ai_model: "服务端 AI 结构化分析（草案）",
  rule_fallback: "确定性课程图谱匹配（AI 服务降级兜底）",
  rule_preview: "确定性课程图谱即时预览（本地草案）",
};

export const PRIVACY_AND_AI_DISCLOSURE =
  "隐私与 AI 使用说明：提交后内容可能发送至服务端模型生成课程路径建议（未登录仅在浏览器本地跑规则预览，不写入服务器库）；请勿填写任何 API 密钥、密码、未脱敏业务代码或客户隐私数据，提交后可随时撤回或删除。";

interface ModuleSignalRule {
  moduleId: string;
  keywords: RegExp;
  reasonTemplate: (matched: string) => string;
}

const MODULE_SIGNAL_RULES: ModuleSignalRule[] = [
  {
    moduleId: "m2",
    keywords: /(上下文|context|长文档|pdf|资料|提示词|token|切片)/i,
    reasonTemplate: (m) => `描述提及「${m}」，需通过 M2 上下文切片与降噪避免长对话失忆`,
  },
  {
    moduleId: "m3",
    keywords: /(全栈|网站|网页|小程序|mvp|表单|登录|用户|数据库|前后端)/i,
    reasonTemplate: (m) => `描述涉及「${m}」，需通过 M3 跑通安全前后端与持久化全栈原型`,
  },
  {
    moduleId: "m4",
    keywords: /(规则|rules|mcp|工具调用|规范|协同|cursorrules|agents\.md)/i,
    reasonTemplate: (m) => `描述提及「${m}」，建议用 M4 Rules 与 MCP 固化仓库控制面`,
  },
  {
    moduleId: "m5",
    keywords: /(测试|报错|bug|门禁|验收|质量|校验| sanity|清洗)/i,
    reasonTemplate: (m) => `描述涉及「${m}」，M5 的 DoD 完成定义与确定性自检能防止伪绿灯`,
  },
  {
    moduleId: "m6",
    keywords: /(ci|pr|github|代码审查|自动化|流水线|多人)/i,
    reasonTemplate: (m) => `描述提及「${m}」，需通过 M6 异步 PR 与静态评审建立工程防线`,
  },
  {
    moduleId: "m8",
    keywords: /(长程|多步|状态机|复杂|工作流|harness|轨迹|视频|追踪)/i,
    reasonTemplate: (m) => `描述涵盖「${m}」，适合 M8 长程 Harness 与跨步状态锁控制`,
  },
  {
    moduleId: "m9",
    keywords: /(架构|后端|鉴权|api|权限|隔离|安全|部署|vercel)/i,
    reasonTemplate: (m) => `描述关注「${m}」，需要 M9 三层系统边界与鉴权隔离护栏`,
  },
  {
    moduleId: "m10",
    keywords: /(界面|ui|前端|官网|博客|设计|美观|体验|交互)/i,
    reasonTemplate: (m) => `描述提及「${m}」，可结合 M10 建立工程审美与清晰信息层级`,
  },
  {
    moduleId: "m11",
    keywords: /(agent|智能体|工作流编排|prd|治理|审批|人工确认|hitl)/i,
    reasonTemplate: (m) => `描述聚焦「${m}」，建议用 M11 先定 Agent 蓝图与人工审批闸门`,
  },
  {
    moduleId: "m12",
    keywords: /(知识库|rag|检索|geo|问答|教练|垂直领域|论文|acl|向量|私有数据)/i,
    reasonTemplate: (m) => `描述涉及「${m}」，必须用 M12 的 ACL 预过滤与溯源知识库防幻觉`,
  },
];

const VAGUE_ONLY_REGEX =
  /^(我想|帮我|想做|做个|做一个|学习|体验)?\s*(ai|人工智能|工具|软件|应用|项目|网站|系统|agent)?\s*[。!！?？]*$/i;

export function analyzeProjectDeterministic(input: {
  title?: string;
  projectGoal: string;
  backgroundLevel: ProjectBackgroundLevel;
  expectedOutcome?: string;
  analysisSource?: ProposalAnalysisSource;
  fallbackReason?: string;
}): ProjectKnowledgePackagePayload {
  const goal = input.projectGoal.trim();
  const outcome = (input.expectedOutcome || "").trim();
  const combinedText = `${input.title || ""} ${goal} ${outcome}`.trim();
  const collabPref = resolveCollaborationPreference(outcome);

  const isTooShort = goal.length < 18 || VAGUE_ONLY_REGEX.test(goal);
  const moduleMap = new Map<string, CourseModule>(COURSE_MODULES.map((m) => [m.id, m]));

  const picks: Array<ProposalRecommendedModule & { score: number }> = [];
  const pushModule = (
    moduleId: string,
    priority: ProposalRecommendedModule["priority"],
    reason: string,
    score = 1
  ) => {
    if (picks.some((p) => p.moduleId === moduleId)) return;
    const mod = moduleMap.get(moduleId);
    if (!mod) return;
    picks.push({
      moduleId: mod.id,
      moduleCode: mod.code,
      title: mod.title.replace(/^Module\s+[\w-]+:\s*/i, ""),
      priority,
      reason,
      score,
    });
  };

  // M1 is always foundational for Coding Everything control plane
  pushModule(
    "m1",
    "core",
    "无论任何背景，M1 建立「Plan 边界 → Spec 规格 → 最小验证」是驾驭 AI 不失控的统一起点",
    1000
  );

  if (!isTooShort) {
    const scoredMatches: Array<{
      moduleId: string;
      hits: number;
      firstMatch: string;
      reasonTemplate: (matched: string) => string;
    }> = [];
    for (const rule of MODULE_SIGNAL_RULES) {
      const globalRe = new RegExp(rule.keywords.source, "gi");
      const matches = combinedText.match(globalRe);
      if (matches && matches.length > 0) {
        const uniqueHits = new Set(matches.map((m) => m.toLowerCase())).size;
        scoredMatches.push({
          moduleId: rule.moduleId,
          hits: uniqueHits,
          firstMatch: matches[0],
          reasonTemplate: rule.reasonTemplate,
        });
      }
    }
    scoredMatches.sort((a, b) => b.hits - a.hits);
    scoredMatches.forEach((item, idx) => {
      pushModule(
        item.moduleId,
        idx < 2 || item.hits >= 2 ? "core" : "recommended",
        item.reasonTemplate(item.firstMatch),
        item.hits * 10
      );
    });
  }

  // Capstone guidance based on learner background + single curriculum source
  if (input.backgroundLevel === "non_tech") {
    if (picks.length < 3) {
      pushModule("m9", "recommended", "帮助非技术背景看懂前后端、鉴权与数据边界，防止“全放前端”漏洞", 5);
      pushModule("m11", "recommended", "用双 PRD 与流程决策表把想法转化为可执行规格", 5);
    }
    pushModule(
      "m13-gov",
      "recommended",
      "面向非技术与产品向学习者的无代码产品治理 Capstone 终点，强调人工门禁与评测标准",
      500
    );
  } else if (input.backgroundLevel === "engineer") {
    if (picks.length < 3) {
      pushModule("m4", "core", "工程团队/开发者优先配置规则与 MCP 护栏，统一仓库红线", 5);
      pushModule("m5", "core", "绑定 tsc / 单元测试 / 静态检查作为 DoD 自动化门禁", 5);
    }
    pushModule(
      "m13-eng",
      "recommended",
      "面向工程实现者的生产级 Harness、ACL 运行时与 Dual Eval 完整交付",
      500
    );
  } else {
    if (picks.length < 3) {
      pushModule("m3", "core", "针对「70% 失控」难题，系统跑通一次带鉴权与持久化的全栈原型", 5);
      pushModule("m5", "recommended", "用确定性自检清单替代盲目反复贴报错日志", 5);
    }
    pushModule(
      picks.some((p) => p.moduleId === "m12" || p.moduleId === "m8") ? "m13-eng" : "m13-gov",
      "optional",
      "根据你最终是否亲手部署后端服务，在 M13-Gov 治理评审或 M13-Eng 工程交付间二选一验收",
      500
    );
  }

  // Collaboration preference tuning for deterministic baseline
  if (!isTooShort && collabPref.key === "strict_debug") {
    pushModule(
      "m5",
      "core",
      "按你选择的「步步严格防错」偏好，优先接入 M5 类型检查、单元测试与静态门禁",
      14
    );
  } else if (!isTooShort && collabPref.key === "exploratory") {
    pushModule(
      "m11",
      "recommended",
      "按你选择的「拓宽方案思路」偏好，先用 M11 双 PRD 与决策表对比不同实现方案",
      12
    );
  }

  // Select highest-relevance picks first (retaining M1 + Capstone + highest-hit domain modules),
  // then sort the final selection in curriculum topological order.
  const orderMap = new Map(COURSE_MODULES.map((m, idx) => [m.id, idx]));
  const selected = picks.toSorted((a, b) => b.score - a.score).slice(0, 6);
  selected.sort((a, b) => (orderMap.get(a.moduleId) ?? 99) - (orderMap.get(b.moduleId) ?? 99));
  const topPicks: ProposalRecommendedModule[] = selected.map(
    ({ moduleId, moduleCode, title, priority, reason }) => ({
      moduleId,
      moduleCode,
      title,
      priority,
      reason,
    })
  );

  const trackHint =
    topPicks.some((p) => p.moduleId === "m12" || p.moduleId === "m11")
      ? COURSE_TRACKS[2]?.title
      : topPicks.some((p) => p.moduleId === "m5" || p.moduleId === "m8")
      ? COURSE_TRACKS[1]?.title
      : COURSE_TRACKS[0]?.title;

  const titleLabel = (input.title || goal.slice(0, 28) || "你的定制项目").trim();

  const confidenceNotice = isTooShort
    ? "当前描述信息较少（不足以精准区分业务边界、数据敏感度与运行方式），系统仅诚实推荐通用的 M1 起步路径；建议补充「目标用户」「核心输入输出」与「是否涉及私有数据/收费权限」后再确认提交给老师。"
    : input.fallbackReason
    ? `本次草案由确定性课程图谱匹配生成（${input.fallbackReason}），推荐理由均来自你填写的关键词与课程 DAG 先修规则，最终学习路线需经主讲人确认。`
    : "本次预览基于课程 14 模块与先修 DAG 规则自动匹配得出，仅作为初步建议草案，不代表最终定稿，也不会提前解锁付费模块。";

  const starterSpecOutline = [
    `# SPEC 草案 · ${titleLabel}`,
    ``,
    `- 目标场景：${goal || "待补充具体业务场景与触发流程"}`,
    `- 期望产出：${outcome || "可验证的最小可用原型（MVP）"}`,
    `- 建议主航道：${trackHint || "Track 1 · 基础入门与全栈心智模型"}`,
    `- 最小红线约束：禁止把密钥写进前端或仓库；所有跨用户操作须经过服务端身份与权限检查。`,
  ].join("\n");

  const baseRulesHint =
    "1) 每次让 AI 改代码前先写 5 行 In Scope / Out of Scope 边界；2) 涉及权限与数据库查询必须走服务端参数化接口；3) 改动后先跑类型检查与单测再做下一轮对话。";
  const starterRulesHint = collabPref.ruleHintAppend
    ? `${baseRulesHint}\n${collabPref.ruleHintAppend}`
    : baseRulesHint;

  return {
    summary: isTooShort
      ? "项目描述尚偏宽泛：建议先从 M1 规格蓝图起步，补充具体使用场景、输入来源和期望交付形式，以便老师给出更切合的方案。"
      : `围绕「${titleLabel}」，核心难点在于把目标写成受边界约束的 Spec、隔离敏感数据访问，并用确定性校验取代靠感觉验收。建议优先沿着 ${topPicks
          .slice(0, 3)
          .map((p) => p.moduleCode)
          .join(" → ")} 推进。`,
    controlPlaneThesis:
      "用 Coding 控制 AI：先把业务规则写进 Spec 与数据边界，让 AI 在白名单与门禁内协作实现，而不是在聊天框里无边界试错。",
    insufficientDetail: isTooShort,
    confidenceNotice,
    recommendedModules: topPicks,
    prerequisiteSkills:
      input.backgroundLevel === "non_tech"
        ? ["先写清问题边界再让 AI 生成代码", "区分前端展示与服务端权限校验"]
        : ["Git 分支与最小局部 Diff 习惯", "DoD 类型/单测/静态审计自检"],
    starterSpecOutline,
    starterRulesHint,
    milestones: [
      {
        step: 1,
        title: "01 · 写出受约束的项目 Spec 与红线清单",
        deliverable: "完成目标范围、禁止修改项与最小数据模型草案（对应 M1 练习）",
      },
      {
        step: 2,
        title: "02 · 跑通最小可控原型与输入校验",
        deliverable: "在工作区完成首个端到端流程并通过静态规则门禁检查",
      },
      {
        step: 3,
        title: "03 · 验证异常边界与人工复盘归档",
        deliverable: "补齐越权/空输入边界测试，将经验记入个人知识库",
      },
    ],
    referenceNoteIds: [],
  };
}

export function savePendingProjectDraft(payload: PendingProjectDraftPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_PROJECT_DRAFT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

export function loadPendingProjectDraft(): PendingProjectDraftPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_PROJECT_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingProjectDraftPayload;
    if (!parsed || typeof parsed.projectGoal !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingProjectDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_PROJECT_DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** @deprecated Prefer loadPendingProjectDraft + clearPendingProjectDraft after write success. */
export function consumePendingProjectDraft(): PendingProjectDraftPayload | null {
  const existing = loadPendingProjectDraft();
  clearPendingProjectDraft();
  return existing;
}

export function saveProjectIntakePrefill(payload: ProjectIntakePrefillPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROJECT_INTAKE_PREFILL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function consumeProjectIntakePrefill(): ProjectIntakePrefillPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROJECT_INTAKE_PREFILL_STORAGE_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(PROJECT_INTAKE_PREFILL_STORAGE_KEY);
    return JSON.parse(raw) as ProjectIntakePrefillPayload;
  } catch {
    return null;
  }
}
