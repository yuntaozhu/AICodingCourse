import { BLOG_POSTS } from "./blogPosts.ts";
import { COURSE_WORKSPACE_STORAGE_KEY, type CustomKnowledgeDraft } from "./courseWorkspaceStore.ts";
import { RUNTIME_WORKSHOP_KNOWLEDGE_BASE } from "./runtimeKnowledgeBase.ts";
import { TEAM_KNOWLEDGE_BASE } from "./teamKnowledgeBase.ts";

export type VaultEntryKind = "concept" | "project_note" | "mistake" | "clip" | "qa";
export type VaultSourceType =
  | "blog"
  | "teacher_kb"
  | "unit"
  | "tutor"
  | "manual"
  | "teacher_pushed_proposal"
  | "guidance_review";

export interface PersonalVaultItem {
  id: string; // clientItemId (e.g. "vault-...")
  serverId?: number;
  title: string;
  entryKind: VaultEntryKind;
  moduleCode: string;
  tags: string[];
  wikilinks: string[];
  personalNotes: string;
  personalQuestions: string;
  sourceType: VaultSourceType;
  sourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceVersion: string;
  sourceSnapshot: string;
  archived: boolean;
  syncState: "local_only" | "synced";
  createdAt: string;
  updatedAt: string;
  // Computed live source diff fields (not overwritten blindly)
  hasSourceUpdate?: boolean;
  latestSourceVersion?: string;
  latestSourceTitle?: string;
  latestSourceSnapshot?: string;
  latestSourceChangelog?: string[];
}

export interface PendingVaultClipPayload {
  /** Client item id of the local copy; carried so post-login merge stays idempotent. */
  id?: string;
  title: string;
  entryKind: VaultEntryKind;
  moduleCode: string;
  tags: string[];
  personalNotes: string;
  personalQuestions: string;
  sourceType: VaultSourceType;
  sourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceVersion: string;
  sourceSnapshot: string;
  createdAt: string;
}

export const PERSONAL_VAULT_STORAGE_KEY = "aicoding_personal_vault_v1";
export const PERSONAL_VAULT_MIGRATED_FLAG_KEY = "aicoding_personal_vault_migrated_v1";
export const PENDING_VAULT_CLIP_STORAGE_KEY = "aicoding_pending_vault_clip_v1";

export const VAULT_ENTRY_KIND_LABELS: Record<VaultEntryKind, string> = {
  concept: "概念卡片",
  project_note: "项目笔记",
  mistake: "错题 / 踩坑复盘",
  clip: "文章 / 课程摘录",
  qa: "问答与疑问",
};

export const VAULT_SOURCE_TYPE_LABELS: Record<VaultSourceType, string> = {
  blog: "公开专栏",
  teacher_kb: "教师课程库",
  unit: "课程单元",
  tutor: "AI 助教归档",
  manual: "个人本地新建",
  teacher_pushed_proposal: "教师推送资料",
  guidance_review: "指导复盘批注",
};

export function extractWikilinks(text: string): string[] {
  const matches = new Set<string>();
  const regex = /\[\[([^[\]\n]{1,64})\]\]/g;
  let match: RegExpExecArray | null = regex.exec(text);
  while (match) {
    const cleaned = match[1].trim();
    if (cleaned) matches.add(cleaned);
    match = regex.exec(text);
  }
  return Array.from(matches);
}

