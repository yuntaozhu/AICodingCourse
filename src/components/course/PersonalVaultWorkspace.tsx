import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowRight,
  BookMarked,
  Bot,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FilePlus2,
  FolderSync,
  GitCompare,
  Globe,
  Link2,
  PenLine,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import CanvasConvoVaultView from "@/components/course/CanvasConvoVaultView";
import VaultClipUrlModal from "@/components/course/VaultClipUrlModal";
import VaultIndexQueryModal from "@/components/course/VaultIndexQueryModal";
import VaultKbLintPanel from "@/components/course/VaultKbLintPanel";
import VaultKnowledgeGraph from "@/components/course/VaultKnowledgeGraph";
import VaultCourseOntologyPanel from "@/components/ontology/VaultCourseOntologyPanel";
import { lintPersonalVault } from "@/data/kbLint";
import { buildZipBytes } from "@/data/zipBuilder";
import { useAuth } from "@/context/authContextCore";
import { openSafeExternalUrl, safeMarkdownUrlTransform } from "@/lib/safeMarkdownUrl";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";
import NativeDialog from "@/shared/ui/NativeDialog";
import {
  annotateVaultItemWithDiff,
  buildKarpathyVaultBundle,
  buildVaultAgentRulesMarkdown,
  buildVaultMarkdownBundle,
  createVaultClientId,
  extractWikilinks,
  formatVaultItemToObsidianMarkdown,
  loadLocalPersonalVault,
  mergeServerVaultWithLocal,
  parseImportedVaultFile,
  saveLocalPersonalVault,
  upsertLocalVaultItem,
  VAULT_ENTRY_KIND_LABELS,
  VAULT_SOURCE_TYPE_LABELS,
  type DynamicKbAdditionRef,
  type PersonalVaultItem,
  type VaultEntryKind,
  type VaultSourceType,
} from "@/data/personalVaultStore";
import {
  applyVaultProposalApi,
  deletePersonalVaultItemApi,
  dismissVaultProposalApi,
  fetchApprovedKbAdditionsApi,
  fetchPersonalVaultItemsApi,
  fetchVaultProposalsApi,
  generateVaultProposalsApi,
  importPersonalVaultItemsApi,
  patchPersonalVaultItemApi,
  resolveVaultSourceUpdateApi,
  revertVaultProposalApi,
  upsertPersonalVaultItemApi,
  type AiVaultProposalRecord,
} from "@/lib/apiClient";
import {
  emitVaultUpdated,
  syncPendingLocalVaultItems,
  updateVaultItemQuickNote,
} from "@/lib/vaultClipClient";

const VAULT_VIEW_MODE_STORAGE_KEY = "aicoding_vault_view_mode_v1";
const VAULT_SOLVED_COUNT_STORAGE_KEY = "aicoding_vault_solved_count_v1";

interface PersonalVaultWorkspaceProps {
  initialItemId?: string | null;
  onOpenModule?: (moduleId: string, unitId?: string) => void;
  onOpenKnowledgeBase?: (moduleCode?: string, entryId?: string) => void;
  onOpenProjectHub?: (
    tab: "workspace" | "custom" | "eval" | "tutor" | "exam",
    moduleId?: string
  ) => void;
  onOpenBilling?: () => void;
  onVaultItemsChanged?: (items: PersonalVaultItem[]) => void;
}

const MODULE_OPTIONS = [
  "M1",
  "M2",
  "M3",
  "M4",
  "M5",
  "M6",
  "M7",
  "M8",
  "M9",
  "M10",
  "M11",
  "M12",
  "M13-Eng",
  "General",
];

function triggerDownload(filename: string, content: string, mimeType: string) {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    void navigator.clipboard?.writeText(content);
  }
}

