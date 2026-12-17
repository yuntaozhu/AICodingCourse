/**
 * Workspace repository — learner cloud state (unit progress, KB entries) and project workspaces.
 * Thin adapter over `@/lib/apiClient`; reads are deduped/cached briefly, writes invalidate.
 */
import {
  createProjectWorkspaceApi,
  deleteCustomKbEntry,
  fetchProjectArchiveApi,
  fetchProjectTemplatesApi,
  fetchProjectWorkspacesApi,
  fetchWorkspaceCloudState,
  importLegacyWorkspace,
  saveCustomKbEntry,
  saveWorkspaceUnitProgress,
  updateProjectWorkspaceApi,
} from "@/lib/apiClient";
import { createMemoCache } from "./cache";

const cache = createMemoCache(15_000);

export interface WorkspaceRepository {
  getCloudState(options?: { force?: boolean }): ReturnType<typeof fetchWorkspaceCloudState>;
  saveUnitProgress(
    payload: Parameters<typeof saveWorkspaceUnitProgress>[0]
  ): ReturnType<typeof saveWorkspaceUnitProgress>;
  importLegacy(
    payload: Parameters<typeof importLegacyWorkspace>[0]
  ): ReturnType<typeof importLegacyWorkspace>;
  saveKbEntry(payload: Parameters<typeof saveCustomKbEntry>[0]): ReturnType<typeof saveCustomKbEntry>;
  deleteKbEntry(clientEntryId: string): ReturnType<typeof deleteCustomKbEntry>;

  listProjectTemplates(): ReturnType<typeof fetchProjectTemplatesApi>;
  listProjectWorkspaces(options?: { force?: boolean }): ReturnType<typeof fetchProjectWorkspacesApi>;
  createProjectWorkspace(
    payload: Parameters<typeof createProjectWorkspaceApi>[0]
  ): ReturnType<typeof createProjectWorkspaceApi>;
  updateProjectWorkspace(
    workspaceId: number,
    payload: Parameters<typeof updateProjectWorkspaceApi>[1]
  ): ReturnType<typeof updateProjectWorkspaceApi>;
  getProjectArchive(workspaceId: number): ReturnType<typeof fetchProjectArchiveApi>;

  invalidate(prefix?: string): void;
}

export const workspaceRepository: WorkspaceRepository = {
  getCloudState: (options) => {
    if (options?.force) cache.invalidate("cloud-state");
    return cache.get("cloud-state", () => fetchWorkspaceCloudState());
  },
  saveUnitProgress: async (payload) => {
    const result = await saveWorkspaceUnitProgress(payload);
    cache.invalidate("cloud-state");
    return result;
  },
  importLegacy: async (payload) => {
    const result = await importLegacyWorkspace(payload);
    cache.invalidate("cloud-state");
    return result;
  },
  saveKbEntry: async (payload) => {
    const result = await saveCustomKbEntry(payload);
    cache.invalidate("cloud-state");
    return result;
  },
  deleteKbEntry: async (clientEntryId) => {
    const result = await deleteCustomKbEntry(clientEntryId);
    cache.invalidate("cloud-state");
    return result;
  },

  listProjectTemplates: () => cache.get("project-templates", () => fetchProjectTemplatesApi(), 5 * 60_000),
  listProjectWorkspaces: (options) => {
    if (options?.force) cache.invalidate("project-workspaces");
    return cache.get("project-workspaces", () => fetchProjectWorkspacesApi());
  },
  createProjectWorkspace: async (payload) => {
    const result = await createProjectWorkspaceApi(payload);
    cache.invalidate("project-workspaces");
    return result;
  },
  updateProjectWorkspace: async (workspaceId, payload) => {
    const result = await updateProjectWorkspaceApi(workspaceId, payload);
    cache.invalidate("project-workspaces");
    return result;
  },
  getProjectArchive: (workspaceId) => fetchProjectArchiveApi(workspaceId),

  invalidate: (prefix) => cache.invalidate(prefix),
};