export function createVaultClientId(prefix = "vault"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface DynamicKbAdditionRef {
  id: number;
  title: string;
  extractedSummary: string;
  sourceUrl: string;
  versionTag: string;
}

export function resolveLatestSourceInfo(
  sourceType: VaultSourceType,
  sourceId: string,
  dynamicAdditions?: DynamicKbAdditionRef[]
): {
  version: string;
  title: string;
  snapshot: string;
  url: string;
  changelog: string[];
} | null {
  if (!sourceId) return null;

  if (sourceType === "blog") {
    const post = BLOG_POSTS.find((p) => p.slug === sourceId && p.status === "published");
    if (!post) return null;
    return {
      version: post.version,
      title: post.title,
      snapshot: `${post.summary}\n\n${post.bodyMarkdown.slice(0, 700)}`,
      url: `/blog/${post.slug}`,
      changelog: post.changelog,
    };
  }

  if (sourceType === "teacher_kb") {
    if (sourceId.startsWith("kb-add-") && dynamicAdditions?.length) {
      const addId = Number(sourceId.slice("kb-add-".length));
      const matched = dynamicAdditions.find((a) => a.id === addId);
      if (matched) {
        return {
          version: matched.versionTag,
          title: matched.title,
          snapshot: `${matched.extractedSummary}\n\n来源：${matched.sourceUrl}`,
          url: matched.sourceUrl,
          changelog: [`教师审校增补已更新至 ${matched.versionTag}`],
        };
      }
    }
    const teamEntry = TEAM_KNOWLEDGE_BASE.find((entry) => entry.id === sourceId);
    if (teamEntry) {
      return {
        version: teamEntry.version,
        title: teamEntry.title,
        snapshot: `${teamEntry.summary}\n\n适用场景：${teamEntry.whenToUse}\n避坑警告：${teamEntry.antiPatternOrWarning}`,
        url: `/app?view=knowledge&entry=${teamEntry.id}`,
        changelog: [`当前权威版本 ${teamEntry.version}（更新于 ${teamEntry.updatedAt}）`],
      };
    }

    const runtimeEntry = RUNTIME_WORKSHOP_KNOWLEDGE_BASE.find((entry) => entry.id === sourceId);
    if (runtimeEntry) {
      return {
        version: runtimeEntry.version,
        title: runtimeEntry.title,
        snapshot: `${runtimeEntry.summary}\n\n适用场景：${runtimeEntry.whenToUse}\n验收门禁：${runtimeEntry.evalGate}`,
        url: `/app?view=knowledge&entry=${runtimeEntry.id}`,
        changelog: [`当前权威版本 ${runtimeEntry.version}（更新于 ${runtimeEntry.updatedAt}）`],
      };
    }
  }

  return null;
}

export function detectVaultSourceUpdate(
  item: PersonalVaultItem,
  dynamicAdditions?: DynamicKbAdditionRef[]
): {
  hasUpdate: boolean;
  latestVersion?: string;
  latestTitle?: string;
  latestSnapshot?: string;
  changelog?: string[];
} {
  if (item.sourceType === "manual" || !item.sourceId) {
    return { hasUpdate: false };
  }
  const latest = resolveLatestSourceInfo(item.sourceType, item.sourceId, dynamicAdditions);
  if (!latest) return { hasUpdate: false };

  const normalizedSaved = (item.sourceVersion || "").trim().toLowerCase();
  const normalizedLatest = latest.version.trim().toLowerCase();
  const hasUpdate = Boolean(normalizedLatest && normalizedSaved !== normalizedLatest);

  return {
    hasUpdate,
    latestVersion: latest.version,
    latestTitle: latest.title,
    latestSnapshot: latest.snapshot,
    changelog: latest.changelog,
  };
}

export function annotateVaultItemWithDiff(
  item: PersonalVaultItem,
  dynamicAdditions?: DynamicKbAdditionRef[]
): PersonalVaultItem {
  const diff = detectVaultSourceUpdate(item, dynamicAdditions);
  return {
    ...item,
    wikilinks: item.wikilinks.length
      ? item.wikilinks
      : extractWikilinks(`${item.personalNotes}\n${item.personalQuestions}`),
    hasSourceUpdate: diff.hasUpdate,
    latestSourceVersion: diff.latestVersion,
    latestSourceTitle: diff.latestTitle,
    latestSourceSnapshot: diff.latestSnapshot,
    latestSourceChangelog: diff.changelog,
  };
}

export function convertLegacyCustomKbToVaultItem(legacy: CustomKnowledgeDraft): PersonalVaultItem {
  const personalNotes = [
    legacy.scope ? `适用范围：${legacy.scope}` : "",
    legacy.content || "",
    legacy.cautionNote ? `注意点 / 防坑：${legacy.cautionNote}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return annotateVaultItemWithDiff({
    id: legacy.id.startsWith("vault-") ? legacy.id : `legacy-${legacy.id}`,
    title: legacy.title || "迁移个人条目",
    entryKind: legacy.category === "failure-case" ? "mistake" : "project_note",
    moduleCode: legacy.moduleCode || "M1",
    tags: [legacy.moduleCode || "M1", legacy.category || "note"],
    wikilinks: extractWikilinks(personalNotes),
    personalNotes,
    personalQuestions: "",
    sourceType: "unit",
    sourceId: legacy.id,
    sourceTitle: `${legacy.moduleCode || "M1"} 课程学习沉淀（旧版迁移）`,
    sourceUrl: `/app`,
    sourceVersion: "legacy-v1",
    sourceSnapshot: "",
    archived: false,
    syncState: "local_only",
    createdAt: legacy.updatedAt || new Date().toISOString(),
    updatedAt: legacy.updatedAt || new Date().toISOString(),
  });
}

export function loadLocalPersonalVault(): PersonalVaultItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PERSONAL_VAULT_STORAGE_KEY);
    let items: PersonalVaultItem[] = raw ? (JSON.parse(raw) as PersonalVaultItem[]) : [];
    if (!Array.isArray(items)) items = [];

    // One-time non-destructive migration from legacy workspace customKbEntries
    const alreadyMigrated = window.localStorage.getItem(PERSONAL_VAULT_MIGRATED_FLAG_KEY) === "1";
    if (!alreadyMigrated) {
      const wsRaw = window.localStorage.getItem(COURSE_WORKSPACE_STORAGE_KEY);
      if (wsRaw) {
        const wsParsed = JSON.parse(wsRaw) as { customKbEntries?: CustomKnowledgeDraft[] };
        if (Array.isArray(wsParsed.customKbEntries) && wsParsed.customKbEntries.length > 0) {
          const existingIds = new Set(items.map((i) => i.id));
          for (const legacy of wsParsed.customKbEntries) {
            const converted = convertLegacyCustomKbToVaultItem(legacy);
            if (!existingIds.has(converted.id)) {
              items.unshift(converted);
              existingIds.add(converted.id);
            }
          }
          window.localStorage.setItem(PERSONAL_VAULT_STORAGE_KEY, JSON.stringify(items));
        }
      }
      window.localStorage.setItem(PERSONAL_VAULT_MIGRATED_FLAG_KEY, "1");
    }

    return items.map((item) => annotateVaultItemWithDiff(item));
  } catch {
    return [];
  }
}

export function saveLocalPersonalVault(items: PersonalVaultItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const normalized = items.map((item) => ({
      ...item,
      wikilinks: extractWikilinks(`${item.personalNotes}\n${item.personalQuestions}`),
    }));
    window.localStorage.setItem(PERSONAL_VAULT_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage quota errors
  }
}

export function upsertLocalVaultItem(item: PersonalVaultItem): PersonalVaultItem[] {
  const current = loadLocalPersonalVault();
  const nextItem = annotateVaultItemWithDiff({
    ...item,
    wikilinks: extractWikilinks(`${item.personalNotes}\n${item.personalQuestions}`),
    updatedAt: item.updatedAt || new Date().toISOString(),
  });
  const idx = current.findIndex((i) => i.id === nextItem.id);
  const nextList =
    idx >= 0
      ? current.map((i, index) => (index === idx ? nextItem : i))
      : [nextItem, ...current];
  saveLocalPersonalVault(nextList);
  return nextList;
}

export function mergeServerVaultWithLocal(serverItems: PersonalVaultItem[]): PersonalVaultItem[] {
  const localItems = loadLocalPersonalVault();
  const mergedMap = new Map<string, PersonalVaultItem>();

  for (const local of localItems) {
    mergedMap.set(local.id, local);
  }
  for (const srv of serverItems) {
    const existing = mergedMap.get(srv.id);
    if (!existing) {
      mergedMap.set(srv.id, annotateVaultItemWithDiff({ ...srv, syncState: "synced" }));
      continue;
    }
    const srvTs = Date.parse(srv.updatedAt || "0");
    const locTs = Date.parse(existing.updatedAt || "0");
    if (srvTs >= locTs) {
      mergedMap.set(srv.id, annotateVaultItemWithDiff({ ...srv, syncState: "synced" }));
    } else {
      mergedMap.set(
        srv.id,
        annotateVaultItemWithDiff({ ...existing, serverId: srv.serverId })
      );
    }
  }

  const merged = Array.from(mergedMap.values()).sort(
    (a, b) => Date.parse(b.updatedAt || "0") - Date.parse(a.updatedAt || "0")
  );
  saveLocalPersonalVault(merged);
  return merged;
}

export function savePendingVaultClip(clip: PendingVaultClipPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PENDING_VAULT_CLIP_STORAGE_KEY, JSON.stringify(clip));
  } catch {
    // ignore
  }
}

export function loadPendingVaultClip(): PendingVaultClipPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_VAULT_CLIP_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingVaultClipPayload;
  } catch {
    return null;
  }
}

export function clearPendingVaultClip(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_VAULT_CLIP_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** @deprecated Prefer loadPendingVaultClip + clearPendingVaultClip after write success. */
export function consumePendingVaultClip(): PendingVaultClipPayload | null {
  const existing = loadPendingVaultClip();
  clearPendingVaultClip();
  return existing;
}

export function formatVaultItemToObsidianMarkdown(item: PersonalVaultItem): string {
  const yamlTags = item.tags.length > 0 ? item.tags.map((t) => `"${t.replace(/"/g, '\\"')}"`).join(", ") : "";
  return [
    "---",
    `id: "${item.id}"`,
    `title: "${item.title.replace(/"/g, '\\"')}"`,
    `kind: "${item.entryKind}"`,
    `module: "${item.moduleCode}"`,
    `tags: [${yamlTags}]`,
    `source_type: "${item.sourceType}"`,
    `source_id: "${item.sourceId}"`,
    `source_title: "${item.sourceTitle.replace(/"/g, '\\"')}"`,
    `source_url: "${item.sourceUrl}"`,
    `source_version: "${item.sourceVersion}"`,
    `updated_at: "${item.updatedAt}"`,
    "---",
    "",
    `# ${item.title}`,
    "",
    "## 我的理解与复盘",
    "",
    item.personalNotes.trim() || "_（暂未补充个人笔记）_",
    "",
    "## 我的待解问题",
    "",
    item.personalQuestions.trim() || "_（暂无待解问题）_",
    "",
    ...(item.wikilinks.length > 0
      ? ["## 关联双向链接", "", item.wikilinks.map((w) => `- [[${w}]]`).join("\n"), ""]
      : []),
    "## 来源依据快照（只读锚点）",
    "",
    `- 来源：${item.sourceTitle || "个人新建"}`,
    `- 版本：${item.sourceVersion || "v1.0"}`,
    `- 链接：${item.sourceUrl || "-"}`,
    "",
    item.sourceSnapshot.trim()
      ? item.sourceSnapshot
          .split("\n")
          .map((line) => `> ${line}`)
          .join("\n")
      : "> （无外部原文快照）",
    "",
  ].join("\n");
}

