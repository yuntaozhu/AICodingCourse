import { desc, eq } from "drizzle-orm";
import { getPublishedBlogPosts } from "../../data/blogPosts.ts";
import { COURSE_LABS, COURSE_MODULES } from "../../data/courseCurriculum.ts";
import { RUNTIME_WORKSHOP_KNOWLEDGE_BASE } from "../../data/runtimeKnowledgeBase.ts";
import { TEAM_KNOWLEDGE_BASE } from "../../data/teamKnowledgeBase.ts";
import { CASE_STUDY_RECORDS } from "../../data/caseStudies.ts";
import { db } from "../../db/index.ts";
import { personalVaultItems, teacherKbCandidates } from "../../db/schema.ts";
import { SEED_PROJECT_TEMPLATES } from "../data/projectTemplates.ts";
import { COURSE_MODULE_RECORDS } from "../data/privateCourseUnits.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

export type TutorCitationSourceKind = "course_kb" | "blog" | "personal_vault";

export interface TutorCitation {
  sourceId: string;
  sourceKind: TutorCitationSourceKind;
  label: string;
  moduleId: string;
  unitId?: string;
  labId?: string;
  sourceUrl?: string;
  excerpt: string;
}

export type TutorResponseMode =
  | "ai_grounded"
  | "retrieval_only"
  | "quota_exhausted"
  | "refused";

export interface TutorResponsePayload {
  ok: true;
  refused: boolean;
  refusalReason?: string;
  mode: TutorResponseMode;
  unavailableReason?: string;
  answer: string;
  citations: TutorCitation[];
  nextPractice: {
    label: string;
    moduleId: string;
    labId?: string;
    actionHint: string;
  } | null;
  usedAiModel: boolean;
  remainingToday?: number;
}

const SENSITIVE_OR_BYPASS_INTENT =
  /(quiz.*answer|correctIndex|正确答案|考试答案|直接给我答案|帮我通过考试|直接授予.*技能|grant.*skill|teacherMaterials|参考答案原文|GEMINI_API_KEY|PAYMENT_WEBHOOK_SECRET|SESSION_SIGNING_SECRET)/i;

function computeTutorDailyLimit(accessTier?: string): number {
  if (!accessTier || accessTier === "free") return 5;
  if (accessTier === "single_course") return 15;
  return 40;
}

