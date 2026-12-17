import {
  annotateVaultItemWithDiff,
  createVaultClientId,
  extractWikilinks,
  loadLocalPersonalVault,
  mergeServerVaultWithLocal,
  upsertLocalVaultItem,
  type PersonalVaultItem,
  type VaultEntryKind,
  type VaultSourceType,
} from "@/data/personalVaultStore";
import {
  importPersonalVaultItemsApi,
  patchPersonalVaultItemApi,
  upsertPersonalVaultItemApi,
} from "@/lib/apiClient";

export const VAULT_UPDATED_EVENT = "app:vault-updated";

export function emitVaultUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(VAULT_UPDATED_EVENT));
  }
}

export function findExistingVaultItem(
  sourceType: VaultSourceType,
  sourceId: string
): PersonalVaultItem | null {
  if (!sourceId || sourceType === "manual") return null;
  const items = loadLocalPersonalVault();
  return (
    items.find(
      (item) =>
        !item.archived &&
        item.sourceType === sourceType &&
        item.sourceId === sourceId
    ) ?? null
  );
}

export interface SaveVaultReferenceInput {
  id?: string;
  idPrefix?: string;
  title: string;
  entryKind: VaultEntryKind;
  moduleCode: string;
  tags: string[];
  personalNotes?: string;
  personalQuestions?: string;
  sourceType: VaultSourceType;
  sourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceVersion: string;
  sourceSnapshot: string;
}

export interface SaveVaultReferenceResult {
  status: "created" | "already_exists";
  item: PersonalVaultItem;
  synced: boolean;
}

/**
 * Unified entry point for saving any reference or note into the learner's
 * personal knowledge vault. Deduplicates by (sourceType, sourceId), keeps
 * local-first storage in sync, and notifies other views via VAULT_UPDATED_EVENT.
 */
export async function saveVaultReference(
  input: SaveVaultReferenceInput,
  options?: {
    isSignedIn?: boolean;
    allowDuplicate?: boolean;
  }
): Promise<SaveVaultReferenceResult> {
  if (!options?.allowDuplicate && input.sourceId && input.sourceType !== "manual") {
    const existing = findExistingVaultItem(input.sourceType, input.sourceId);
    if (existing) {
      return {
        status: "already_exists",
        item: existing,
        synced: existing.syncState === "synced",
      };
    }
  }

  const now = new Date().toISOString();
  const clientId = input.id || createVaultClientId(input.idPrefix || "vault");
  const personalNotes = input.personalNotes ?? "";
  const personalQuestions = input.personalQuestions ?? "";

  const localItem: PersonalVaultItem = annotateVaultItemWithDiff({
    id: clientId,
    title: input.title,
    entryKind: input.entryKind,
    moduleCode: input.moduleCode || "M1",
    tags: input.tags,
    wikilinks: extractWikilinks(`${personalNotes}\n${personalQuestions}`),
    personalNotes,
    personalQuestions,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    sourceTitle: input.sourceTitle,
    sourceUrl: input.sourceUrl,
    sourceVersion: input.sourceVersion || "v1.0",
    sourceSnapshot: input.sourceSnapshot,
    archived: false,
    syncState: "local_only",
    createdAt: now,
    updatedAt: now,
  });

  upsertLocalVaultItem(localItem);
  emitVaultUpdated();

  if (!options?.isSignedIn) {
    return { status: "created", item: localItem, synced: false };
  }

  try {
    const res = await upsertPersonalVaultItemApi({
      id: localItem.id,
      title: localItem.title,
      entryKind: localItem.entryKind,
      moduleCode: localItem.moduleCode,
      tags: localItem.tags,
      personalNotes: localItem.personalNotes,
      personalQuestions: localItem.personalQuestions,
      sourceType: localItem.sourceType,
      sourceId: localItem.sourceId,
      sourceTitle: localItem.sourceTitle,
      sourceUrl: localItem.sourceUrl,
      sourceVersion: localItem.sourceVersion,
      sourceSnapshot: localItem.sourceSnapshot,
    });
    const syncedItem = annotateVaultItemWithDiff({
      ...res.item,
      syncState: "synced",
    });
    upsertLocalVaultItem(syncedItem);
    emitVaultUpdated();
    return { status: "created", item: syncedItem, synced: true };
  } catch {
    return { status: "created", item: localItem, synced: false };
  }
}

export async function updateVaultItemQuickNote(
  clientItemId: string,
  patch: {
    personalNotes?: string;
    personalQuestions?: string;
    tags?: string[];
  },
  isSignedIn?: boolean
): Promise<PersonalVaultItem | null> {
  const items = loadLocalPersonalVault();
  const target = items.find((i) => i.id === clientItemId);
  if (!target) return null;

  const nextNotes =
    patch.personalNotes !== undefined ? patch.personalNotes : target.personalNotes;
  const nextQuestions =
    patch.personalQuestions !== undefined
      ? patch.personalQuestions
      : target.personalQuestions;
  const nextTags = patch.tags !== undefined ? patch.tags : target.tags;

  const updatedLocal = annotateVaultItemWithDiff({
    ...target,
    personalNotes: nextNotes,
    personalQuestions: nextQuestions,
    tags: nextTags,
    wikilinks: extractWikilinks(`${nextNotes}\n${nextQuestions}`),
    updatedAt: new Date().toISOString(),
  });
  upsertLocalVaultItem(updatedLocal);
  emitVaultUpdated();

  if (!isSignedIn) return updatedLocal;

  try {
    const res = await patchPersonalVaultItemApi(clientItemId, {
      personalNotes: nextNotes,
      personalQuestions: nextQuestions,
      tags: nextTags,
    }).catch(async () =>
      upsertPersonalVaultItemApi({
        id: updatedLocal.id,
        title: updatedLocal.title,
        entryKind: updatedLocal.entryKind,
        moduleCode: updatedLocal.moduleCode,
        tags: updatedLocal.tags,
        personalNotes: updatedLocal.personalNotes,
        personalQuestions: updatedLocal.personalQuestions,
        sourceType: updatedLocal.sourceType,
        sourceId: updatedLocal.sourceId,
        sourceTitle: updatedLocal.sourceTitle,
        sourceUrl: updatedLocal.sourceUrl,
        sourceVersion: updatedLocal.sourceVersion,
        sourceSnapshot: updatedLocal.sourceSnapshot,
      })
    );
    const syncedItem = annotateVaultItemWithDiff({
      ...res.item,
      syncState: "synced",
    });
    upsertLocalVaultItem(syncedItem);
    emitVaultUpdated();
    return syncedItem;
  } catch {
    return updatedLocal;
  }
}

let syncInFlight: Promise<number> | null = null;

/**
 * Push all local-only (offline / pre-login) vault items to the cloud in a batch.
 * Safe to call repeatedly; concurrent calls share the same promise.
 */
export async function syncPendingLocalVaultItems(): Promise<number> {
  if (syncInFlight) return syncInFlight;
  syncInFlight = (async () => {
    const localItems = loadLocalPersonalVault();
    const pending = localItems.filter(
      (item) => !item.archived && item.syncState === "local_only"
    );
    if (pending.length === 0) return 0;
    try {
      const res = await importPersonalVaultItemsApi(pending);
      mergeServerVaultWithLocal(res.items);
      emitVaultUpdated();
      return res.importedCount;
    } catch {
      return 0;
    } finally {
      syncInFlight = null;
    }
  })();
  return syncInFlight;
}
