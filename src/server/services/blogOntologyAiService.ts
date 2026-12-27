import crypto from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { db, hasPostgresCredentials } from "../../db/index.ts";
import { blogOntologyAskCache, blogOntologyRateLimits } from "../../db/schema.ts";
import { compileOntologyToAiMarkdown } from "../../data/ontology/compiler.ts";
import { loadOntologyBySlugInNode } from "../../data/ontology/nodeLoader.ts";
import type { KnowledgeOntology } from "../../data/ontology/schema.ts";
import { AI_MODEL_ID, createGeminiClient } from "./aiService.ts";

export const AskBlogOntologyInputSchema = z.object({
  slug: z.string().trim().min(1).max(160),
  nodeId: z.string().trim().max(80).optional(),
  scenarioId: z.string().trim().max(80).optional(),
  intentMode: z.enum(["practical_mapping", "contrastive_challenge"]).optional(),
  presetType: z
    .enum(["how_to_apply", "what_breaks", "when_invalid", "project_plan"])
    .optional(),
  checkedGateIds: z.array(z.string().trim().max(80)).max(20).optional(),
  techStack: z.string().trim().max(80).optional(),
  userQuestion: z.string().trim().max(300).optional(),
});

export type AskBlogOntologyInput = z.infer<typeof AskBlogOntologyInputSchema>;

export interface AskBlogOntologyResult {
  ok: boolean;
  provider: "doubao" | "gemini" | "cache" | "unconfigured";
  intentMode: "practical_mapping" | "contrastive_challenge";
  cached: boolean;
  answer: string;
}

const PRESET_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const presetResponseCache = new Map<
  string,
  { answer: string; provider: "doubao" | "gemini"; expiresAt: number }
>();

function buildPresetCacheKey(
  input: AskBlogOntologyInput,
  intentMode: "practical_mapping" | "contrastive_challenge"
): string {
  return crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        slug: input.slug,
        nodeId: input.nodeId || "",
        scenarioId: input.scenarioId || "",
        intentMode,
        presetType: input.presetType || "",
        checkedGateIds: (input.checkedGateIds || []).slice().sort(),
        techStack: input.techStack || "",
      })
    )
    .digest("hex");
}

async function readPresetCache(
  cacheKey: string
): Promise<{ answer: string; provider: "doubao" | "gemini" } | null> {
  const memHit = presetResponseCache.get(cacheKey);
  if (memHit && memHit.expiresAt > Date.now()) {
    return { answer: memHit.answer, provider: memHit.provider };
  }
  if (!hasPostgresCredentials()) return null;
  try {
    const rows = await db
      .select({
        answer: blogOntologyAskCache.answer,
        provider: blogOntologyAskCache.provider,
      })
      .from(blogOntologyAskCache)
      .where(
        and(
          eq(blogOntologyAskCache.cacheKey, cacheKey),
          gt(blogOntologyAskCache.expiresAt, new Date())
        )
      )
      .limit(1);
    if (rows[0]) {
      const provider = rows[0].provider === "gemini" ? "gemini" : "doubao";
      presetResponseCache.set(cacheKey, {
        answer: rows[0].answer,
        provider,
        expiresAt: Date.now() + PRESET_CACHE_TTL_MS,
      });
      return { answer: rows[0].answer, provider };
    }
  } catch {
    // 无数据库或表未迁移时静默降级
  }
  return null;
}

async function writePresetCache(
  cacheKey: string,
  slug: string,
  provider: "doubao" | "gemini",
  intentMode: "practical_mapping" | "contrastive_challenge",
  answer: string
): Promise<void> {
  const expiresAt = new Date(Date.now() + PRESET_CACHE_TTL_MS);
  presetResponseCache.set(cacheKey, {
    answer,
    provider,
    expiresAt: expiresAt.getTime(),
  });
  if (!hasPostgresCredentials()) return;
  try {
    await db
      .insert(blogOntologyAskCache)
      .values({ cacheKey, slug, provider, intentMode, answer, expiresAt })
      .onConflictDoUpdate({
        target: blogOntologyAskCache.cacheKey,
        set: { provider, intentMode, answer, expiresAt },
      });
  } catch {
    // 静默降级
  }
}

/**
 * 持久化每日限流计数；若无数据库配置则返回 null，由调用方回退到内存限流。
 */