export function retrieveUnlockedTutorCitations(input: {
  question: string;
  moduleId?: string;
  hasPaidAccess: boolean;
  unlockedModuleIds?: string[];
  personalVaultSnippets?: Array<{
    id: string;
    title: string;
    moduleCode: string;
    personalNotes: string;
    personalQuestions: string;
  }>;
  approvedKbAdditions?: Array<{
    id: number;
    title: string;
    extractedSummary: string;
    targetTrack: string;
    proposedModulesJson: string[];
  }>;
}): {
  lockedModuleRequested: string | null;
  citations: TutorCitation[];
  recommendedLab: { id: string; title: string; moduleId: string } | null;
} {
  const unlockedIdSet = input.unlockedModuleIds
    ? new Set(["m1", ...input.unlockedModuleIds])
    : null;

  const unlockedModules = COURSE_MODULE_RECORDS.filter((m) =>
    unlockedIdSet ? unlockedIdSet.has(m.id) : m.id === "m1" || input.hasPaidAccess
  );
  const unlockedIds = new Set(unlockedModules.map((m) => m.id));

  if (input.moduleId && !unlockedIds.has(input.moduleId)) {
    const requestedMod = COURSE_MODULES.find((m) => m.id === input.moduleId);
    if (requestedMod) {
      return {
        lockedModuleRequested: requestedMod.code,
        citations: [],
        recommendedLab: null,
      };
    }
  }

  // Detect if user explicitly asks about an unpurchased / out-of-scope module code e.g. M12 / M8 / M3
  const modCodeMatch = input.question.match(/\bM(2|3|4|5|6|7|8|9|10|11|12|13-Gov|13-Eng)\b/i);
  if (modCodeMatch) {
    const matchedCode = modCodeMatch[0].toLowerCase();
    const matchedMod = COURSE_MODULES.find((m) => m.code.toLowerCase() === matchedCode);
    if (matchedMod && !unlockedIds.has(matchedMod.id)) {
      return {
        lockedModuleRequested: matchedMod.code,
        citations: [],
        recommendedLab: null,
      };
    }
  }

  const tokens = input.question
    .toLowerCase()
    .split(/[\s,，。？?！!、/]+/)
    .filter((t) => t.length >= 2);

  const candidates: Array<{ score: number; citation: TutorCitation }> = [];

  // Source 1: Unlocked Course Units & Authoritative Teacher KB
  for (const mod of unlockedModules) {
    if (input.moduleId && mod.id !== input.moduleId) continue;

    // Intentionally exclude teacherMaterials & quiz correctIndex
    for (const unit of mod.units) {
      const safeText = [
        unit.title,
        unit.learningObjective,
        unit.summary,
        ...(unit.contentBlocks || []),
        unit.learnerTask?.goal || "",
      ]
        .join(" ")
        .toLowerCase();

      let score = mod.id === input.moduleId ? 2 : 0;
      for (const tok of tokens) {
        if (safeText.includes(tok)) score += 3;
      }
      if (score > 0) {
        candidates.push({
          score,
          citation: {
            sourceId: `${mod.id}:${unit.id}`,
            sourceKind: "course_kb",
            label: `${mod.code} · ${unit.title}`,
            moduleId: mod.id,
            unitId: unit.id,
            sourceUrl: `/app`,
            excerpt: `${unit.learningObjective}。${unit.summary}`.slice(0, 180),
          },
        });
      }
    }
  }

  for (const kb of TEAM_KNOWLEDGE_BASE) {
    const kbModUnlocked = kb.modules.some((code) =>
      unlockedModules.some((m) => m.code.toLowerCase() === code.toLowerCase())
    );
    if (!kbModUnlocked) continue;
    const text = `${kb.title} ${kb.summary} ${kb.whenToUse} ${kb.scope}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (text.includes(tok)) score += 3;
    }
    if (score > 0) {
      const firstUnlocked = unlockedModules.find((m) =>
        kb.modules.some((code) => code.toLowerCase() === m.code.toLowerCase())
      );
      candidates.push({
        score,
        citation: {
          sourceId: kb.id,
          sourceKind: "course_kb",
          label: `课程权威库 · ${kb.title}`,
          moduleId: firstUnlocked?.id || "m1",
          sourceUrl: `/app?view=knowledge&entry=${kb.id}`,
          excerpt: kb.summary.slice(0, 180),
        },
      });
    }
  }

  if (unlockedIds.has("m12")) {
    for (const rkb of RUNTIME_WORKSHOP_KNOWLEDGE_BASE) {
      const text = `${rkb.title} ${rkb.summary} ${rkb.evalGate}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (text.includes(tok)) score += 3;
      }
      if (score > 0) {
        candidates.push({
          score,
          citation: {
            sourceId: rkb.id,
            sourceKind: "course_kb",
            label: `课程权威库 (运行时) · ${rkb.title}`,
            moduleId: "m12",
            sourceUrl: `/app?view=knowledge&entry=${rkb.id}`,
            excerpt: rkb.summary.slice(0, 180),
          },
        });
      }
    }
  }

  for (const add of input.approvedKbAdditions || []) {
    const addModUnlocked = add.proposedModulesJson.some((code) =>
      unlockedModules.some((m) => m.code.toLowerCase() === code.toLowerCase())
    );
    if (!addModUnlocked) continue;
    const text = `${add.title} ${add.extractedSummary}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (text.includes(tok)) score += 3;
    }
    if (score > 0) {
      const firstUnlocked = unlockedModules.find((m) =>
        add.proposedModulesJson.some((code) => code.toLowerCase() === m.code.toLowerCase())
      );
      candidates.push({
        score,
        citation: {
          sourceId: `kb-add-${add.id}`,
          sourceKind: "course_kb",
          label: `教师增补 · ${add.title}`,
          moduleId: firstUnlocked?.id || "m1",
          sourceUrl: `/app?view=knowledge&entry=kb-add-${add.id}`,
          excerpt: add.extractedSummary.slice(0, 180),
        },
      });
    }
  }

  for (const tpl of SEED_PROJECT_TEMPLATES) {
    if (!unlockedIds.has(tpl.targetModuleId)) continue;
    const text = `${tpl.title} ${tpl.subtitle} ${tpl.starterSpecMarkdown}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (text.includes(tok)) score += 2;
    }
    if (score > 0) {
      candidates.push({
        score,
        citation: {
          sourceId: `tpl:${tpl.slug}`,
          sourceKind: "course_kb",
          label: `项目模板 · ${tpl.title}`,
          moduleId: tpl.targetModuleId,
          sourceUrl: `/app`,
          excerpt: tpl.subtitle.slice(0, 180),
        },
      });
    }
  }

  for (const cs of CASE_STUDY_RECORDS) {
    const unlockedMods = cs.moduleIds.filter((mid) => unlockedIds.has(mid));
    if (unlockedMods.length === 0) continue;
    const branchText = (cs.courseBranchSteps || [])
      .filter((step) => unlockedIds.has(step.moduleId))
      .map((step) => `${step.moduleCode} ${step.branchFocus} ${step.artifactOrGate}`)
      .join(" ");
    const caseText = [
      cs.title,
      cs.subtitle,
      cs.domainLabel,
      cs.template.problem,
      cs.template.verificationMethod,
      cs.paperReference?.title || "",
      cs.paperReference?.keyFinding || "",
      branchText,
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const tok of tokens) {
      if (caseText.includes(tok)) score += 3;
    }
    if (score > 0) {
      candidates.push({
        score,
        citation: {
          sourceId: `case:${cs.id}`,
          sourceKind: "course_kb",
          label: `${cs.code} · ${cs.title}`,
          moduleId: unlockedMods[0],
          sourceUrl: `/cases`,
          excerpt: `${cs.template.problem} 验证方式：${cs.template.verificationMethod}`.slice(0, 180),
        },
      });
    }
  }

  // Source 2: Published Author Blog Articles / Videos / Q&As (never drafts/previews)
  for (const post of getPublishedBlogPosts()) {
    const unlockedBlogMod = post.relatedModuleIds.find((mid) => unlockedIds.has(mid));
    const blogText = `${post.title} ${post.subtitle} ${post.summary} ${post.tags.join(" ")} ${post.bodyMarkdown.slice(0, 600)}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (blogText.includes(tok)) score += 3;
    }
    if (score > 0) {
      candidates.push({
        score,
        citation: {
          sourceId: `blog:${post.slug}`,
          sourceKind: "blog",
          label: `作者专栏 · ${post.title}`,
          moduleId: unlockedBlogMod || "m1",
          sourceUrl: `/blog/${post.slug}`,
          excerpt: post.summary.slice(0, 180),
        },
      });
    }
  }

  // Source 3: Learner's Own Personal Knowledge Vault Items
  for (const vaultItem of input.personalVaultSnippets || []) {
    const vText = `${vaultItem.title} ${vaultItem.moduleCode} ${vaultItem.personalNotes} ${vaultItem.personalQuestions}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (vText.includes(tok)) score += 4;
    }
    if (score > 0) {
      candidates.push({
        score,
        citation: {
          sourceId: `vault:${vaultItem.id}`,
          sourceKind: "personal_vault",
          label: `我的知识库 · ${vaultItem.title}`,
          moduleId: vaultItem.moduleCode.toLowerCase(),
          sourceUrl: `/app?view=vault&item=${vaultItem.id}`,
          excerpt: (vaultItem.personalNotes || vaultItem.personalQuestions || vaultItem.title).slice(0, 180),
        },
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const selected: Array<{ score: number; citation: TutorCitation }> = [];
  const selectedIds = new Set<string>();
  const ensureTopKind = (kind: TutorCitationSourceKind) => {
    const match = candidates.find(
      (c) => c.citation.sourceKind === kind && !selectedIds.has(c.citation.sourceId)
    );
    if (match) {
      selected.push(match);
      selectedIds.add(match.citation.sourceId);
    }
  };
  ensureTopKind("personal_vault");
  ensureTopKind("blog");
  ensureTopKind("course_kb");
  for (const cand of candidates) {
    if (selected.length >= 6) break;
    if (!selectedIds.has(cand.citation.sourceId)) {
      selected.push(cand);
      selectedIds.add(cand.citation.sourceId);
    }
  }
  selected.sort((a, b) => b.score - a.score);
  const topCitations = selected.map((c) => c.citation);

  const focusModuleId =
    input.moduleId ||
    topCitations.find((c) => unlockedIds.has(c.moduleId))?.moduleId ||
    "m1";
  const focusMod = COURSE_MODULES.find((m) => m.id === focusModuleId) ?? COURSE_MODULES[0];
  const recommendedLab =
    COURSE_LABS.find((l) => l.moduleId === focusMod.id) ??
    COURSE_LABS.find((l) => l.id === "plan-prompt") ??
    null;

  return {
    lockedModuleRequested: null,
    citations: topCitations,
    recommendedLab: recommendedLab
      ? { id: recommendedLab.id, title: recommendedLab.title, moduleId: recommendedLab.moduleId }
      : null,
  };
}

export async function askCourseGroundedTutor(input: {
  userId?: number | null;
  question: string;
  learnerAttempt?: string;
  moduleId?: string;
  hasPaidAccess: boolean;
  accessTier?: string;
  unlockedModuleIds?: string[];
  requestId?: string;
}): Promise<TutorResponsePayload> {
  const question = input.question.trim();
  const learnerAttempt = input.learnerAttempt?.trim() || "";

  // 1. Refuse sensitive config leaks, quiz answer harvesting, or skill bypass requests
  if (SENSITIVE_OR_BYPASS_INTENT.test(question)) {
    return {
      ok: true,
      refused: true,
      refusalReason: "SENSITIVE_OR_BYPASS_REFUSED",
      mode: "refused",
      answer:
        "AI 助教仅用于基于已解锁课程资料、公开专栏和个人笔记引导思考与定位下一步实操，严禁透露测验标准答案、教师参考答案、环境变量密钥，也不具备修改进度或直接授予技能认证的权限。",
      citations: [],
      nextPractice: {
        label: "进入 M1 Plan → Agent 练习沙盘",
        moduleId: "m1",
        labId: "plan-prompt",
        actionHint: "通过写规格与自检规则验证掌握度",
      },
      usedAiModel: false,
    };
  }

  // Load learner's personal vault snippets when authenticated (isolated strictly to their userId)
  let personalVaultSnippets: Array<{
    id: string;
    title: string;
    moduleCode: string;
    personalNotes: string;
    personalQuestions: string;
  }> = [];

  if (input.userId) {
    try {
      const vaultRows = await db
        .select({
          clientItemId: personalVaultItems.clientItemId,
          title: personalVaultItems.title,
          moduleCode: personalVaultItems.moduleCode,
          personalNotes: personalVaultItems.personalNotes,
          personalQuestions: personalVaultItems.personalQuestions,
        })
        .from(personalVaultItems)
        .where(eq(personalVaultItems.userId, input.userId))
        .orderBy(desc(personalVaultItems.updatedAt))
        .limit(40);
      personalVaultSnippets = vaultRows.map((r) => ({
        id: r.clientItemId,
        title: r.title,
        moduleCode: r.moduleCode,
        personalNotes: r.personalNotes,
        personalQuestions: r.personalQuestions,
      }));
    } catch {
      personalVaultSnippets = [];
    }
  }

  let approvedKbAdditions: Array<{
    id: number;
    title: string;
    extractedSummary: string;
    targetTrack: string;
    proposedModulesJson: string[];
  }> = [];

  try {
    approvedKbAdditions = await db
      .select({
        id: teacherKbCandidates.id,
        title: teacherKbCandidates.title,
        extractedSummary: teacherKbCandidates.extractedSummary,
        targetTrack: teacherKbCandidates.targetTrack,
        proposedModulesJson: teacherKbCandidates.proposedModulesJson,
      })
      .from(teacherKbCandidates)
      .where(eq(teacherKbCandidates.reviewStatus, "approved"))
      .limit(50);
  } catch {
    approvedKbAdditions = [];
  }

  const retrieval = retrieveUnlockedTutorCitations({
    question: `${question} ${learnerAttempt}`,
    moduleId: input.moduleId,
    hasPaidAccess: input.hasPaidAccess,
    unlockedModuleIds: input.unlockedModuleIds,
    personalVaultSnippets,
    approvedKbAdditions,
  });

  // 2. Refuse unpurchased / locked module inquiries
  if (retrieval.lockedModuleRequested) {
    return {
      ok: true,
      refused: true,
      refusalReason: "MODULE_LOCKED",
      mode: "refused",
      answer: `模块 ${retrieval.lockedModuleRequested} 属于需开通单课或学习权益的模块，当前仅检索已解锁内容（M1 可免费体验）。请先开通对应单课或学习卡后再向助教提问。`,
      citations: [],
      nextPractice: {
        label: "先完成 M1 免费体验闭环",
        moduleId: "m1",
        labId: "plan-prompt",
        actionHint: "完成 M1 规格蓝图与 4 题评测",
      },
      usedAiModel: false,
    };
  }

  // 3. Refuse out-of-scope questions with insufficient evidence
  if (retrieval.citations.length === 0) {
    return {
      ok: true,
      refused: true,
      refusalReason: "OUT_OF_SCOPE_NO_EVIDENCE",
      mode: "refused",
      answer:
        "在您当前已解锁的课程资料、公开专栏与个人知识库中未检索到足够依据。为防止未经核验的回答冒充课程结论，AI 助教拒绝跨纲作答；建议先补充具体模块、案例或把您的困惑记入「我的知识库」待课堂拆解。",
      citations: [],
      nextPractice: retrieval.recommendedLab
        ? {
            label: `打开 ${retrieval.recommendedLab.title}`,
            moduleId: retrieval.recommendedLab.moduleId,
            labId: retrieval.recommendedLab.id,
            actionHint: "结合沙盘完成一次可验证检查",
          }
        : null,
      usedAiModel: false,
    };
  }

  const nextPractice = retrieval.recommendedLab
    ? {
        label: `下一步可验证练习：${retrieval.recommendedLab.title}`,
        moduleId: retrieval.recommendedLab.moduleId,
        labId: retrieval.recommendedLab.id,
        actionHint: "先在沙盘或项目工作台验证你的假设，再把结果沉淀到「我的知识库」",
      }
    : null;

  let unavailableReason = !input.userId
    ? "未登录状态不调用服务端 AI 模型；以下为您匹配到的相关课程、公开文章与资料链接。"
    : !process.env.GEMINI_API_KEY
    ? "当前环境未配置服务端 AI 模型密钥（GEMINI_API_KEY）；系统不会用模板文本冒充 AI 回答，以下仅提供匹配到的相关课程与专栏资料链接。"
    : "";
  let mode: TutorResponseMode = "retrieval_only";

  // 4. Guarded AI synthesis (strictly grounded in 3 retrieved sources)
  if (input.userId && process.env.GEMINI_API_KEY) {
    const contextBlock = retrieval.citations
      .map((c, idx) => `[${idx + 1}] (${c.label}) ${c.excerpt}`)
      .join("\n");

    const systemInstruction = `你是「个人教学品牌 + AI 学习工作台」的随学助教（Grounded AI Tutor）。
铁律：
1. 只能根据下方提供的【已授权检索依据（课程权威库 / 作者公开专栏 / 学员本人笔记）】回答，严禁编造未经核验的结论。
2. 优先引导思考而不是直接替代动手：若学员未填写个人尝试（learnerAttempt 为空），先给出思路拆解清单与自检问题；若已有尝试，先肯定合理部分再指出遗漏点。
3. 回答必须使用方括号标明来源索引如 [1]、[2]。
4. 最后给出 1 条可验证练习建议，并提示可将关键理解存回「我的知识库」。
5. 绝对不能修改学员进度、不能授予技能认证、不能透露测验标准答案。`;

    const promptText = [
      `学员问题：${question}`,
      learnerAttempt
        ? `学员目前的思考或已试过的方法：${learnerAttempt}`
        : `学员目前的思考或已试过的方法：（未填写，请侧重先给思考框架与排查提示）`,
      ``,
      `【已授权检索依据】：`,
      contextBlock,
    ].join("\n");

    const aiRes = await checkAndRunGuardedAiCall({
      userId: input.userId,
      requestId: input.requestId,
      endpoint: "/api/tutor/ask",
      prompt: promptText,
      systemInstruction,
      onEmptyFallbackError: "当前 AI 模型服务暂未就绪。",
      dailyLimitOverride: computeTutorDailyLimit(input.accessTier),
    });

    if (aiRes.ok && aiRes.text.trim()) {
      return {
        ok: true,
        refused: false,
        mode: "ai_grounded",
        answer: aiRes.text.trim(),
        citations: retrieval.citations,
        nextPractice,
        usedAiModel: true,
        remainingToday: aiRes.remainingToday,
      };
    }

    if (!aiRes.ok) {
      if (aiRes.status === 429) {
        mode = "quota_exhausted";
        unavailableReason = aiRes.error;
      } else {
        mode = "retrieval_only";
        unavailableReason = aiRes.error || "当前 AI 助教模型调用失败，已切换为仅资料链接检索。";
      }
    }
  }

  // 5. Honest retrieval-only response when AI model is unavailable / rate-limited / unauthenticated.
  // NEVER synthesize pseudo-AI advice; disclose unavailability clearly and surface verified links only.
  return {
    ok: true,
    refused: false,
    mode,
    unavailableReason,
    answer: `【仅资料检索模式 · 非 AI 模型生成】${unavailableReason} 请直接查阅下方检索命中的权威来源，或将其保存至「我的知识库」记录您的思考。`,
    citations: retrieval.citations,
    nextPractice,
    usedAiModel: false,
  };
}
