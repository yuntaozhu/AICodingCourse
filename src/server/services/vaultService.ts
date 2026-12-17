import { and, desc, eq } from "drizzle-orm";
import {
  annotateVaultItemWithDiff,
  buildVaultMarkdownBundle,
  convertLegacyCustomKbToVaultItem,
  createVaultClientId,
  extractWikilinks,
  resolveLatestSourceInfo,
  type PersonalVaultItem,
  type VaultEntryKind,
  type VaultSourceType,
} from "../../data/personalVaultStore.ts";
import { db } from "../../db/index.ts";
import {
  aiVaultProposals,
  customKbEntries,
  personalVaultItems,
} from "../../db/schema.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

function rowToVaultItem(row: typeof personalVaultItems.$inferSelect): PersonalVaultItem {
  return annotateVaultItemWithDiff({
    id: row.clientItemId,
    serverId: row.id,
    title: row.title,
    entryKind: (row.entryKind as VaultEntryKind) || "project_note",
    moduleCode: row.moduleCode || "M1",
    tags: Array.isArray(row.tagsJson) ? row.tagsJson : [],
    wikilinks: Array.isArray(row.wikilinksJson) ? row.wikilinksJson : [],
    personalNotes: row.personalNotes || "",
    personalQuestions: row.personalQuestions || "",
    sourceType: (row.sourceType as VaultSourceType) || "manual",
    sourceId: row.sourceId || "",
    sourceTitle: row.sourceTitle || "",
    sourceUrl: row.sourceUrl || "",
    sourceVersion: row.sourceVersion || "v1.0",
    sourceSnapshot: row.sourceSnapshot || "",
    archived: Boolean(row.archived),
    syncState: "synced",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

const migratedLegacyUsers = new Set<number>();

export async function migrateLegacyCustomKbEntriesForUser(userId: number): Promise<void> {
  if (migratedLegacyUsers.has(userId)) return;
  const [legacyRows, existingVaultRows] = await Promise.all([
    db.select().from(customKbEntries).where(eq(customKbEntries.userId, userId)),
    db
      .select({ clientItemId: personalVaultItems.clientItemId })
      .from(personalVaultItems)
      .where(eq(personalVaultItems.userId, userId)),
  ]);

  if (legacyRows.length === 0) {
    migratedLegacyUsers.add(userId);
    return;
  }
  const existingSet = new Set(existingVaultRows.map((r) => r.clientItemId));

  for (const row of legacyRows) {
    const converted = convertLegacyCustomKbToVaultItem({
      id: row.clientEntryId,
      title: row.title,
      moduleCode: row.moduleCode as never,
      category: row.category as never,
      scope: row.scope,
      content: row.content,
      cautionNote: row.cautionNote,
      updatedAt: row.updatedAt || new Date().toISOString(),
    });
    if (existingSet.has(converted.id)) continue;

    await db
      .insert(personalVaultItems)
      .values({
        clientItemId: converted.id,
        userId,
        title: converted.title,
        entryKind: converted.entryKind,
        moduleCode: converted.moduleCode,
        tagsJson: converted.tags,
        wikilinksJson: converted.wikilinks,
        personalNotes: converted.personalNotes,
        personalQuestions: converted.personalQuestions,
        sourceType: converted.sourceType,
        sourceId: converted.sourceId,
        sourceTitle: converted.sourceTitle,
        sourceUrl: converted.sourceUrl,
        sourceVersion: converted.sourceVersion,
        sourceSnapshot: converted.sourceSnapshot,
        archived: false,
      })
      .onConflictDoNothing();
    existingSet.add(converted.id);
  }
  migratedLegacyUsers.add(userId);
}

export async function listUserVaultItems(userId: number): Promise<PersonalVaultItem[]> {
  await migrateLegacyCustomKbEntriesForUser(userId);
  const rows = await db
    .select()
    .from(personalVaultItems)
    .where(eq(personalVaultItems.userId, userId))
    .orderBy(desc(personalVaultItems.updatedAt));
  return rows.map(rowToVaultItem);
}

export async function upsertUserVaultItem(
  userId: number,
  input: {
    clientItemId?: string;
    title: string;
    entryKind?: VaultEntryKind;
    moduleCode?: string;
    tags?: string[];
    personalNotes?: string;
    personalQuestions?: string;
    sourceType?: VaultSourceType;
    sourceId?: string;
    sourceTitle?: string;
    sourceUrl?: string;
    sourceVersion?: string;
    sourceSnapshot?: string;
    archived?: boolean;
  }
): Promise<PersonalVaultItem> {
  const clientItemId = (input.clientItemId || createVaultClientId("vault")).slice(0, 120);
  const personalNotes = input.personalNotes ?? "";
  const personalQuestions = input.personalQuestions ?? "";
  const wikilinks = extractWikilinks(`${personalNotes}\n${personalQuestions}`);
  const tags = Array.from(
    new Set((input.tags || []).map((t) => t.trim()).filter(Boolean))
  ).slice(0, 16);

  const [row] = await db
    .insert(personalVaultItems)
    .values({
      clientItemId,
      userId,
      title: input.title.trim().slice(0, 160),
      entryKind: input.entryKind || "project_note",
      moduleCode: (input.moduleCode || "M1").slice(0, 32),
      tagsJson: tags,
      wikilinksJson: wikilinks,
      personalNotes,
      personalQuestions,
      sourceType: input.sourceType || "manual",
      sourceId: (input.sourceId || "").slice(0, 160),
      sourceTitle: (input.sourceTitle || "").slice(0, 200),
      sourceUrl: (input.sourceUrl || "").slice(0, 300),
      sourceVersion: (input.sourceVersion || "v1.0").slice(0, 40),
      sourceSnapshot: input.sourceSnapshot || "",
      archived: Boolean(input.archived),
    })
    .onConflictDoUpdate({
      target: [personalVaultItems.userId, personalVaultItems.clientItemId],
      set: {
        title: input.title.trim().slice(0, 160),
        ...(input.entryKind ? { entryKind: input.entryKind } : {}),
        ...(input.moduleCode ? { moduleCode: input.moduleCode.slice(0, 32) } : {}),
        ...(input.tags ? { tagsJson: tags } : {}),
        wikilinksJson: wikilinks,
        ...(input.personalNotes !== undefined ? { personalNotes } : {}),
        ...(input.personalQuestions !== undefined ? { personalQuestions } : {}),
        ...(input.sourceSnapshot !== undefined ? { sourceSnapshot: input.sourceSnapshot } : {}),
        ...(input.sourceVersion !== undefined ? { sourceVersion: input.sourceVersion.slice(0, 40) } : {}),
        ...(input.archived !== undefined ? { archived: input.archived } : {}),
        updatedAt: new Date(),
      },
    })
    .returning();

  return rowToVaultItem(row);
}

export async function updateUserVaultItem(
  userId: number,
  clientItemId: string,
  patch: {
    title?: string;
    entryKind?: VaultEntryKind;
    moduleCode?: string;
    tags?: string[];
    personalNotes?: string;
    personalQuestions?: string;
    archived?: boolean;
  }
): Promise<PersonalVaultItem | null> {
  const existing = await db
    .select()
    .from(personalVaultItems)
    .where(
      and(
        eq(personalVaultItems.userId, userId),
        eq(personalVaultItems.clientItemId, clientItemId)
      )
    )
    .limit(1);

  if (existing.length === 0) return null;
  const cur = existing[0];

  const nextNotes = patch.personalNotes !== undefined ? patch.personalNotes : cur.personalNotes;
  const nextQuestions =
    patch.personalQuestions !== undefined ? patch.personalQuestions : cur.personalQuestions;
  const nextWikilinks = extractWikilinks(`${nextNotes}\n${nextQuestions}`);
  const nextTags =
    patch.tags !== undefined
      ? Array.from(new Set(patch.tags.map((t) => t.trim()).filter(Boolean))).slice(0, 16)
      : cur.tagsJson;

  const [updated] = await db
    .update(personalVaultItems)
    .set({
      ...(patch.title !== undefined ? { title: patch.title.trim().slice(0, 160) } : {}),
      ...(patch.entryKind !== undefined ? { entryKind: patch.entryKind } : {}),
      ...(patch.moduleCode !== undefined ? { moduleCode: patch.moduleCode.slice(0, 32) } : {}),
      tagsJson: nextTags,
      wikilinksJson: nextWikilinks,
      personalNotes: nextNotes,
      personalQuestions: nextQuestions,
      ...(patch.archived !== undefined ? { archived: patch.archived } : {}),
      updatedAt: new Date(),
    })
    .where(eq(personalVaultItems.id, cur.id))
    .returning();

  return updated ? rowToVaultItem(updated) : null;
}

export async function deleteUserVaultItem(
  userId: number,
  clientItemId: string
): Promise<boolean> {
  const deleted = await db
    .delete(personalVaultItems)
    .where(
      and(
        eq(personalVaultItems.userId, userId),
        eq(personalVaultItems.clientItemId, clientItemId)
      )
    )
    .returning();
  return deleted.length > 0;
}

export async function resolveVaultSourceUpdate(input: {
  userId: number;
  clientItemId: string;
  action: "snapshot_only" | "append_to_notes";
}): Promise<PersonalVaultItem | null> {
  const existing = await db
    .select()
    .from(personalVaultItems)
    .where(
      and(
        eq(personalVaultItems.userId, input.userId),
        eq(personalVaultItems.clientItemId, input.clientItemId)
      )
    )
    .limit(1);

  if (existing.length === 0) return null;
  const cur = existing[0];
  const latest = resolveLatestSourceInfo(
    cur.sourceType as VaultSourceType,
    cur.sourceId
  );
  if (!latest) return rowToVaultItem(cur);

  let nextPersonalNotes = cur.personalNotes;
  if (input.action === "append_to_notes") {
    const appendBlock = [
      ``,
      `---`,
      `[原文更新要点 · ${latest.version}]`,
      ...(latest.changelog.length > 0 ? latest.changelog : [latest.snapshot.slice(0, 260)]),
    ].join("\n");
    nextPersonalNotes = `${cur.personalNotes}${appendBlock}`.trim();
  }

  // Strictly preserve existing personalNotes / personalQuestions on snapshot_only
  const [updated] = await db
    .update(personalVaultItems)
    .set({
      sourceVersion: latest.version,
      sourceTitle: latest.title,
      sourceSnapshot: latest.snapshot,
      personalNotes: nextPersonalNotes,
      wikilinksJson: extractWikilinks(`${nextPersonalNotes}\n${cur.personalQuestions}`),
      updatedAt: new Date(),
    })
    .where(eq(personalVaultItems.id, cur.id))
    .returning();

  return updated ? rowToVaultItem(updated) : null;
}

export async function batchImportUserVaultItems(
  userId: number,
  items: Array<{
    id?: string;
    title: string;
    entryKind?: VaultEntryKind;
    moduleCode?: string;
    tags?: string[];
    personalNotes?: string;
    personalQuestions?: string;
    sourceType?: VaultSourceType;
    sourceId?: string;
    sourceTitle?: string;
    sourceUrl?: string;
    sourceVersion?: string;
    sourceSnapshot?: string;
  }>
): Promise<PersonalVaultItem[]> {
  const results: PersonalVaultItem[] = [];
  for (const item of items.slice(0, 100)) {
    if (!item.title || !item.title.trim()) continue;
    const saved = await upsertUserVaultItem(userId, {
      clientItemId: item.id,
      title: item.title,
      entryKind: item.entryKind,
      moduleCode: item.moduleCode,
      tags: item.tags,
      personalNotes: item.personalNotes,
      personalQuestions: item.personalQuestions,
      sourceType: item.sourceType,
      sourceId: item.sourceId,
      sourceTitle: item.sourceTitle,
      sourceUrl: item.sourceUrl,
      sourceVersion: item.sourceVersion,
      sourceSnapshot: item.sourceSnapshot,
    });
    results.push(saved);
  }
  return results;
}

export async function exportUserVaultBundle(
  userId: number,
  format: "markdown" | "json"
): Promise<{ contentType: string; filename: string; body: string }> {
  const items = await listUserVaultItems(userId);
  if (format === "json") {
    return {
      contentType: "application/json; charset=utf-8",
      filename: "my-personal-knowledge-vault.json",
      body: JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          schemaVersion: "aicoding-vault-v1",
          itemCount: items.length,
          items,
        },
        null,
        2
      ),
    };
  }
  return {
    contentType: "text/markdown; charset=utf-8",
    filename: "my-personal-knowledge-vault.md",
    body: buildVaultMarkdownBundle(items),
  };
}

// ============================================================
// Preview-Before-Apply AI Vault Organizer (Proposals + Undo)
// ============================================================

export async function listUserVaultProposals(userId: number) {
  return db
    .select()
    .from(aiVaultProposals)
    .where(eq(aiVaultProposals.userId, userId))
    .orderBy(desc(aiVaultProposals.createdAt))
    .limit(30);
}

export async function generateVaultOrganizerProposals(input: {
  userId: number;
  dailyLimitOverride?: number;
  targetClientItemId?: string;
  mode?: "single" | "batch";
}): Promise<{
  proposals: Array<typeof aiVaultProposals.$inferSelect>;
  usedAiModel: boolean;
  unavailableReason?: string;
}> {
  const allItems = await listUserVaultItems(input.userId);
  const items = allItems.filter((i) => !i.archived);
  if (items.length === 0) {
    return {
      proposals: [],
      usedAiModel: false,
      unavailableReason: "「我的知识库」目前为空，请先保存文章摘录或新建个人笔记后再生成梳理建议。",
    };
  }

  let targets: PersonalVaultItem[] = [];
  if (input.mode === "batch") {
    const candidates = items.filter(
      (i) =>
        i.tags.length === 0 ||
        i.wikilinks.length === 0 ||
        i.personalQuestions.trim().length > 0
    );
    targets = (candidates.length > 0 ? candidates : items).slice(0, 3);
  } else {
    const chosen =
      (input.targetClientItemId
        ? items.find((i) => i.id === input.targetClientItemId)
        : undefined) ?? items[0];
    targets = [chosen];
  }

  let usedAiModel = false;
  let unavailableReason: string | undefined;
  const createdList: Array<typeof aiVaultProposals.$inferSelect> = [];

  for (const targetItem of targets) {
    let proposalTitle = `为「${targetItem.title.slice(0, 28)}」补充结构化标签与关联`;
    let rationale =
      "梳理个人笔记与课程模块之间的关键词关联，保持原文快照不动，仅在您预览确认后写入。";
    let suggestedTags = Array.from(
      new Set([targetItem.moduleCode || "M1", targetItem.entryKind, "待复盘"])
    ).filter(Boolean);
    const peerItem = items.find((i) => i.id !== targetItem.id);
    let suggestedWikilink = peerItem ? peerItem.title.slice(0, 32) : "M1 边界规范";
    let suggestedSummaryAppend = "";

    if (process.env.GEMINI_API_KEY) {
      const peerTitles = items
        .filter((i) => i.id !== targetItem.id)
        .slice(0, 5)
        .map((i) => `「${i.title}」(${i.moduleCode})`)
        .join("、");

      const aiRes = await checkAndRunGuardedAiCall({
        userId: input.userId,
        endpoint: "/api/kb/synthesize",
        prompt: `请针对学员的以下笔记提出一条「标签与双向链接」梳理建议，返回 JSON（字段：title, rationale, suggestedTags: string[], suggestedWikilink: string, suggestedSummaryAppend: string）：\n目标笔记：id=${targetItem.id} 标题=${targetItem.title} 模块=${targetItem.moduleCode} 标签=${targetItem.tags.join(",")} 笔记=${targetItem.personalNotes.slice(0, 240)} 疑问=${targetItem.personalQuestions.slice(0, 120)}\n库内其他笔记：${peerTitles || "无"}`,
        systemInstruction:
          "你只能整理学习者已有笔记，不得编造外部课程事实；严格输出合法 JSON 对象，不加额外解释文字。",
        onEmptyFallbackError: "未配置 GEMINI_API_KEY",
        dailyLimitOverride: input.dailyLimitOverride,
      });

      if (aiRes.ok && aiRes.text.trim()) {
        try {
          const cleaned = aiRes.text.replace(/```json|```/g, "").trim();
          const parsed = JSON.parse(cleaned) as {
            title?: string;
            rationale?: string;
            suggestedTags?: string[];
            suggestedWikilink?: string;
            suggestedSummaryAppend?: string;
          };
          usedAiModel = true;
          if (parsed.title) proposalTitle = parsed.title.slice(0, 120);
          if (parsed.rationale) rationale = parsed.rationale.slice(0, 300);
          if (Array.isArray(parsed.suggestedTags) && parsed.suggestedTags.length > 0) {
            suggestedTags = parsed.suggestedTags.map((t) => String(t).slice(0, 24)).slice(0, 6);
          }
          if (parsed.suggestedWikilink) {
            suggestedWikilink = String(parsed.suggestedWikilink).slice(0, 48);
          }
          if (parsed.suggestedSummaryAppend) {
            suggestedSummaryAppend = String(parsed.suggestedSummaryAppend).slice(0, 260);
          }
        } catch {
          unavailableReason = "AI 输出结构化 JSON 解析失败，已保留规则层链接预览供您手动确认。";
        }
      } else if (!aiRes.ok) {
        unavailableReason = aiRes.error || "当前 AI 梳理模型不可用或今日配额已达上限。";
      }
    } else {
      unavailableReason =
        "服务端暂未配置 AI 模型密钥，以下为基于您现有标题与模块的本地结构化关联建议（非 AI 模型生成）。";
    }

    const [created] = await db
      .insert(aiVaultProposals)
      .values({
        userId: input.userId,
        proposalType: "tag_suggestion",
        targetClientItemId: targetItem.id,
        title: proposalTitle,
        rationale,
        previewPayloadJson: {
          suggestedTags,
          suggestedWikilink,
          ...(suggestedSummaryAppend ? { suggestedSummaryAppend } : {}),
        },
        status: "pending",
      })
      .returning();
    if (created) createdList.push(created);
  }

  return {
    proposals: createdList,
    usedAiModel,
    unavailableReason,
  };
}

export async function dismissVaultProposal(
  userId: number,
  proposalId: number
): Promise<typeof aiVaultProposals.$inferSelect | null> {
  const [updated] = await db
    .update(aiVaultProposals)
    .set({
      status: "dismissed",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(aiVaultProposals.id, proposalId),
        eq(aiVaultProposals.userId, userId),
        eq(aiVaultProposals.status, "pending")
      )
    )
    .returning();
  return updated ?? null;
}

export async function applyVaultProposal(
  userId: number,
  proposalId: number
): Promise<{ proposal: typeof aiVaultProposals.$inferSelect; item: PersonalVaultItem } | null> {
  const [proposal] = await db
    .select()
    .from(aiVaultProposals)
    .where(and(eq(aiVaultProposals.id, proposalId), eq(aiVaultProposals.userId, userId)))
    .limit(1);
  if (!proposal || proposal.status !== "pending") return null;

  const [itemRow] = await db
    .select()
    .from(personalVaultItems)
    .where(
      and(
        eq(personalVaultItems.userId, userId),
        eq(personalVaultItems.clientItemId, proposal.targetClientItemId)
      )
    )
    .limit(1);
  if (!itemRow) return null;

  const previousSnapshot = {
    tags: itemRow.tagsJson || [],
    personalNotes: itemRow.personalNotes || "",
  };

  const payload = proposal.previewPayloadJson || {};
  const nextTags = Array.from(
    new Set([...(itemRow.tagsJson || []), ...(payload.suggestedTags || [])])
  ).slice(0, 16);
  const additions: string[] = [];
  if (payload.suggestedWikilink && !itemRow.personalNotes.includes(`[[${payload.suggestedWikilink}]]`)) {
    additions.push(`关联概念：[[${payload.suggestedWikilink}]]`);
  }
  if (payload.suggestedSummaryAppend) {
    additions.push(payload.suggestedSummaryAppend);
  }
  const nextNotes =
    additions.length > 0
      ? `${itemRow.personalNotes}\n\n${additions.join("\n")}`.trim()
      : itemRow.personalNotes;

  const [updatedItem] = await db
    .update(personalVaultItems)
    .set({
      tagsJson: nextTags,
      personalNotes: nextNotes,
      wikilinksJson: extractWikilinks(`${nextNotes}\n${itemRow.personalQuestions}`),
      updatedAt: new Date(),
    })
    .where(eq(personalVaultItems.id, itemRow.id))
    .returning();

  const [updatedProposal] = await db
    .update(aiVaultProposals)
    .set({
      previousSnapshotJson: previousSnapshot,
      status: "applied",
      updatedAt: new Date(),
    })
    .where(eq(aiVaultProposals.id, proposal.id))
    .returning();

  return {
    proposal: updatedProposal,
    item: rowToVaultItem(updatedItem),
  };
}

export async function revertVaultProposal(
  userId: number,
  proposalId: number
): Promise<{ proposal: typeof aiVaultProposals.$inferSelect; item: PersonalVaultItem } | null> {
  const [proposal] = await db
    .select()
    .from(aiVaultProposals)
    .where(and(eq(aiVaultProposals.id, proposalId), eq(aiVaultProposals.userId, userId)))
    .limit(1);
  if (!proposal || proposal.status !== "applied" || !proposal.previousSnapshotJson) {
    return null;
  }

  const [itemRow] = await db
    .select()
    .from(personalVaultItems)
    .where(
      and(
        eq(personalVaultItems.userId, userId),
        eq(personalVaultItems.clientItemId, proposal.targetClientItemId)
      )
    )
    .limit(1);
  if (!itemRow) return null;

  const prev = proposal.previousSnapshotJson;
  const [revertedItem] = await db
    .update(personalVaultItems)
    .set({
      tagsJson: prev.tags || [],
      personalNotes: prev.personalNotes || "",
      wikilinksJson: extractWikilinks(`${prev.personalNotes || ""}\n${itemRow.personalQuestions}`),
      updatedAt: new Date(),
    })
    .where(eq(personalVaultItems.id, itemRow.id))
    .returning();

  const [revertedProposal] = await db
    .update(aiVaultProposals)
    .set({
      status: "reverted",
      updatedAt: new Date(),
    })
    .where(eq(aiVaultProposals.id, proposal.id))
    .returning();

  return {
    proposal: revertedProposal,
    item: rowToVaultItem(revertedItem),
  };
}

export async function getTeacherKbUsageStats(): Promise<
  Record<string, { saveCount: number; questionCount: number }>
> {
  const rows = await db
    .select({
      sourceId: personalVaultItems.sourceId,
      personalQuestions: personalVaultItems.personalQuestions,
    })
    .from(personalVaultItems)
    .where(
      and(
        eq(personalVaultItems.sourceType, "teacher_kb"),
        eq(personalVaultItems.archived, false)
      )
    );

  const stats: Record<string, { saveCount: number; questionCount: number }> = {};
  for (const row of rows) {
    if (!row.sourceId) continue;
    if (!stats[row.sourceId]) {
      stats[row.sourceId] = { saveCount: 0, questionCount: 0 };
    }
    stats[row.sourceId].saveCount += 1;
    if (row.personalQuestions && row.personalQuestions.trim().length > 0) {
      stats[row.sourceId].questionCount += 1;
    }
  }
  return stats;
}