export async function consumeOntologyAskQuota(
  bucketKey: string,
  maxPerDay: number
): Promise<{ allowed: boolean; remaining: number } | null> {
  if (!hasPostgresCredentials()) return null;
  const dayKey = new Date().toISOString().slice(0, 10);
  try {
    const existing = await db
      .select({
        dayKey: blogOntologyRateLimits.dayKey,
        count: blogOntologyRateLimits.count,
      })
      .from(blogOntologyRateLimits)
      .where(eq(blogOntologyRateLimits.bucketKey, bucketKey))
      .limit(1);

    const currentCount =
      existing[0] && existing[0].dayKey === dayKey ? existing[0].count : 0;
    if (currentCount >= maxPerDay) {
      return { allowed: false, remaining: 0 };
    }
    const nextCount = currentCount + 1;
    await db
      .insert(blogOntologyRateLimits)
      .values({ bucketKey, dayKey, count: nextCount, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: blogOntologyRateLimits.bucketKey,
        set: { dayKey, count: nextCount, updatedAt: new Date() },
      });
    return { allowed: true, remaining: Math.max(0, maxPerDay - nextCount) };
  } catch {
    return null;
  }
}

function resolveIntentMode(
  ontology: KnowledgeOntology,
  explicit?: "practical_mapping" | "contrastive_challenge"
): "practical_mapping" | "contrastive_challenge" {
  if (explicit) return explicit;
  if (
    ontology.articleArchetype === "philosophy" ||
    ontology.articleArchetype === "frontier_research"
  ) {
    return "contrastive_challenge";
  }
  return "practical_mapping";
}

function buildPresetQuestion(input: AskBlogOntologyInput): string {
  if (input.userQuestion?.trim()) return input.userQuestion.trim();
  switch (input.presetType) {
    case "what_breaks":
      return "如果不按这个要求做，实际生产里会在哪一步先出事？";
    case "when_invalid":
      return "这条结论或经验在什么前提下会失效？";
    case "project_plan":
      return "结合我勾选的缺失门禁和技术栈，给出可直接落地的排查与修改步骤。";
    case "how_to_apply":
    default:
      return "在我自己的项目里，这一步具体怎么落地最稳妥？";
  }
}

function buildSystemInstruction(
  ontology: KnowledgeOntology,
  intentMode: "practical_mapping" | "contrastive_challenge"
): string {
  const compiledSummary = compileOntologyToAiMarkdown(ontology).slice(0, 3200);
  const boundariesText = ontology.boundaries
    ? [
        `成立前提：${ontology.boundaries.premises.join("；") || "未特别限定"}`,
        `已知失效边界：${ontology.boundaries.stopsWorkingWhen.join("；") || "未特别限定"}`,
      ].join("\n")
    : "未单独声明失效边界。";

  const modeRule =
    intentMode === "contrastive_challenge"
      ? "你处于【对比挑战模式】：先基于本文事实与失效边界给出核心回答，再反问读者 1 个反事实压力问题，帮读者检验直觉，不替读者下最终价值判断。"
      : "你处于【工程映射模式】：结合读者勾选的缺失项与技术栈，直接给出可执行、低门槛的落地改法与验收标准（不堆砌空洞概念）。";

  return [
    "你是专栏《Coding Everything》的本文协读助手。请严格遵守以下护栏：",
    "1. 只依据下方提供的【文章本体摘要】与【适用边界】作答；",
    "2. 禁止使用“赋能、闭环、抓手、矩阵、净效用、非线性拐点”等黑话，全程说人话；",
    "3. 遇到本文本体未覆盖的细节时，必须明确写明「本文未覆盖该细节，以下为通用工程推断」；",
    `4. ${modeRule}`,
    "",
    "【适用边界（不可越界）】",
    boundariesText,
    "",
    "【文章本体摘要】",
    compiledSummary,
  ].join("\n");
}

