import { extractWikilinks, type PersonalVaultItem } from "./personalVaultStore.ts";

export type KbLintSeverity = "error" | "warn" | "info";

export type KbLintRuleId =
  | "broken_wikilink"
  | "orphan_note"
  | "duplicate_title"
  | "pending_source_update"
  | "missing_metadata";

export interface KbLintIssue {
  id: string;
  ruleId: KbLintRuleId;
  severity: KbLintSeverity;
  itemId: string;
  itemTitle: string;
  message: string;
  suggestedTargetTitle?: string;
}

export interface KbLintReport {
  totalItems: number;
  healthScore: number;
  brokenLinkCount: number;
  orphanCount: number;
  duplicateTitleCount: number;
  pendingUpdateCount: number;
  issues: KbLintIssue[];
}

function normalizeTitle(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

export function lintPersonalVault(items: PersonalVaultItem[]): KbLintReport {
  const active = items.filter((item) => !item.archived);
  if (active.length === 0) {
    return {
      totalItems: 0,
      healthScore: 100,
      brokenLinkCount: 0,
      orphanCount: 0,
      duplicateTitleCount: 0,
      pendingUpdateCount: 0,
      issues: [],
    };
  }

  const titleBuckets = new Map<string, PersonalVaultItem[]>();
  for (const item of active) {
    const key = normalizeTitle(item.title);
    if (!key) continue;
    const list = titleBuckets.get(key) ?? [];
    list.push(item);
    titleBuckets.set(key, list);
  }

  const outboundMap = new Map<string, string[]>();
  const inboundCounts = new Map<string, number>();

  for (const item of active) {
    const extracted = new Set<string>([
      ...item.wikilinks,
      ...extractWikilinks(`${item.personalNotes}\n${item.personalQuestions}`),
    ]);
    const targets = Array.from(extracted).filter(Boolean);
    outboundMap.set(item.id, targets);

    for (const target of targets) {
      const targetKey = normalizeTitle(target);
      const matched = titleBuckets.get(targetKey);
      if (matched) {
        for (const m of matched) {
          if (m.id !== item.id) {
            inboundCounts.set(m.id, (inboundCounts.get(m.id) ?? 0) + 1);
          }
        }
      }
    }
  }

  const issues: KbLintIssue[] = [];
  let brokenLinkCount = 0;
  let orphanCount = 0;
  let duplicateTitleCount = 0;
  let pendingUpdateCount = 0;

  // 1. Duplicate titles
  for (const [, bucket] of titleBuckets) {
    if (bucket.length > 1) {
      duplicateTitleCount += bucket.length;
      for (const item of bucket) {
        issues.push({
          id: `dup-${item.id}`,
          ruleId: "duplicate_title",
          severity: "warn",
          itemId: item.id,
          itemTitle: item.title,
          message: `存在 ${bucket.length} 条同名或近似标题笔记「${item.title}」，建议合并或区分命名。`,
        });
      }
    }
  }

  for (const item of active) {
    const targets = outboundMap.get(item.id) ?? [];
    let validOutboundCount = 0;

    // 2. Broken wikilinks
    for (const target of targets) {
      const key = normalizeTitle(target);
      if (titleBuckets.has(key)) {
        validOutboundCount += 1;
      } else {
        brokenLinkCount += 1;
        issues.push({
          id: `broken-${item.id}-${key}`,
          ruleId: "broken_wikilink",
          severity: "error",
          itemId: item.id,
          itemTitle: item.title,
          suggestedTargetTitle: target.trim(),
          message: `笔记「${item.title}」中的双向链接 [[${target.trim()}]] 尚未创建对应页面。`,
        });
      }
    }

    // 3. Orphan notes (only meaningful when vault has >= 2 active items)
    const inbound = inboundCounts.get(item.id) ?? 0;
    if (active.length >= 2 && validOutboundCount === 0 && inbound === 0) {
      orphanCount += 1;
      issues.push({
        id: `orphan-${item.id}`,
        ruleId: "orphan_note",
        severity: "warn",
        itemId: item.id,
        itemTitle: item.title,
        message: `孤岛笔记：当前未与任何其他笔记建立 [[双向链接]] 关联。`,
      });
    }

    // 4. Pending upstream source updates
    if (item.hasSourceUpdate) {
      pendingUpdateCount += 1;
      issues.push({
        id: `update-${item.id}`,
        ruleId: "pending_source_update",
        severity: "info",
        itemId: item.id,
        itemTitle: item.title,
        message: `上游出处已更新至 ${item.latestSourceVersion || "新版"}，可查看对比（不会覆盖个人批注）。`,
      });
    }

    // 5. Missing metadata
    if (!item.moduleCode.trim() || item.tags.length === 0) {
      issues.push({
        id: `meta-${item.id}`,
        ruleId: "missing_metadata",
        severity: "info",
        itemId: item.id,
        itemTitle: item.title,
        message: `元数据不完整（缺少${!item.moduleCode.trim() ? "归属模块" : ""}${
          !item.moduleCode.trim() && item.tags.length === 0 ? "与" : ""
        }${item.tags.length === 0 ? "标签" : ""}），建议补充以便按模块检索。`,
      });
    }
  }

  let penalty = 0;
  for (const issue of issues) {
    if (issue.severity === "error") penalty += 12;
    else if (issue.severity === "warn") penalty += 5;
    else penalty += 2;
  }

  return {
    totalItems: active.length,
    healthScore: Math.max(0, Math.min(100, 100 - penalty)),
    brokenLinkCount,
    orphanCount,
    duplicateTitleCount,
    pendingUpdateCount,
    issues,
  };
}