/** Deterministic short id (FNV-1a 32-bit, base36) safe for Mermaid node ids. */
function shortStableHash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(6, "0");
}

export function buildVaultMarkdownBundle(items: PersonalVaultItem[]): string {
  const active = items.filter((i) => !i.archived);
  const mermaidEdges: string[] = [];
  for (const item of active.slice(0, 15)) {
    const safeSrc = item.moduleCode.replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeTitle = item.title.replace(/["[\]()]/g, "").slice(0, 20);
    const nodeId = `N_${shortStableHash(item.id)}`;
    mermaidEdges.push(`  ${safeSrc}[${item.moduleCode}] --> ${nodeId}["${safeTitle}"]`);
    for (const w of item.wikilinks.slice(0, 3)) {
      const target = w.replace(/["[\]()]/g, "").slice(0, 18);
      mermaidEdges.push(`  ${nodeId} -.-> W_${shortStableHash(w)}["${target}"]`);
    }
  }

  const blindspots = active.filter(
    (i) => i.entryKind === "mistake" || i.personalQuestions.trim().length > 0
  );

  const header = [
    "# 我的个人知识库导出包（Living Markdown · Obsidian 兼容）",
    `> 导出时间：${new Date().toISOString()} · 条目总数：${items.length} · 认知盲区记录：${blindspots.length}`,
    "> 说明：每条笔记均完整分离「我的理解与复盘」与「来源依据快照」，附带认知拓扑图与活体沙盒参数直达链接，可用 Obsidian / Logseq 打开或重新导入本平台。",
    "",
    "## 一、活体认知拓扑图（Mermaid 因果与双向链接）",
    "",
    "```mermaid",
    "graph LR",
    ...(mermaidEdges.length > 0 ? mermaidEdges : ['  M1["M1 人机双向校准沙盒"] --> Vault["个人认知资产"]']),
    "```",
    "",
    "## 二、认知盲区与活体沙盒参数复现链接",
    "",
    "- 活体沙盒健康共振复现链接：`/app?module=m1&spec=84&anchor=82&friction=72&delegation=58`",
    ...(blindspots.length > 0
      ? blindspots.slice(0, 8).map(
          (b) => `- [${b.moduleCode}] **${b.title}**：${(b.personalQuestions || b.personalNotes).replace(/\s+/g, " ").slice(0, 90)}`
        )
      : ["- 当前暂无未消解的盲区记录"]),
    "",
    "---",
    "",
    "================================================================================",
    "",
  ].join("\n");

  return (
    header +
    items.map((item) => formatVaultItemToObsidianMarkdown(item)).join("\n\n================================================================================\n\n")
  );
}

/**
 * Compile learner's active vault items into a concise, repo-ready AI coding rules
 * file (suitable for CLAUDE.md or .agent/rules/*.md).
 */
export function buildVaultAgentRulesMarkdown(
  items: PersonalVaultItem[],
  options?: { moduleFilter?: string }
): string {
  const active = items.filter((item) => {
    if (item.archived) return false;
    if (options?.moduleFilter && options.moduleFilter !== "ALL") {
      return item.moduleCode === options.moduleFilter;
    }
    return true;
  });

  const grouped = new Map<string, PersonalVaultItem[]>();
  for (const item of active) {
    const mod = item.moduleCode || "General";
    const list = grouped.get(mod) || [];
    list.push(item);
    grouped.set(mod, list);
  }

  const lines: string[] = [
    "# Project AI Engineering Rules",
    "",
    `> Exported from Personal Knowledge Vault (${new Date().toISOString().slice(0, 10)})`,
    "> Usage: Place this file in your repository root as `CLAUDE.md` or under `.agent/rules/`.",
    "",
  ];

  if (active.length === 0) {
    lines.push("- No active rules or notes matched the selected filter.");
    return lines.join("\n");
  }

  const mistakes = active.filter((i) => i.entryKind === "mistake");
  if (mistakes.length > 0) {
    lines.push("## Guardrails & Pitfalls to Avoid", "");
    for (const m of mistakes.slice(0, 15)) {
      const summary = (m.personalNotes || m.sourceSnapshot || m.title)
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 220);
      lines.push(`- **[${m.moduleCode}] ${m.title}**: ${summary}`);
    }
    lines.push("");
  }

  for (const [mod, modItems] of Array.from(grouped.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    lines.push(`## Module ${mod} Rules & Decisions`, "");
    for (const item of modItems) {
      const body = (item.personalNotes || item.sourceSnapshot)
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 280);
      const tagSuffix = item.tags.length > 0 ? ` (${item.tags.slice(0, 4).join(", ")})` : "";
      lines.push(`- **${item.title}**${tagSuffix}: ${body || "Follow course contract."}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function parseImportedVaultFile(filename: string, rawContent: string): PersonalVaultItem[] {
  const trimmed = rawContent.trim();
  if (!trimmed) return [];

  if (filename.toLowerCase().endsWith(".json") || trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed) as
      | PersonalVaultItem[]
      | { items?: PersonalVaultItem[]; version?: string };
    const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : [];
    return arr
      .filter((entry) => entry && typeof entry.title === "string")
      .map((entry) =>
        annotateVaultItemWithDiff({
          id: entry.id || createVaultClientId("imp"),
          title: entry.title.slice(0, 140),
          entryKind: entry.entryKind || "project_note",
          moduleCode: entry.moduleCode || "M1",
          tags: Array.isArray(entry.tags) ? entry.tags.slice(0, 16) : [],
          wikilinks: Array.isArray(entry.wikilinks) ? entry.wikilinks : [],
          personalNotes: String(entry.personalNotes || ""),
          personalQuestions: String(entry.personalQuestions || ""),
          sourceType: entry.sourceType || "manual",
          sourceId: String(entry.sourceId || ""),
          sourceTitle: String(entry.sourceTitle || "本地 JSON 导入"),
          sourceUrl: String(entry.sourceUrl || ""),
          sourceVersion: String(entry.sourceVersion || "v1.0"),
          sourceSnapshot: String(entry.sourceSnapshot || ""),
          archived: Boolean(entry.archived),
          syncState: "local_only",
          createdAt: entry.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      );
  }

  // Markdown bundle or single Obsidian markdown file
  const sections = trimmed
    .split(/\n={20,}\n/g)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("# 我的个人知识库导出包"));

  const items: PersonalVaultItem[] = [];
  for (const section of sections) {
    const frontmatter: Record<string, string> = {};
    let body = section;
    const fmMatch = section.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (fmMatch) {
      for (const line of fmMatch[1].split("\n")) {
        const idx = line.indexOf(":");
        if (idx > 0) {
          const key = line.slice(0, idx).trim();
          const val = line.slice(idx + 1).trim().replace(/^"(.*)"$/, "$1");
          frontmatter[key] = val;
        }
      }
      body = fmMatch[2].trim();
    }

    const titleMatch = body.match(/^#\s+(.+)$/m);
    const title = frontmatter.title || (titleMatch ? titleMatch[1].trim() : filename.replace(/\.md$/i, ""));

    const notesMatch = body.match(/## 我的理解与复盘\s*\n([\s\S]*?)(?=\n## |\s*$)/);
    const questionsMatch = body.match(/## 我的待解问题\s*\n([\s\S]*?)(?=\n## |\s*$)/);
    const snapshotMatch = body.match(/## 来源依据快照[\s\S]*?\n(>[\s\S]*)$/);

    const personalNotes = (notesMatch ? notesMatch[1].trim() : body).replace("_（暂未补充个人笔记）_", "");
    const personalQuestions = (questionsMatch ? questionsMatch[1].trim() : "").replace("_（暂无待解问题）_", "");
    const sourceSnapshot = snapshotMatch
      ? snapshotMatch[1]
          .split("\n")
          .map((l) => l.replace(/^>\s?/, ""))
          .join("\n")
          .trim()
      : "";

    const rawTags = frontmatter.tags || "";
    const tags = rawTags
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((t) => t.trim().replace(/^"(.*)"$/, "$1"))
      .filter(Boolean);

    items.push(
      annotateVaultItemWithDiff({
        id: frontmatter.id || createVaultClientId("md"),
        title: title.slice(0, 140),
        entryKind: (frontmatter.kind as VaultEntryKind) || "project_note",
        moduleCode: frontmatter.module || "M1",
        tags,
        wikilinks: extractWikilinks(`${personalNotes}\n${personalQuestions}`),
        personalNotes,
        personalQuestions,
        sourceType: (frontmatter.source_type as VaultSourceType) || "manual",
        sourceId: frontmatter.source_id || "",
        sourceTitle: frontmatter.source_title || "本地 Markdown 导入",
        sourceUrl: frontmatter.source_url || "",
        sourceVersion: frontmatter.source_version || "v1.0",
        sourceSnapshot,
        archived: false,
        syncState: "local_only",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    );
  }
  return items;
}

function toSafeSlug(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

export function compileVaultIndexMarkdown(items: PersonalVaultItem[]): string {
  const active = items.filter((item) => !item.archived);
  const byModule = new Map<string, PersonalVaultItem[]>();
  for (const item of active) {
    const mod = item.moduleCode.trim() || "未分类";
    const list = byModule.get(mod) ?? [];
    list.push(item);
    byModule.set(mod, list);
  }

  const lines: string[] = [
    "# 个人知识库总索引（INDEX）",
    "",
    `> 共收录 ${active.length} 条有效笔记（按 Karpathy LLM Knowledge Base 三层结构编译）。`,
    "",
  ];

  const sortedModules = Array.from(byModule.keys()).sort();
  for (const mod of sortedModules) {
    lines.push(`## ${mod}`);
    const list = byModule.get(mod) ?? [];
    for (const item of list) {
      const tagsText = item.tags.length > 0 ? ` · ${item.tags.map((t) => `#${t}`).join(" ")}` : "";
      lines.push(`- [[${item.title}]]（${item.entryKind}）${tagsText}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}

export interface KarpathyVaultBundle {
  version: string;
  generatedAt: string;
  files: Array<{ path: string; content: string }>;
}

export function buildKarpathyVaultBundle(items: PersonalVaultItem[]): KarpathyVaultBundle {
  const active = items.filter((item) => !item.archived);
  const files: Array<{ path: string; content: string }> = [
    {
      path: "wiki/INDEX.md",
      content: compileVaultIndexMarkdown(active),
    },
    {
      path: "CLAUDE.md",
      content: [
        "# CLAUDE.md · 个人知识库操作规范",
        "",
        "- `raw/` 目录存放原始网页剪藏与教材出处快照，**只读不可直接改写**。",
        "- `wiki/` 目录存放个人笔记、概念卡与 `INDEX.md` 索引，支持使用 `[[双向链接]]` 关联。",
        "- 每次批量整理或新增笔记后，检查是否存在断链与孤岛笔记，并同步更新 `wiki/INDEX.md`。",
        "",
      ].join("\n"),
    },
  ];

  const usedSlugs = new Set<string>();
  active.forEach((item, index) => {
    let slug = toSafeSlug(item.title, `note-${index + 1}`);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${index + 1}`;
    }
    usedSlugs.add(slug);

    files.push({
      path: `wiki/${slug}.md`,
      content: formatVaultItemToObsidianMarkdown(item),
    });

    if (item.sourceSnapshot.trim()) {
      files.push({
        path: `raw/${slug}.source.md`,
        content: [
          `# ${item.sourceTitle || item.title}`,
          item.sourceUrl ? `Source URL: ${item.sourceUrl}` : "",
          item.sourceVersion ? `Version: ${item.sourceVersion}` : "",
          "",
          item.sourceSnapshot,
          "",
        ]
          .filter(Boolean)
          .join("\n"),
      });
    }
  });

  return {
    version: "1.0",
    generatedAt: new Date().toISOString(),
    files,
  };
}