function buildUserPrompt(
  ontology: KnowledgeOntology,
  input: AskBlogOntologyInput
): string {
  const parts: string[] = [];
  if (input.nodeId) {
    const node = ontology.entities.find((e) => e.id === input.nodeId);
    if (node) {
      parts.push(
        `读者当前聚焦节点：「${node.label}」（状态：${node.epistemicStatus}，说明：${node.summary}）`
      );
    }
  }
  if (input.scenarioId) {
    const scenario = ontology.scenarios.find((s) => s.id === input.scenarioId);
    if (scenario) {
      parts.push(`当前推演场景：「${scenario.title}」——${scenario.description}`);
    }
  }
  if (input.checkedGateIds && input.checkedGateIds.length > 0) {
    const missingLabels = input.checkedGateIds
      .map((id) => ontology.entities.find((e) => e.id === id)?.label || id)
      .join("、");
    parts.push(`读者项目当前缺失的门禁：${missingLabels}`);
  }
  if (input.techStack) {
    parts.push(`读者项目技术栈：${input.techStack}`);
  }
  parts.push(`读者问题：${buildPresetQuestion(input)}`);
  return parts.join("\n");
}

async function callDoubaoOpenAiCompat(
  systemInstruction: string,
  userPrompt: string
): Promise<string | null> {
  const apiKey = process.env.DOUBAO_API_KEY?.trim();
  const model = process.env.DOUBAO_MODEL?.trim();
  if (!apiKey || !model) return null;

  const baseUrl = (
    process.env.DOUBAO_BASE_URL?.trim() ||
    "https://ark.cn-beijing.volces.com/api/v3"
  ).replace(/\/+$/, "");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);
  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 900,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!resp.ok) {
      throw new Error(`Doubao HTTP ${resp.status}`);
    }
    const json = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json.choices?.[0]?.message?.content?.trim();
    return text || null;
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiFallback(
  systemInstruction: string,
  userPrompt: string
): Promise<string | null> {
  const client = createGeminiClient();
  if (!client) return null;
  const resp = await client.models.generateContent({
    model: AI_MODEL_ID,
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.3,
    },
  });
  const text = (resp.text || "").trim();
  return text || null;
}

export async function askBlogOntology(
  rawInput: AskBlogOntologyInput
): Promise<AskBlogOntologyResult> {
  const input = AskBlogOntologyInputSchema.parse(rawInput);
  const ontology = loadOntologyBySlugInNode(input.slug);
  if (!ontology) {
    throw new Error(`ONTOLOGY_NOT_FOUND:${input.slug}`);
  }

  const intentMode = resolveIntentMode(ontology, input.intentMode);
  const isPresetOnly = !input.userQuestion?.trim();
  const cacheKey = isPresetOnly ? buildPresetCacheKey(input, intentMode) : "";

  if (cacheKey) {
    const hit = await readPresetCache(cacheKey);
    if (hit) {
      return {
        ok: true,
        provider: "cache",
        intentMode,
        cached: true,
        answer: hit.answer,
      };
    }
  }

  const systemInstruction = buildSystemInstruction(ontology, intentMode);
  const userPrompt = buildUserPrompt(ontology, input);

  // 1. 优先尝试豆包（火山方舟）
  try {
    const doubaoAnswer = await callDoubaoOpenAiCompat(systemInstruction, userPrompt);
    if (doubaoAnswer) {
      if (cacheKey) {
        await writePresetCache(cacheKey, input.slug, "doubao", intentMode, doubaoAnswer);
      }
      return {
        ok: true,
        provider: "doubao",
        intentMode,
        cached: false,
        answer: doubaoAnswer,
      };
    }
  } catch (err) {
    console.warn(
      "[askBlogOntology] Doubao failed, falling back to Gemini:",
      err instanceof Error ? err.message : String(err)
    );
  }

  // 2. 自动兜底 Gemini
  try {
    const geminiAnswer = await callGeminiFallback(systemInstruction, userPrompt);
    if (geminiAnswer) {
      if (cacheKey) {
        await writePresetCache(cacheKey, input.slug, "gemini", intentMode, geminiAnswer);
      }
      return {
        ok: true,
        provider: "gemini",
        intentMode,
        cached: false,
        answer: geminiAnswer,
      };
    }
  } catch (err) {
    console.warn(
      "[askBlogOntology] Gemini fallback failed:",
      err instanceof Error ? err.message : String(err)
    );
  }

  // 3. 均未配置密钥时诚实回退
  return {
    ok: false,
    provider: "unconfigured",
    intentMode,
    cached: false,
    answer:
      "当前环境尚未配置服务端 AI 密钥（DOUBAO_API_KEY / GEMINI_API_KEY）。请点击上方「复制 AI 协读版」，直接粘贴到你常用的 AI 工具中继续对话。",
  };
}