export default function PersonalVaultWorkspace({
  initialItemId,
  onOpenModule,
  onOpenKnowledgeBase,
  onOpenProjectHub,
  onOpenBilling,
  onVaultItemsChanged,
}: PersonalVaultWorkspaceProps) {
  const { session } = useAuth();
  const { openModuleOrBilling } = useModuleAccessGate(onOpenBilling);
  const [items, setItems] = useState<PersonalVaultItem[]>(() => loadLocalPersonalVault());
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const local = loadLocalPersonalVault();
    if (initialItemId && local.some((i) => i.id === initialItemId)) {
      return initialItemId;
    }
    return local.find((i) => !i.archived)?.id ?? local[0]?.id ?? null;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<VaultSourceType | "all">("all");
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [onlyUpdates, setOnlyUpdates] = useState(false);

  // Editable draft for selected note
  const [draftTitle, setDraftTitle] = useState("");
  const [draftKind, setDraftKind] = useState<VaultEntryKind>("project_note");
  const [draftModuleCode, setDraftModuleCode] = useState("M1");
  const [draftTagsText, setDraftTagsText] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  const [draftQuestions, setDraftQuestions] = useState("");
  const [noteEditorTab, setNoteEditorTab] = useState<"write" | "preview">("write");
  const [wikilinkQuery, setWikilinkQuery] = useState<string | null>(null);
  const [solvedCount, setSolvedCount] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    return Number(window.localStorage.getItem(VAULT_SOLVED_COUNT_STORAGE_KEY) || "0") || 0;
  });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Source Diff Modal
  const [diffModalOpen, setDiffModalOpen] = useState(false);
  const [resolvingDiff, setResolvingDiff] = useState(false);

  // AI Vault Organizer Drawer (Preview-Before-Apply)
  const [clipModalOpen, setClipModalOpen] = useState(false);
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [vaultViewMode, setVaultViewMode] = useState<"editor" | "canvas" | "graph" | "lint" | "ontology">(() => {
    if (initialItemId) return "editor";
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(VAULT_VIEW_MODE_STORAGE_KEY);
      if (saved === "canvas" || saved === "editor" || saved === "graph" || saved === "lint" || saved === "ontology") {
        return saved;
      }
    }
    return "editor";
  });
  const [proposals, setProposals] = useState<AiVaultProposalRecord[]>([]);
  const [generatingProposals, setGeneratingProposals] = useState(false);
  const [proposalBanner, setProposalBanner] = useState<string | null>(null);
  const [applyingProposalId, setApplyingProposalId] = useState<number | null>(null);
  const [approvedAdditions, setApprovedAdditions] = useState<DynamicKbAdditionRef[]>([]);

  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void fetchApprovedKbAdditionsApi()
      .then((res) => {
        setApprovedAdditions(res.items);
        setItems((prev) =>
          prev.map((item) => annotateVaultItemWithDiff(item, res.items))
        );
      })
      .catch(() => {});
  }, []);

  const syncItems = useCallback(
    (nextItems: PersonalVaultItem[]) => {
      const annotated = nextItems.map((i) =>
        annotateVaultItemWithDiff(i, approvedAdditions)
      );
      setItems(annotated);
      saveLocalPersonalVault(annotated);
      onVaultItemsChanged?.(annotated);
      emitVaultUpdated();
      return annotated;
    },
    [onVaultItemsChanged, approvedAdditions]
  );

  const refreshCloudVault = useCallback(async () => {
    if (!session) return;
    try {
      const [vaultRes, propRes] = await Promise.all([
        fetchPersonalVaultItemsApi(),
        fetchVaultProposalsApi().catch(() => ({ ok: true as const, proposals: [] })),
      ]);
      const merged = mergeServerVaultWithLocal(vaultRes.items);
      setItems(merged);
      onVaultItemsChanged?.(merged);
      setProposals(propRes.proposals);
      if (!selectedId && merged[0]) {
        setSelectedId(merged[0].id);
      }
      if (merged.some((i) => !i.archived && i.syncState === "local_only")) {
        void syncPendingLocalVaultItems().then((syncedCount) => {
          if (syncedCount > 0) {
            const refreshed = loadLocalPersonalVault();
            setItems(refreshed);
            onVaultItemsChanged?.(refreshed);
          }
        });
      }
    } catch {
      // Keep local-first vault items seamlessly
    }
  }, [session, onVaultItemsChanged, selectedId]);

  useEffect(() => {
    if (!initialItemId) return;
    const local = loadLocalPersonalVault();
    const matched = local.find((i) => i.id === initialItemId);
    if (matched) {
      if (matched.archived) setShowArchived(true);
      setSelectedId(matched.id);
      setVaultViewMode("editor");
    }
  }, [initialItemId]);

  const switchViewMode = (mode: "editor" | "canvas" | "graph" | "lint" | "ontology") => {
    if (dirty && selectedItem) {
      void handleSaveSelected({ silent: true });
    }
    setVaultViewMode(mode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(VAULT_VIEW_MODE_STORAGE_KEY, mode);
    }
  };

  useEffect(() => {
    const local = loadLocalPersonalVault();
    setItems(local);
    onVaultItemsChanged?.(local);
    if (!selectedId && local[0]) {
      setSelectedId(local[0].id);
    }
    if (session) {
      void refreshCloudVault();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId]
  );

  useEffect(() => {
    if (!selectedItem) {
      setDraftTitle("");
      setDraftKind("project_note");
      setDraftModuleCode("M1");
      setDraftTagsText("");
      setDraftNotes("");
      setDraftQuestions("");
      setDirty(false);
      return;
    }
    setDraftTitle(selectedItem.title);
    setDraftKind(selectedItem.entryKind);
    setDraftModuleCode(selectedItem.moduleCode || "M1");
    setDraftTagsText(selectedItem.tags.join(", "));
    setDraftNotes(selectedItem.personalNotes);
    setDraftQuestions(selectedItem.personalQuestions);
    setDirty(false);
    setConfirmDeleteId(null);
  }, [selectedItem]);

  const updateCount = useMemo(
    () => items.filter((i) => !i.archived && i.hasSourceUpdate).length,
    [items]
  );

  const archivedCount = useMemo(
    () => items.filter((i) => i.archived).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (showArchived ? !item.archived : item.archived) return false;
      if (sourceFilter !== "all" && item.sourceType !== sourceFilter) return false;
      if (moduleFilter !== "all" && item.moduleCode !== moduleFilter) return false;
      if (onlyUpdates && !item.hasSourceUpdate) return false;
      if (q) {
        const hay = `${item.title} ${item.personalNotes} ${item.personalQuestions} ${item.tags.join(
          " "
        )} ${item.sourceTitle} ${item.moduleCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQuery, sourceFilter, moduleFilter, showArchived, onlyUpdates]);

  const handleCreateBlankNote = async (presetTitle?: string, presetModuleCode?: string, presetNotes?: string) => {
    const now = new Date().toISOString();
    const id = createVaultClientId("vault");
    const newItem: PersonalVaultItem = annotateVaultItemWithDiff({
      id,
      title: presetTitle || "新建个人理解与复盘笔记",
      entryKind: "project_note",
      moduleCode: presetModuleCode || "M1",
      tags: ["复盘"],
      wikilinks: extractWikilinks(presetNotes || ""),
      personalNotes: presetNotes || "",
      personalQuestions: "",
      sourceType: "manual",
      sourceId: "",
      sourceTitle: "个人本地新建",
      sourceUrl: "",
      sourceVersion: "v1.0",
      sourceSnapshot: "",
      archived: false,
      syncState: "local_only",
      createdAt: now,
      updatedAt: now,
    });
    const nextList = upsertLocalVaultItem(newItem);
    syncItems(nextList);
    setSelectedId(newItem.id);
    setNotice({ ok: true, text: "已创建个人笔记条目（支持 CanvasConvo 空间节点与 [[双向链接]]）。" });

    if (session) {
      try {
        const res = await upsertPersonalVaultItemApi({
          id: newItem.id,
          title: newItem.title,
          entryKind: newItem.entryKind,
          moduleCode: newItem.moduleCode,
          tags: newItem.tags,
          personalNotes: newItem.personalNotes,
          personalQuestions: newItem.personalQuestions,
          sourceType: newItem.sourceType,
        });
        const synced = itemsListReplace(nextList, res.item);
        syncItems(synced);
      } catch {
        // local_only fallback retained
      }
    }
  };

  const handleSaveSelected = useCallback(
    async (options?: {
      silent?: boolean;
      overrideNotes?: string;
      overrideQuestions?: string;
    }) => {
      if (!selectedItem) return;
      if (!draftTitle.trim()) {
        if (!options?.silent) {
          setNotice({ ok: false, text: "笔记标题不能为空。" });
        }
        return;
      }
      if (!options?.silent) {
        setSaving(true);
        setNotice(null);
      }
      const nextNotes = options?.overrideNotes ?? draftNotes;
      const nextQuestions = options?.overrideQuestions ?? draftQuestions;
      const parsedTags = draftTagsText
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 16);
      const nextLocal: PersonalVaultItem = annotateVaultItemWithDiff({
        ...selectedItem,
        title: draftTitle.trim(),
        entryKind: draftKind,
        moduleCode: draftModuleCode,
        tags: parsedTags,
        wikilinks: extractWikilinks(`${nextNotes}\n${nextQuestions}`),
        personalNotes: nextNotes,
        personalQuestions: nextQuestions,
        updatedAt: new Date().toISOString(),
      });
      const nextList = upsertLocalVaultItem(nextLocal);
      syncItems(nextList);
      setDirty(false);

      if (session) {
        try {
          const res = await patchPersonalVaultItemApi(selectedItem.id, {
            title: nextLocal.title,
            entryKind: nextLocal.entryKind,
            moduleCode: nextLocal.moduleCode,
            tags: nextLocal.tags,
            personalNotes: nextLocal.personalNotes,
            personalQuestions: nextLocal.personalQuestions,
          }).catch(async () =>
            upsertPersonalVaultItemApi({
              id: nextLocal.id,
              title: nextLocal.title,
              entryKind: nextLocal.entryKind,
              moduleCode: nextLocal.moduleCode,
              tags: nextLocal.tags,
              personalNotes: nextLocal.personalNotes,
              personalQuestions: nextLocal.personalQuestions,
              sourceType: nextLocal.sourceType,
              sourceId: nextLocal.sourceId,
              sourceTitle: nextLocal.sourceTitle,
              sourceUrl: nextLocal.sourceUrl,
              sourceVersion: nextLocal.sourceVersion,
              sourceSnapshot: nextLocal.sourceSnapshot,
            })
          );
          syncItems(itemsListReplace(nextList, { ...res.item, syncState: "synced" }));
          if (!options?.silent) {
            setNotice({ ok: true, text: "已保存至本地与云端个人知识库。" });
          }
        } catch {
          if (!options?.silent) {
            setNotice({ ok: true, text: "已保存在浏览器本地（云端稍后可继续同步）。" });
          }
        }
      } else if (!options?.silent) {
        setNotice({ ok: true, text: "已保存在本地知识库（登录后可跨设备同步）。" });
      }
      if (!options?.silent) {
        setSaving(false);
      }
    },
    [
      selectedItem,
      draftTitle,
      draftKind,
      draftModuleCode,
      draftTagsText,
      draftNotes,
      draftQuestions,
      session,
      syncItems,
    ]
  );

  // Debounced auto-save (1.5s) while editing so users never lose unsaved drafts
  useEffect(() => {
    if (!dirty || !selectedItem) return;
    const timer = window.setTimeout(() => {
      void handleSaveSelected({ silent: true });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [dirty, selectedItem, handleSaveSelected]);

  // Ctrl/Cmd + S shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (vaultViewMode === "editor" && selectedItem) {
          e.preventDefault();
          void handleSaveSelected();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [vaultViewMode, selectedItem, handleSaveSelected]);

  const handleSelectItemSafe = (nextId: string) => {
    if (nextId === selectedId) return;
    if (dirty && selectedItem) {
      void handleSaveSelected({ silent: true });
    }
    setSelectedId(nextId);
  };

  const handleArchiveToggle = async (id: string, archived: boolean) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const updated = annotateVaultItemWithDiff({
      ...target,
      archived,
      updatedAt: new Date().toISOString(),
    });
    const nextList = upsertLocalVaultItem(updated);
    syncItems(nextList);
    if (archived && selectedId === id) {
      const nextVisible = nextList.find((i) => !i.archived);
      setSelectedId(nextVisible?.id ?? null);
    }
    setConfirmDeleteId(null);
    setNotice({
      ok: true,
      text: archived
        ? "已移入归档箱（可在筛选栏打开「归档箱」随时恢复）。"
        : "已从归档箱恢复至我的知识库。",
    });
    if (session) {
      try {
        await patchPersonalVaultItemApi(id, { archived });
      } catch {
        // local state already updated
      }
    }
  };

  const handleMarkQuestionSolved = async () => {
    if (!selectedItem || !draftQuestions.trim()) return;
    const solvedBlock = `### 已解决疑问\n- **原疑问**：${draftQuestions.trim()}\n- **我的结论**：`;
    const nextNotes = draftNotes.trim()
      ? `${draftNotes.trim()}\n\n${solvedBlock}`
      : solvedBlock;
    setDraftNotes(nextNotes);
    setDraftQuestions("");
    setSolvedCount((prev) => {
      const next = prev + 1;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(VAULT_SOLVED_COUNT_STORAGE_KEY, String(next));
      }
      return next;
    });
    await handleSaveSelected({
      silent: false,
      overrideNotes: nextNotes,
      overrideQuestions: "",
    });
    setNotice({
      ok: true,
      text: "已将该条疑问转为正文结论，可继续补充你的最终总结。",
    });
  };

  const handleDeleteSelected = async (id: string) => {
    const remaining = items.filter((item) => item.id !== id);
    const updated = syncItems(remaining);
    setSelectedId(updated[0]?.id ?? null);
    setConfirmDeleteId(null);
    setNotice({ ok: true, text: "已从个人知识库移除该条目。" });
    if (session) {
      try {
        await deletePersonalVaultItemApi(id);
      } catch {
        // ignore if local-only item
      }
    }
  };

  const handleResolveDiff = async (action: "snapshot_only" | "append_to_notes") => {
    if (!selectedItem || !selectedItem.latestSourceVersion) return;
    setResolvingDiff(true);
    setNotice(null);
    try {
      if (session) {
        const res = await resolveVaultSourceUpdateApi(selectedItem.id, action);
        const nextList = itemsListReplace(items, { ...res.item, syncState: "synced" });
        syncItems(nextList);
      } else {
        const appendedNotes =
          action === "append_to_notes"
            ? `${selectedItem.personalNotes ? `${selectedItem.personalNotes}\n\n` : ""}---\n[来源同步补充 · ${selectedItem.latestSourceVersion}]\n${(selectedItem.latestSourceChangelog || []).join("\n")}\n${(selectedItem.latestSourceSnapshot || "").slice(0, 320)}`
            : selectedItem.personalNotes;
        const updatedItem = annotateVaultItemWithDiff({
          ...selectedItem,
          sourceVersion: selectedItem.latestSourceVersion,
          sourceTitle: selectedItem.latestSourceTitle || selectedItem.sourceTitle,
          sourceSnapshot: selectedItem.latestSourceSnapshot || selectedItem.sourceSnapshot,
          personalNotes: appendedNotes,
          updatedAt: new Date().toISOString(),
        });
        syncItems(upsertLocalVaultItem(updatedItem));
      }
      setDiffModalOpen(false);
      setNotice({
        ok: true,
        text:
          action === "snapshot_only"
            ? "已仅更新右侧只读来源快照，您的个人笔记与待解问题保持原封不动。"
            : "已同步来源快照，并将新版更新要点非破坏性地追加到您的笔记末尾。",
      });
    } catch (err) {
      setNotice({
        ok: false,
        text: err instanceof Error ? err.message : "同步来源更新失败。",
      });
    } finally {
      setResolvingDiff(false);
    }
  };

  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const imported = parseImportedVaultFile(file.name, raw);
      if (imported.length === 0) {
        setNotice({ ok: false, text: "未在所选文件中识别到可导入的 Markdown/JSON 笔记条目。" });
        return;
      }
      const existingMap = new Map(items.map((item) => [item.id, item]));
      for (const imp of imported) {
        existingMap.set(imp.id, imp);
      }
      const merged = Array.from(existingMap.values()).sort(
        (a, b) => Date.parse(b.updatedAt || "0") - Date.parse(a.updatedAt || "0")
      );
      syncItems(merged);
      setSelectedId(imported[0].id);

      if (session) {
        try {
          const res = await importPersonalVaultItemsApi(imported);
          const serverMerged = mergeServerVaultWithLocal(res.items);
          syncItems(serverMerged);
          setNotice({
            ok: true,
            text: `成功导入 ${imported.length} 条个人笔记，并已同步至云端知识库。`,
          });
        } catch {
          setNotice({
            ok: true,
            text: `已在本地导入 ${imported.length} 条个人笔记（可随时继续编辑或导出）。`,
          });
        }
      } else {
        setNotice({
          ok: true,
          text: `已在本地导入 ${imported.length} 条个人笔记。`,
        });
      }
    } catch {
      setNotice({ ok: false, text: "读取导入文件失败，请确认文件为 UTF-8 Markdown 或 JSON 格式。" });
    } finally {
      if (importInputRef.current) {
        importInputRef.current.value = "";
      }
    }
  };

  const handleGenerateProposals = async (mode: "single" | "batch" = "single") => {
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setOrganizerOpen(true);
    setGeneratingProposals(true);
    setProposalBanner(null);
    try {
      const res = await generateVaultProposalsApi({
        targetClientItemId: mode === "single" ? selectedItem?.id : undefined,
        mode,
      });
      setProposals((prev) => {
        const ids = new Set(res.proposals.map((p) => p.id));
        return [...res.proposals, ...prev.filter((p) => !ids.has(p.id))];
      });
      if (!res.usedAiModel) {
        setProposalBanner(
          res.unavailableReason ||
            "当前未配置 AI 模型密钥或今日整理配额已用尽，无法调用模型生成新的自动归类建议。"
        );
      } else if (res.proposals.length === 0) {
        setProposalBanner("暂未发现需要进一步归类或补充双向链接的待整理条目。");
      }
    } catch (err) {
      setProposalBanner(err instanceof Error ? err.message : "生成整理建议失败。");
    } finally {
      setGeneratingProposals(false);
    }
  };

  const handleDismissProposal = async (proposalId: number) => {
    setApplyingProposalId(proposalId);
    try {
      const res = await dismissVaultProposalApi(proposalId);
      setProposals((prev) => prev.map((p) => (p.id === proposalId ? res.proposal : p)));
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "忽略建议失败。" });
    } finally {
      setApplyingProposalId(null);
    }
  };

  const handleApplyProposal = async (proposalId: number) => {
    setApplyingProposalId(proposalId);
    try {
      const res = await applyVaultProposalApi(proposalId);
      setProposals((prev) => prev.map((p) => (p.id === proposalId ? res.proposal : p)));
      syncItems(itemsListReplace(items, { ...res.item, syncState: "synced" }));
      setNotice({ ok: true, text: "已确认应用整理建议（支持随时一键撤销）。" });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "应用建议失败。" });
    } finally {
      setApplyingProposalId(null);
    }
  };

  const handleRevertProposal = async (proposalId: number) => {
    setApplyingProposalId(proposalId);
    try {
      const res = await revertVaultProposalApi(proposalId);
      setProposals((prev) => prev.map((p) => (p.id === proposalId ? res.proposal : p)));
      syncItems(itemsListReplace(items, { ...res.item, syncState: "synced" }));
      setNotice({ ok: true, text: "已撤销该整理改动，笔记已恢复至应用前快照。" });
    } catch (err) {
      setNotice({ ok: false, text: err instanceof Error ? err.message : "撤销失败。" });
    } finally {
      setApplyingProposalId(null);
    }
  };

  const handleOpenSourceLink = (item: PersonalVaultItem) => {
    if (!item.sourceUrl) return;
    if (item.sourceUrl.startsWith("/blog/")) {
      const slug = item.sourceUrl.replace(/^\/blog\//, "").split("?")[0];
      window.dispatchEvent(new CustomEvent("app:open-blog-post", { detail: { slug } }));
      return;
    }
    if (item.sourceType === "teacher_kb") {
      onOpenKnowledgeBase?.(item.moduleCode, item.sourceId || undefined);
      return;
    }
    if (
      item.sourceType === "teacher_pushed_proposal" ||
      item.sourceType === "guidance_review"
    ) {
      onOpenProjectHub?.("custom", item.moduleCode?.toLowerCase());
      return;
    }
    if (item.sourceType === "tutor") {
      onOpenProjectHub?.("tutor", item.moduleCode?.toLowerCase());
      return;
    }
    if (item.sourceUrl.startsWith("/app")) {
      const queryPart = item.sourceUrl.split("?")[1] || "";
      const params = new URLSearchParams(queryPart);
      const view = params.get("view");
      const entry = params.get("entry") || item.sourceId || undefined;
      const tab = params.get("tab");
      const mod = params.get("module") || item.moduleCode?.toLowerCase();
      if (view === "knowledge") {
        onOpenKnowledgeBase?.(item.moduleCode, entry);
        return;
      }
      if (view === "projects") {
        const resolvedTab =
          tab === "custom" || tab === "eval" || tab === "tutor" || tab === "exam"
            ? tab
            : "workspace";
        onOpenProjectHub?.(resolvedTab, mod);
        return;
      }
      if (mod && mod !== "general") {
        openModuleOrBilling(mod, (id) => onOpenModule?.(id, item.sourceId || undefined));
        return;
      }
    }
    if (item.sourceType === "unit" && item.moduleCode && item.moduleCode !== "General") {
      const moduleId = item.moduleCode.toLowerCase();
      openModuleOrBilling(moduleId, (id) =>
        onOpenModule?.(id, item.sourceId || undefined)
      );
      return;
    }
    if (!openSafeExternalUrl(item.sourceUrl)) {
      setNotice({
        ok: false,
        text: "来源链接不安全或格式无效，已阻止打开。",
      });
    }
  };

  const handleClickWikilink = (targetTitle: string) => {
    const match = items.find(
      (i) => i.title.trim().toLowerCase() === targetTitle.trim().toLowerCase()
    );
    if (match) {
      setSelectedId(match.id);
      return;
    }
    void handleCreateBlankNote(targetTitle);
  };

  const currentWikilinks = useMemo(
    () => extractWikilinks(`${draftNotes}\n${draftQuestions}`),
    [draftNotes, draftQuestions]
  );

  const lintIssueCount = useMemo(() => lintPersonalVault(items).issues.length, [items]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header Zone */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col gap-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-semibold text-sky-700">个人学习笔记与实战规则工作台</span>
            <span aria-hidden="true">·</span>
            <span>Local-First 本地优先</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">共 {items.filter((i) => !i.archived).length} 条笔记</span>
            {solvedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-medium tabular-nums">
                  已攻克 {solvedCount} 个疑问
                </span>
              </>
            )}
            {updateCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 font-semibold tabular-nums">
                  {updateCount} 条来源已更新
                </span>
              </>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            我的知识库（笔记整理 & 项目 AI 规则导出）
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            随时记录学习复盘、踩坑总结与待解疑问；支持切换「双栏笔记编辑器」与「空间画布」，并可一键导出为 Obsidian Markdown 或直接放进代码仓库的{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-sky-800">
              CLAUDE.md
            </code>{" "}
            规则文件。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full pt-4 border-t border-slate-100">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => switchViewMode("editor")}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                vaultViewMode === "editor"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              双栏笔记编辑器
            </button>
            <button
              type="button"
              onClick={() => switchViewMode("canvas")}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                vaultViewMode === "canvas"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              空间画布
            </button>
            <button
              type="button"
              onClick={() => switchViewMode("graph")}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                vaultViewMode === "graph"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              双链图谱
            </button>
            <button
              type="button"
              onClick={() => switchViewMode("lint")}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                vaultViewMode === "lint"
                  ? "bg-white text-sky-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>知识库体检</span>
              {lintIssueCount > 0 && (
                <span className="rounded-full bg-amber-100 text-amber-800 px-1.5 py-0.2 text-[10px] font-mono tabular-nums">
                  {lintIssueCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => switchViewMode("ontology")}
              className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors ${
                vaultViewMode === "ontology"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              课程本体图谱
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCreateBlankNote()}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建节点</span>
          </button>

          <button
            type="button"
            onClick={() => setClipModalOpen(true)}
            className="px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>网页剪藏</span>
          </button>

          <button
            type="button"
            onClick={() => setQueryModalOpen(true)}
            disabled={items.filter((i) => !i.archived).length === 0}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Search className="w-3.5 h-3.5 text-sky-600" />
            <span>索引问答</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const bundle = buildKarpathyVaultBundle(items);
              const zipBytes = buildZipBytes(bundle.files);
              const blob = new Blob([zipBytes as unknown as BlobPart], { type: "application/zip" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `karpathy-kb-${new Date().toISOString().slice(0, 10)}.zip`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
            disabled={items.filter((i) => !i.archived).length === 0}
            className="px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-xs text-violet-800 font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
            title="导出含 wiki/INDEX.md、wiki/*.md、raw/*.source.md 与 CLAUDE.md 的标准目录压缩包"
          >
            <Download className="w-3.5 h-3.5 text-violet-700" />
            <span>导出 Karpathy 目录 (.zip)</span>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerDownload(
                `CLAUDE-${new Date().toISOString().slice(0, 10)}.md`,
                buildVaultAgentRulesMarkdown(items, {
                  moduleFilter: moduleFilter === "all" ? "ALL" : moduleFilter,
                }),
                "text/markdown;charset=utf-8"
              )
            }
            disabled={items.filter((i) => !i.archived).length === 0}
            className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs text-emerald-800 font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
            title="导出可直接放进代码仓库的 CLAUDE.md / Agent 工程规则文件"
          >
            <FileCode2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>导出 AI 规则 (CLAUDE.md)</span>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerDownload(
                `my-knowledge-vault-${new Date().toISOString().slice(0, 10)}.md`,
                buildVaultMarkdownBundle(items),
                "text/markdown;charset=utf-8"
              )
            }
            disabled={items.length === 0}
            className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-sky-600" />
            <span>导出 .md</span>
          </button>

          <button
            type="button"
            onClick={() =>
              triggerDownload(
                `my-knowledge-vault-${new Date().toISOString().slice(0, 10)}.json`,
                JSON.stringify({ version: "1.0", exportedAt: new Date().toISOString(), items }, null, 2),
                "application/json;charset=utf-8"
              )
            }
            disabled={items.length === 0}
            className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>导出 .json</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept=".md,.markdown,.json,text/markdown,application/json"
            onChange={(e) => void handleImportFiles(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>导入 .md / .json</span>
          </button>

          <button
            type="button"
            onClick={() => setOrganizerOpen((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              organizerOpen
                ? "bg-violet-700 text-white border-violet-700"
                : "bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI 整理建议</span>
          </button>
        </div>
      </div>

      {/* Post-Expiry Retention Guarantee Banner */}
      {session?.hasExpiredPaidEntitlement && (
        <div className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5 text-amber-900">
            <div className="font-semibold">
              您的付费订阅已于 {session.latestExpiredAt ? session.latestExpiredAt.slice(0, 10) : "近期"} 到期
            </div>
            <div className="text-amber-800">
              订阅已到期，但在您的账号正常存在期间，您仍可完整查看、编辑、检索并导出「我的知识库」中的所有内容（付费新课与 AI 助教调用已暂停）。
            </div>
          </div>
          {onOpenBilling && (
            <button
              type="button"
              onClick={onOpenBilling}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              续费 / 查看权益
            </button>
          )}
        </div>
      )}

      {notice && (
        <div
          className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            notice.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Preview-Before-Apply AI Organizer Drawer */}
      {organizerOpen && (
        <section className="p-4 sm:p-5 rounded-2xl border border-violet-200 bg-violet-50/50 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-mono text-violet-700">
                PREVIEW-BEFORE-APPLY · 人工确认才改写，支持随时一键撤销
              </div>
              <h2 className="text-sm font-bold text-slate-900">
                AI 知识整理与双向链接建议队列
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={generatingProposals || !selectedItem}
                onClick={() => void handleGenerateProposals("single")}
                className="px-3 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{generatingProposals ? "分析笔记中..." : "整理当前笔记"}</span>
              </button>
              <button
                type="button"
                disabled={generatingProposals}
                onClick={() => void handleGenerateProposals("batch")}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-violet-100 border border-violet-300 text-violet-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <span>批量扫描待整理笔记</span>
              </button>
              <button
                type="button"
                onClick={() => setOrganizerOpen(false)}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {proposalBanner && (
            <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{proposalBanner}</span>
            </div>
          )}

          {proposals.filter((p) => p.status !== "dismissed").length === 0 ? (
            <p className="text-xs text-slate-600">
              点击上方「整理当前笔记」或「批量扫描待整理笔记」，AI 将生成标签、双向链接和归纳草案供您逐条审批；未点击「确认应用」前绝不会改写您的任何笔记。
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {proposals
                .filter((p) => p.status !== "dismissed")
                .map((prop) => {
                const targetNote = items.find((i) => i.id === prop.targetClientItemId);
                return (
                  <div
                    key={prop.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{prop.title}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {prop.status === "pending"
                          ? "待确认"
                          : prop.status === "applied"
                          ? "已应用"
                          : prop.status === "reverted"
                          ? "已撤销"
                          : prop.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      目标笔记：{targetNote?.title || prop.targetClientItemId}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{prop.rationale}</p>
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-800 space-y-1">
                      {prop.previewPayloadJson.suggestedTags &&
                        prop.previewPayloadJson.suggestedTags.length > 0 && (
                          <div>建议标签：{prop.previewPayloadJson.suggestedTags.join(" · ")}</div>
                        )}
                      {prop.previewPayloadJson.suggestedWikilink && (
                        <div>建议双向链接：[[{prop.previewPayloadJson.suggestedWikilink}]]</div>
                      )}
                      {prop.previewPayloadJson.suggestedSummaryAppend && (
                        <div className="text-slate-700">
                          建议补充：{prop.previewPayloadJson.suggestedSummaryAppend}
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      {prop.status === "pending" && (
                        <>
                          <button
                            type="button"
                            disabled={applyingProposalId === prop.id}
                            onClick={() => void handleDismissProposal(prop.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer disabled:opacity-50"
                          >
                            忽略
                          </button>
                          <button
                            type="button"
                            disabled={applyingProposalId === prop.id}
                            onClick={() => void handleApplyProposal(prop.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                          >
                            确认应用
                          </button>
                        </>
                      )}
                      {prop.status === "applied" && (
                        <button
                          type="button"
                          disabled={applyingProposalId === prop.id}
                          onClick={() => void handleRevertProposal(prop.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>一键撤销</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Main Split Workspace or CanvasConvo */}
      {items.filter((i) => !i.archived).length === 0 ? (
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-5">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-lg font-bold text-slate-900">
              你的个人认知知识库还是空的 — 从下面任意一步开始积累
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              老师发布的公开专栏与课程讲义会在你保存时附带只读出处快照；所有个人理解、踩坑记录和未解疑问完全归属于你，随时可导出为附带 Mermaid 拓扑图与 Obsidian 兼容的活体 Markdown。
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <button
              type="button"
              onClick={() => void handleCreateBlankNote()}
              className="p-4 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-50 text-left space-y-1.5 cursor-pointer transition-colors"
            >
              <FilePlus2 className="w-4 h-4 text-sky-600" />
              <div className="text-sm font-bold text-slate-900">新建第一条认知复盘节点</div>
              <div className="text-slate-600 leading-relaxed">
                记录今天在练习中踩到的坑、你的边界规则或 [[双向链接]]。
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("app:open-blog-post", {
                    detail: { slug: "why-ai-coding-stalls-at-70-percent" },
                  })
                )
              }
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-left space-y-1.5 cursor-pointer transition-colors"
            >
              <BookMarked className="w-4 h-4 text-violet-600" />
              <div className="text-sm font-bold text-slate-900">从公开专栏摘录并带出处保存</div>
              <div className="text-slate-600 leading-relaxed">
                打开主讲人专栏代表作，一键保存并测试来源版本更新提醒。
              </div>
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-left space-y-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-emerald-600" />
              <div className="text-sm font-bold text-slate-900">导入已有 .md / .json 笔记</div>
              <div className="text-slate-600 leading-relaxed">
                支持从 Obsidian Markdown 或导出备份直接导入并建立本地索引。
              </div>
            </button>
          </div>
        </div>
      ) : vaultViewMode === "graph" ? (
        <VaultKnowledgeGraph
          items={items}
          selectedItemId={selectedId}
          onSelectItem={(id) => handleSelectItemSafe(id)}
          onOpenItem={(id) => {
            handleSelectItemSafe(id);
            switchViewMode("editor");
          }}
          onCreateNoteFromLink={(title) => {
            void handleCreateBlankNote(title);
            switchViewMode("editor");
          }}
        />
      ) : vaultViewMode === "ontology" ? (
        <VaultCourseOntologyPanel
          vaultItems={items}
          onOpenModule={onOpenModule}
        />
      ) : vaultViewMode === "lint" ? (
        <VaultKbLintPanel
          items={items}
          onOpenItem={(id) => {
            handleSelectItemSafe(id);
            switchViewMode("editor");
          }}
          onCreateNoteFromLink={(title) => {
            void handleCreateBlankNote(title);
            switchViewMode("editor");
          }}
        />
      ) : vaultViewMode === "canvas" ? (
        <CanvasConvoVaultView
          items={items}
          selectedItemId={selectedId}
          onSelectItem={(id) => handleSelectItemSafe(id)}
          onCreateLinkedNote={(title, modCode, initialNotes) =>
            void handleCreateBlankNote(title, modCode, initialNotes)
          }
          onEditItem={(id) => {
            handleSelectItemSafe(id);
            switchViewMode("editor");
          }}
          onDeleteItem={(id) => void handleArchiveToggle(id, true)}
          onOpenSource={(item) => handleOpenSourceLink(item)}
          onAppendToNote={(id, content) => {
            const target = items.find((i) => i.id === id);
            if (!target) return;
            const appended = target.personalNotes.trim()
              ? `${target.personalNotes.trim()}\n\n### 微对话推演结论\n${content}`
              : `### 微对话推演结论\n${content}`;
            void updateVaultItemQuickNote(id, { personalNotes: appended }, Boolean(session)).then(
              (updated) => {
                if (updated) {
                  setItems(loadLocalPersonalVault());
                  setNotice({ ok: true, text: "已将对话结论追加到该节点笔记。" });
                }
              }
            );
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Sidebar: Search, Source Filter & Note List */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索标题、笔记、标签或原文出处..."
                  aria-label="检索我的知识库"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: "all", label: "全部" },
                    { id: "blog", label: "专栏" },
                    { id: "teacher_kb", label: "教师库" },
                    { id: "unit", label: "单元" },
                    { id: "tutor", label: "助教" },
                    { id: "teacher_pushed_proposal", label: "教师推送" },
                    { id: "guidance_review", label: "老师点评" },
                    { id: "manual", label: "自建" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSourceFilter(tab.id)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      sourceFilter === tab.id
                        ? "bg-slate-900 text-white font-semibold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={moduleFilter}
                  onChange={(e) => setModuleFilter(e.target.value)}
                  aria-label="按模块过滤个人笔记"
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800"
                >
                  <option value="all">全部模块</option>
                  {MODULE_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowArchived((prev) => !prev)}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    showArchived
                      ? "bg-slate-800 text-white border-slate-800"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <Archive className="w-3 h-3" />
                  <span>归档箱 ({archivedCount})</span>
                </button>
              </div>

              <label className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-600 cursor-pointer">
                <span className="inline-flex items-center gap-1.5">
                  <FolderSync className="w-3.5 h-3.5 text-amber-600" />
                  <span>仅看有原文更新 ({updateCount})</span>
                </span>
                <input
                  type="checkbox"
                  checked={onlyUpdates}
                  onChange={(e) => setOnlyUpdates(e.target.checked)}
                  className="accent-amber-600 cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-2 max-h-[68vh] overflow-y-auto custom-scrollbar pr-0.5">
              {filteredItems.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
                  当前筛选条件下暂无笔记。
                </div>
              ) : (
                filteredItems.map((item) => {
                  const active = selectedItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectItemSafe(item.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                        active
                          ? "bg-sky-50 border-sky-400 shadow-sm"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                        <span>
                          {VAULT_SOURCE_TYPE_LABELS[item.sourceType]} · {item.moduleCode}
                        </span>
                        <span className="tabular-nums">{item.updatedAt.slice(0, 10)}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </div>
                      {item.hasSourceUpdate && (
                        <div className="text-[11px] text-amber-700 font-medium inline-flex items-center gap-1">
                          <GitCompare className="w-3 h-3" />
                          <span>来源已更新至 {item.latestSourceVersion}</span>
                        </div>
                      )}
                      {item.tags.length > 0 && (
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.tags.join(" · ")}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Dual-Pane Editor & Read-Only Source Snapshot */}
          <section className="lg:col-span-8 space-y-4">
            {!selectedItem ? (
              <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
                请从左侧选择一条个人笔记，或点击「新建笔记」。
              </div>
            ) : (
              <>
                {selectedItem.hasSourceUpdate && (
                  <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-amber-900 inline-flex items-center gap-1.5">
                        <GitCompare className="w-4 h-4 text-amber-700" />
                        <span>
                          作者/课程源已更新至 {selectedItem.latestSourceVersion}（您当前保存的快照为{" "}
                          {selectedItem.sourceVersion}）
                        </span>
                      </div>
                      <div className="text-amber-800">
                        系统绝不自动覆写您的个人笔记；您可以对比新旧原文差异并自主选择处理方式。
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDiffModalOpen(true)}
                      className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      查看差异并决定同步方式
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                  {/* Pane 1: Learner-Owned Editable Note */}
                  <div className="xl:col-span-7 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="text-xs font-mono text-sky-700 font-semibold">
                        我的笔记区（可自由编辑 · 归属个人所有）
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            triggerDownload(
                              `${selectedItem.title.replace(/[^\w\u4e00-\u9fa5-]+/g, "-")}.md`,
                              formatVaultItemToObsidianMarkdown(selectedItem),
                              "text/markdown;charset=utf-8"
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-700 cursor-pointer whitespace-nowrap"
                        >
                          导出此篇 .md
                        </button>
                        {selectedItem.archived ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleArchiveToggle(selectedItem.id, false)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] text-emerald-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <ArchiveRestore className="w-3 h-3" />
                              <span>恢复</span>
                            </button>
                            {confirmDeleteId === selectedItem.id ? (
                              <div className="flex items-center gap-1 text-[11px]">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteSelected(selectedItem.id)}
                                  className="px-2 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
                                >
                                  彻底删除
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded bg-slate-100 text-slate-700 cursor-pointer"
                                >
                                  取消
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(selectedItem.id)}
                                className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 cursor-pointer"
                                aria-label="彻底删除此条笔记"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleArchiveToggle(selectedItem.id, true)}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-600 inline-flex items-center gap-1 cursor-pointer"
                            title="移入归档箱（可随时恢复）"
                          >
                            <Archive className="w-3 h-3" />
                            <span>归档</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="block text-slate-600 font-medium">笔记标题</label>
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => {
                            setDraftTitle(e.target.value);
                            setDirty(true);
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="space-y-1">
                          <label className="block text-slate-600 font-medium">条目类型</label>
                          <select
                            value={draftKind}
                            onChange={(e) => {
                              setDraftKind(e.target.value as VaultEntryKind);
                              setDirty(true);
                            }}
                            className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900"
                          >
                            {(Object.keys(VAULT_ENTRY_KIND_LABELS) as VaultEntryKind[]).map((k) => (
                              <option key={k} value={k}>
                                {VAULT_ENTRY_KIND_LABELS[k]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-slate-600 font-medium">关联模块</label>
                          <select
                            value={draftModuleCode}
                            onChange={(e) => {
                              setDraftModuleCode(e.target.value);
                              setDirty(true);
                            }}
                            className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 font-mono"
                          >
                            {MODULE_OPTIONS.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-slate-600 font-medium">标签（逗号分隔）</label>
                          <input
                            type="text"
                            value={draftTagsText}
                            onChange={(e) => {
                              setDraftTagsText(e.target.value);
                              setDirty(true);
                            }}
                            placeholder="例如：ACL, 踩坑, DoD"
                            className="w-full px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-900"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 relative">
                        <div className="flex items-center justify-between gap-2">
                          <label className="block text-slate-600 font-medium">
                            我的理解与复盘（支持 Markdown 与 [[双向链接]]）
                          </label>
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setNoteEditorTab("write")}
                              className={`px-2 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer ${
                                noteEditorTab === "write"
                                  ? "bg-white text-sky-700 font-semibold shadow-2xs"
                                  : "text-slate-600"
                              }`}
                            >
                              <PenLine className="w-3 h-3" />
                              <span>编辑</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setNoteEditorTab("preview")}
                              className={`px-2 py-0.5 rounded-md inline-flex items-center gap-1 cursor-pointer ${
                                noteEditorTab === "preview"
                                  ? "bg-white text-sky-700 font-semibold shadow-2xs"
                                  : "text-slate-600"
                              }`}
                            >
                              <Eye className="w-3 h-3" />
                              <span>预览</span>
                            </button>
                          </div>
                        </div>
                        {noteEditorTab === "write" ? (
                          <textarea
                            rows={8}
                            value={draftNotes}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftNotes(val);
                              setDirty(true);
                              const caret = e.target.selectionStart ?? val.length;
                              const before = val.slice(0, caret);
                              const match = before.match(/\[\[([^[\]\n]*)$/);
                              setWikilinkQuery(match ? match[1] : null);
                            }}
                            placeholder="写下你的判断标准、代码踩坑总结，或输入 [[ 关联另一条笔记..."
                            className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-sky-500 focus:bg-white"
                          />
                        ) : (
                          <div className="min-h-[12rem] p-3.5 rounded-xl bg-slate-50 border border-slate-200 prose prose-sm prose-slate max-w-none">
                            {draftNotes.trim() ? (
                              <ReactMarkdown urlTransform={safeMarkdownUrlTransform}>
                                {draftNotes}
                              </ReactMarkdown>
                            ) : (
                              <p className="text-slate-400 text-xs">暂无笔记内容。</p>
                            )}
                          </div>
                        )}
                        {wikilinkQuery !== null && noteEditorTab === "write" && (
                          <div className="p-2 rounded-xl border border-sky-200 bg-white shadow-md space-y-1">
                            <div className="text-[10px] font-mono text-slate-500 px-1">
                              选择要关联的已有笔记：
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {items
                                .filter(
                                  (i) =>
                                    !i.archived &&
                                    i.id !== selectedItem.id &&
                                    i.title
                                      .toLowerCase()
                                      .includes(wikilinkQuery.trim().toLowerCase())
                                )
                                .slice(0, 6)
                                .map((cand) => (
                                  <button
                                    key={cand.id}
                                    type="button"
                                    onClick={() => {
                                      const replaced = draftNotes.replace(
                                        /\[\[([^[\]\n]*)$/,
                                        `[[${cand.title}]]`
                                      );
                                      setDraftNotes(replaced);
                                      setWikilinkQuery(null);
                                      setDirty(true);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] text-sky-800 cursor-pointer"
                                  >
                                    [[{cand.title}]]
                                  </button>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {currentWikilinks.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                            <Link2 className="w-3 h-3 text-sky-600" />
                            <span>双向链接跳转（点击跳转到已有卡片或新建对应卡片）：</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {currentWikilinks.map((wl) => {
                              const exists = items.some(
                                (i) => i.title.trim().toLowerCase() === wl.trim().toLowerCase()
                              );
                              return (
                                <button
                                  key={wl}
                                  type="button"
                                  onClick={() => handleClickWikilink(wl)}
                                  className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-mono text-sky-700 cursor-pointer whitespace-nowrap"
                                >
                                  [[{wl}]] {exists ? "→" : "+"}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label className="block text-slate-600 font-medium">
                            我的待解问题 / 下次课堂提问
                          </label>
                          {draftQuestions.trim() && (
                            <button
                              type="button"
                              onClick={() => void handleMarkQuestionSolved()}
                              className="px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] text-emerald-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              <span>标记已解决（转为结论）</span>
                            </button>
                          )}
                        </div>
                        <textarea
                          rows={3}
                          value={draftQuestions}
                          onChange={(e) => {
                            setDraftQuestions(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="记录还没彻底验证的疑问，课堂讨论或使用 AI 助教时直接带入..."
                          className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 leading-relaxed focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-mono text-slate-500">
                          {selectedItem.syncState === "synced" ? "已同步云端" : "本地优先存储"}
                          {dirty ? " · 有未保存更改" : ""}
                        </span>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveSelected()}
                          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          {saving ? (
                            <span>保存中...</span>
                          ) : dirty ? (
                            <>
                              <Save className="w-3.5 h-3.5" />
                              <span>保存笔记</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>已保存</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Pane 2: Read-Only Source Snapshot */}
                  <div className="xl:col-span-5 p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                    <div className="border-b border-slate-200 pb-3 space-y-1">
                      <div className="font-mono text-[11px] text-slate-500">
                        来源依据快照（只读锚点）
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        {selectedItem.sourceTitle || VAULT_SOURCE_TYPE_LABELS[selectedItem.sourceType]}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                        <span>{VAULT_SOURCE_TYPE_LABELS[selectedItem.sourceType]}</span>
                        <span aria-hidden="true">·</span>
                        <span>保存版本 {selectedItem.sourceVersion || "v1.0"}</span>
                      </div>
                    </div>

                    {selectedItem.sourceUrl && (
                      <button
                        type="button"
                        onClick={() => handleOpenSourceLink(selectedItem)}
                        className="w-full px-3 py-2 rounded-lg bg-white hover:bg-sky-50 border border-slate-200 text-sky-700 font-mono text-[11px] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="truncate">打开原文出处：{selectedItem.sourceUrl}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}

                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-500">
                        保存时摘录的原文/课程依据（只读，更新不会覆盖左侧笔记）：
                      </div>
                      <pre className="p-3 rounded-xl bg-white border border-slate-200 font-sans text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[26rem] overflow-y-auto custom-scrollbar">
                        {selectedItem.sourceSnapshot.trim() ||
                          "该条目为个人新建笔记或暂未附加原文段落快照。"}
                      </pre>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* Side-by-Side Non-Destructive Source Diff Modal */}
      <NativeDialog
        open={diffModalOpen && Boolean(selectedItem)}
        onClose={() => setDiffModalOpen(false)}
        ariaLabel="来源版本更新差异对比"
        className="max-w-4xl overflow-y-auto custom-scrollbar"
      >
        {selectedItem && (
          <div className="p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="space-y-1">
                <div className="font-mono text-[11px] text-amber-700">
                  非破坏性来源同步 · {selectedItem.sourceVersion} → {selectedItem.latestSourceVersion}
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  查看作者/课程原文更新差异
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDiffModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedItem.latestSourceChangelog && selectedItem.latestSourceChangelog.length > 0 && (
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-semibold text-slate-900">本次版本更新说明：</div>
                <ul className="space-y-1 text-slate-700">
                  {selectedItem.latestSourceChangelog.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] text-slate-500">
                  您保存时的旧版快照 ({selectedItem.sourceVersion})
                </div>
                <pre className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-sans text-slate-700 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto custom-scrollbar">
                  {selectedItem.sourceSnapshot || "（旧版快照为空）"}
                </pre>
              </div>
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] text-emerald-700 font-semibold">
                  最新原文内容 ({selectedItem.latestSourceVersion})
                </div>
                <pre className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 font-sans text-slate-900 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto custom-scrollbar">
                  {selectedItem.latestSourceSnapshot || "（暂无新增摘要）"}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                disabled={resolvingDiff}
                onClick={() => setDiffModalOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 cursor-pointer"
              >
                暂不处理
              </button>
              <button
                type="button"
                disabled={resolvingDiff}
                onClick={() => void handleResolveDiff("snapshot_only")}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                仅更新引用快照（保留我的笔记）
              </button>
              <button
                type="button"
                disabled={resolvingDiff}
                onClick={() => void handleResolveDiff("append_to_notes")}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <span>将新要点追加到我的备注</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </NativeDialog>

      <VaultClipUrlModal
        isOpen={clipModalOpen}
        isLoggedIn={Boolean(session)}
        onClose={() => setClipModalOpen(false)}
        onClipped={(clipped) => {
          setItems((prev) => itemsListReplace(prev, clipped));
          handleSelectItemSafe(clipped.id);
          switchViewMode("editor");
          setNotice({ ok: true, text: `已剪藏「${clipped.title}」并存入个人知识库。` });
        }}
      />

      <VaultIndexQueryModal
        open={queryModalOpen}
        items={items}
        onClose={() => setQueryModalOpen(false)}
        onOpenItem={(id) => {
          handleSelectItemSafe(id);
          switchViewMode("editor");
        }}
      />
    </div>
  );
}

function itemsListReplace(
  list: PersonalVaultItem[],
  updated: PersonalVaultItem
): PersonalVaultItem[] {
  const annotated = annotateVaultItemWithDiff(updated);
  const exists = list.some((i) => i.id === annotated.id);
  if (exists) {
    return list.map((i) => (i.id === annotated.id ? annotated : i));
  }
  return [annotated, ...list];
}