async function streamDoubaoOpenAiCompat(
  systemInstruction: string,
  userPrompt: string,
  onDelta: (chunk: string) => void
): Promise<string | null> {
  const apiKey = process.env.DOUBAO_API_KEY?.trim();
  const model = process.env.DOUBAO_MODEL?.trim();
  if (!apiKey || !model) return null;

  const baseUrl = (
    process.env.DOUBAO_BASE_URL?.trim() ||
    "https://ark.cn-beijing.volces.com/api/v3"
  ).replace(/\/+$/, "");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 900,
        stream: true,
        messages: [
          { role: "system", content: systemInstruction },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!resp.ok || !resp.body) {
      throw new Error(`Doubao stream HTTP ${resp.status}`);
    }
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const json = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            onDelta(delta);
          }
        } catch {
          // ignore partial JSON line
        }
      }
    }
    return fullText.trim() || null;
  } finally {
    clearTimeout(timer);
  }
}

async function streamGeminiFallback(
  systemInstruction: string,
  userPrompt: string,
  onDelta: (chunk: string) => void
): Promise<string | null> {
  const client = createGeminiClient();
  if (!client) return null;
  const stream = await client.models.generateContentStream({
    model: AI_MODEL_ID,
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.3,
    },
  });
  let fullText = "";
  for await (const chunk of stream) {
    const delta = chunk.text || "";
    if (delta) {
      fullText += delta;
      onDelta(delta);
    }
  }
  return fullText.trim() || null;
}

/**
 * SSE 流式版上下文追问：优先命中持久化缓存，未命中时豆包流式优先、Gemini 流式兜底。
 */
export async function askBlogOntologyStream(
  rawInput: AskBlogOntologyInput,
  onDelta: (chunk: string) => void
): Promise<AskBlogOntologyResult> {
  const input = AskBlogOntologyInputSchema.parse(rawInput);
  const ontology = loadOntologyBySlugInNode(input.slug);
  if (!ontology) {
    throw new Error(`ONTOLOGY_NOT_FOUND:${input.slug}`);
  }

  const intentMode = resolveIntentMode(ontology, input.intentMode);
  const isPresetOnly = !input.userQuestion?.trim();
  const cacheKey = isPresetOnly ? buildPresetCacheKey(input, intentMode) : "";

  if (cacheKey) {
    const hit = await readPresetCache(cacheKey);
    if (hit) {
      onDelta(hit.answer);
      return {
        ok: true,
        provider: "cache",
        intentMode,
        cached: true,
        answer: hit.answer,
      };
    }
  }

  const systemInstruction = buildSystemInstruction(ontology, intentMode);
  const userPrompt = buildUserPrompt(ontology, input);

  try {
    const doubaoAnswer = await streamDoubaoOpenAiCompat(
      systemInstruction,
      userPrompt,
      onDelta
    );
    if (doubaoAnswer) {
      if (cacheKey) {
        await writePresetCache(cacheKey, input.slug, "doubao", intentMode, doubaoAnswer);
      }
      return {
        ok: true,
        provider: "doubao",
        intentMode,
        cached: false,
        answer: doubaoAnswer,
      };
    }
  } catch (err) {
    console.warn(
      "[askBlogOntologyStream] Doubao failed, falling back to Gemini:",
      err instanceof Error ? err.message : String(err)
    );
  }

  try {
    const geminiAnswer = await streamGeminiFallback(
      systemInstruction,
      userPrompt,
      onDelta
    );
    if (geminiAnswer) {
      if (cacheKey) {
        await writePresetCache(cacheKey, input.slug, "gemini", intentMode, geminiAnswer);
      }
      return {
        ok: true,
        provider: "gemini",
        intentMode,
        cached: false,
        answer: geminiAnswer,
      };
    }
  } catch (err) {
    console.warn(
      "[askBlogOntologyStream] Gemini fallback failed:",
      err instanceof Error ? err.message : String(err)
    );
  }

  const fallbackMsg =
    "当前环境尚未配置服务端 AI 密钥（DOUBAO_API_KEY / GEMINI_API_KEY）。请点击上方「复制 AI 协读版」，直接粘贴到你常用的 AI 工具中继续对话。";
  onDelta(fallbackMsg);
  return {
    ok: false,
    provider: "unconfigured",
    intentMode,
    cached: false,
    answer: fallbackMsg,
  };
}
