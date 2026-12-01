import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  Bot,
  Check,
  Download,
  ExternalLink,
  FilePlus2,
  FolderSync,
  GitCompare,
  Link2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import {
  annotateVaultItemWithDiff,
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
  type PersonalVaultItem,
  type VaultEntryKind,
  type VaultSourceType,
} from "@/data/personalVaultStore";
import {
  applyVaultProposalApi,
  deletePersonalVaultItemApi,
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

interface PersonalVaultWorkspaceProps {
  onOpenModule?: (moduleId: string, unitId?: string) => void;
  onOpenKnowledgeBase?: (moduleCode?: string) => void;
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
  onOpenModule,
  onOpenKnowledgeBase,
  onOpenBilling,
  onVaultItemsChanged,
}: PersonalVaultWorkspaceProps) {
  const { session } = useAuth();
  const [items, setItems] = useState<PersonalVaultItem[]>(() => loadLocalPersonalVault());
  const [selectedId, setSelectedId] = useState<string | null>(() => loadLocalPersonalVault()[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<VaultSourceType | "all">("all");
  const [onlyUpdates, setOnlyUpdates] = useState(false);

  // Editable draft for selected note
  const [draftTitle, setDraftTitle] = useState("");
  const [draftKind, setDraftKind] = useState<VaultEntryKind>("project_note");
  const [draftModuleCode, setDraftModuleCode] = useState("M1");
  const [draftTagsText, setDraftTagsText] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  const [draftQuestions, setDraftQuestions] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Source Diff Modal
  const [diffModalOpen, setDiffModalOpen] = useState(false);
  const [resolvingDiff, setResolvingDiff] = useState(false);

  // AI Vault Organizer Drawer (Preview-Before-Apply)
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [proposals, setProposals] = useState<AiVaultProposalRecord[]>([]);
  const [generatingProposals, setGeneratingProposals] = useState(false);
  const [proposalBanner, setProposalBanner] = useState<string | null>(null);
  const [applyingProposalId, setApplyingProposalId] = useState<number | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  const syncItems = useCallback(
    (nextItems: PersonalVaultItem[]) => {
      const annotated = nextItems.map(annotateVaultItemWithDiff);
      setItems(annotated);
      saveLocalPersonalVault(annotated);
      onVaultItemsChanged?.(annotated);
      return annotated;
    },
    [onVaultItemsChanged]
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
    } catch {
      // Keep local-first vault items seamlessly
    }
  }, [session, onVaultItemsChanged, selectedId]);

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

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.archived) return false;
      if (sourceFilter !== "all" && item.sourceType !== sourceFilter) return false;
      if (onlyUpdates && !item.hasSourceUpdate) return false;
      if (q) {
        const hay = `${item.title} ${item.personalNotes} ${item.personalQuestions} ${item.tags.join(
          " "
        )} ${item.sourceTitle} ${item.moduleCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQuery, sourceFilter, onlyUpdates]);

  const handleCreateBlankNote = async (presetTitle?: string) => {
    const now = new Date().toISOString();
    const id = createVaultClientId("vault");
    const newItem: PersonalVaultItem = annotateVaultItemWithDiff({
      id,
      title: presetTitle || "新建个人理解与复盘笔记",
      entryKind: "project_note",
      moduleCode: "M1",
      tags: ["复盘"],
      wikilinks: [],
      personalNotes: "",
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
    setNotice({ ok: true, text: "已创建个人笔记条目（支持离线编辑与 [[双向链接]]）。" });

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

  const handleSaveSelected = async () => {
    if (!selectedItem) return;
    if (!draftTitle.trim()) {
      setNotice({ ok: false, text: "笔记标题不能为空。" });
      return;
    }
    setSaving(true);
    setNotice(null);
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
      wikilinks: extractWikilinks(`${draftNotes}\n${draftQuestions}`),
      personalNotes: draftNotes,
      personalQuestions: draftQuestions,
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
        setNotice({ ok: true, text: "已保存至本地与云端个人知识库。" });
      } catch {
        setNotice({ ok: true, text: "已保存在浏览器本地（云端稍后可继续同步）。" });
      }
    } else {
      setNotice({ ok: true, text: "已保存在本地知识库（登录后可跨设备同步）。" });
    }
    setSaving(false);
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

  const handleGenerateProposals = async () => {
    if (!session) {
      window.dispatchEvent(new CustomEvent("app:open-login"));
      return;
    }
    setOrganizerOpen(true);
    setGeneratingProposals(true);
    setProposalBanner(null);
    try {
      const res = await generateVaultProposalsApi();
      setProposals(res.proposals);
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
      onOpenKnowledgeBase?.(item.moduleCode);
      return;
    }
    if (item.sourceType === "unit" && item.moduleCode && item.moduleCode !== "General") {
      onOpenModule?.(item.moduleCode.toLowerCase(), item.sourceId || undefined);
      return;
    }
    if (item.sourceUrl.startsWith("http")) {
      window.open(item.sourceUrl, "_blank", "noopener,noreferrer");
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header Zone */}
      <div className="p-5 rounded-2xl bg-[#0b0f19] border border-white/12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-gemini-cyan">个人学习资产中心</span>
            <span aria-hidden="true">·</span>
            <span>Local-First 本地优先</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">共 {items.filter((i) => !i.archived).length} 条笔记</span>
            {updateCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300 font-medium tabular-nums">
                  {updateCount} 条来源已更新
                </span>
              </>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            我的知识库（可带走的个人认知资产）
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
            独立于教师只读课程库。每条笔记完整分离「我的理解与疑问」与「只读来源快照」，支持 Obsidian 双向链接语法、随时导出 Markdown/JSON 带走。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCreateBlankNote()}
            className="px-3.5 py-2 rounded-xl bg-gemini-cyan text-slate-950 text-xs font-semibold hover:opacity-90 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建笔记</span>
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
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-gemini-cyan" />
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
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-slate-300" />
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
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-slate-300" />
            <span>导入 .md / .json</span>
          </button>

          <button
            type="button"
            onClick={() => setOrganizerOpen((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              organizerOpen
                ? "bg-gemini-purple text-white border-gemini-purple"
                : "bg-gemini-purple/15 border-gemini-purple/40 text-purple-200 hover:bg-gemini-purple/25"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI 整理建议</span>
          </button>
        </div>
      </div>

      {/* Post-Expiry Retention Guarantee Banner */}
      {session?.hasExpiredPaidEntitlement && (
        <div className="p-3.5 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5 text-amber-100">
            <div className="font-semibold">
              您的付费订阅已于 {session.latestExpiredAt ? session.latestExpiredAt.slice(0, 10) : "近期"} 到期
            </div>
            <div className="text-amber-200/85">
              订阅已到期，但在您的账号正常存在期间，您仍可完整查看、编辑、检索并导出「我的知识库」中的所有内容（付费新课与 AI 助教调用已暂停）。
            </div>
          </div>
          {onOpenBilling && (
            <button
              type="button"
              onClick={onOpenBilling}
              className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-semibold cursor-pointer whitespace-nowrap shrink-0"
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
              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-400/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Preview-Before-Apply AI Organizer Drawer */}
      {organizerOpen && (
        <section className="p-4 sm:p-5 rounded-2xl border border-gemini-purple/40 bg-[#0d1222] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-mono text-purple-200">
                PREVIEW-BEFORE-APPLY · 人工确认才改写，支持随时一键撤销
              </div>
              <h2 className="text-sm font-bold text-white">
                AI 知识整理与双向链接建议队列
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={generatingProposals}
                onClick={() => void handleGenerateProposals()}
                className="px-3 py-1.5 rounded-lg bg-gemini-purple text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{generatingProposals ? "分析笔记中..." : "生成整理建议"}</span>
              </button>
              <button
                type="button"
                onClick={() => setOrganizerOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {proposalBanner && (
            <div className="p-3 rounded-xl border border-amber-400/35 bg-amber-500/10 text-xs text-amber-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{proposalBanner}</span>
            </div>
          )}

          {proposals.length === 0 ? (
            <p className="text-xs text-slate-400">
              点击上方「生成整理建议」，AI 将扫描您的云端笔记并生成标签、双向链接和归纳草案供您逐条审批；未点击「确认应用」前绝不会改写您的任何笔记。
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {proposals.map((prop) => {
                const targetNote = items.find((i) => i.id === prop.targetClientItemId);
                return (
                  <div
                    key={prop.id}
                    className="p-3.5 rounded-xl border border-white/12 bg-black/40 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{prop.title}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {prop.status === "pending"
                          ? "待确认"
                          : prop.status === "applied"
                          ? "已应用"
                          : prop.status === "reverted"
                          ? "已撤销"
                          : prop.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      目标笔记：{targetNote?.title || prop.targetClientItemId}
                    </div>
                    <p className="text-slate-300 leading-relaxed">{prop.rationale}</p>
                    <div className="p-2 rounded-lg bg-white/[0.03] border border-white/10 font-mono text-[11px] text-slate-200 space-y-1">
                      {prop.previewPayloadJson.suggestedTags &&
                        prop.previewPayloadJson.suggestedTags.length > 0 && (
                          <div>建议标签：{prop.previewPayloadJson.suggestedTags.join(" · ")}</div>
                        )}
                      {prop.previewPayloadJson.suggestedWikilink && (
                        <div>建议双向链接：[[{prop.previewPayloadJson.suggestedWikilink}]]</div>
                      )}
                      {prop.previewPayloadJson.suggestedSummaryAppend && (
                        <div className="text-slate-300">
                          建议补充：{prop.previewPayloadJson.suggestedSummaryAppend}
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      {prop.status === "pending" && (
                        <button
                          type="button"
                          disabled={applyingProposalId === prop.id}
                          onClick={() => void handleApplyProposal(prop.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-semibold cursor-pointer disabled:opacity-50"
                        >
                          确认应用
                        </button>
                      )}
                      {prop.status === "applied" && (
                        <button
                          type="button"
                          disabled={applyingProposalId === prop.id}
                          onClick={() => void handleRevertProposal(prop.id)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-200 font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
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

      {/* Main Split Workspace */}
      {items.filter((i) => !i.archived).length === 0 ? (
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0b0f19] border border-white/12 space-y-5">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-lg font-bold text-white">
              你的个人知识库还是空的 — 从下面任意一步开始沉淀
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              老师发布的公开专栏与课程讲义会在你保存时附带只读出处快照；所有个人理解、踩坑记录和未解疑问完全归属于你，随时可导出为 Obsidian 兼容的 Markdown。
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <button
              type="button"
              onClick={() => void handleCreateBlankNote()}
              className="p-4 rounded-xl border border-gemini-cyan/35 bg-gemini-cyan/[0.06] hover:bg-gemini-cyan/[0.1] text-left space-y-1.5 cursor-pointer transition-colors"
            >
              <FilePlus2 className="w-4 h-4 text-gemini-cyan" />
              <div className="text-sm font-bold text-white">新建第一条个人复盘笔记</div>
              <div className="text-slate-300 leading-relaxed">
                记录今天在练习中踩到的坑、你的模型判断标准或 [[双向链接]]。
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
              className="p-4 rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.06] text-left space-y-1.5 cursor-pointer transition-colors"
            >
              <BookMarked className="w-4 h-4 text-purple-300" />
              <div className="text-sm font-bold text-white">从公开专栏摘录并带出处保存</div>
              <div className="text-slate-300 leading-relaxed">
                打开主讲人专栏代表作，一键保存并测试来源版本更新提醒。
              </div>
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="p-4 rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.06] text-left space-y-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-emerald-300" />
              <div className="text-sm font-bold text-white">导入已有 .md / .json 笔记</div>
              <div className="text-slate-300 leading-relaxed">
                支持从 Obsidian Markdown 或导出备份直接导入并建立本地索引。
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Sidebar: Search, Source Filter & Note List */}
          <aside className="lg:col-span-4 space-y-3">
            <div className="p-3.5 rounded-2xl bg-[#0b0f19] border border-white/12 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索标题、笔记、标签或原文出处..."
                  aria-label="检索我的知识库"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-gemini-cyan"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: "all", label: "全部来源" },
                    { id: "blog", label: "专栏" },
                    { id: "teacher_kb", label: "教师库" },
                    { id: "unit", label: "课程单元" },
                    { id: "tutor", label: "助教" },
                    { id: "manual", label: "自建" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSourceFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      sourceFilter === tab.id
                        ? "bg-white text-slate-950 font-semibold"
                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-300 cursor-pointer">
                <span className="inline-flex items-center gap-1.5">
                  <FolderSync className="w-3.5 h-3.5 text-amber-300" />
                  <span>仅看有原文更新 ({updateCount})</span>
                </span>
                <input
                  type="checkbox"
                  checked={onlyUpdates}
                  onChange={(e) => setOnlyUpdates(e.target.checked)}
                  className="accent-amber-400 cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-2 max-h-[68vh] overflow-y-auto custom-scrollbar pr-0.5">
              {filteredItems.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#0b0f19] border border-white/10 text-center text-xs text-slate-400">
                  当前筛选条件下暂无笔记。
                </div>
              ) : (
                filteredItems.map((item) => {
                  const active = selectedItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                        active
                          ? "bg-[#11182c] border-gemini-cyan"
                          : "bg-[#0b0f19] border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                        <span>
                          {VAULT_SOURCE_TYPE_LABELS[item.sourceType]} · {item.moduleCode}
                        </span>
                        <span className="tabular-nums">{item.updatedAt.slice(0, 10)}</span>
                      </div>
                      <div className="text-sm font-semibold text-white leading-snug line-clamp-2">
                        {item.title}
                      </div>
                      {item.hasSourceUpdate && (
                        <div className="text-[11px] text-amber-300 font-medium inline-flex items-center gap-1">
                          <GitCompare className="w-3 h-3" />
                          <span>来源已更新至 {item.latestSourceVersion}</span>
                        </div>
                      )}
                      {item.tags.length > 0 && (
                        <div className="text-[11px] text-slate-400 truncate">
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
              <div className="p-10 rounded-2xl bg-[#0b0f19] border border-white/10 text-center text-xs text-slate-400">
                请从左侧选择一条个人笔记，或点击「新建笔记」。
              </div>
            ) : (
              <>
                {selectedItem.hasSourceUpdate && (
                  <div className="p-4 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-amber-200 inline-flex items-center gap-1.5">
                        <GitCompare className="w-4 h-4 text-amber-300" />
                        <span>
                          作者/课程源已更新至 {selectedItem.latestSourceVersion}（您当前保存的快照为{" "}
                          {selectedItem.sourceVersion}）
                        </span>
                      </div>
                      <div className="text-amber-100/80">
                        系统绝不自动覆写您的个人笔记；您可以对比新旧原文差异并自主选择处理方式。
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDiffModalOpen(true)}
                      className="px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      查看差异并决定同步方式
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                  {/* Pane 1: Learner-Owned Editable Note */}
                  <div className="xl:col-span-7 p-5 rounded-2xl bg-[#0b0f19] border border-white/12 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div className="text-xs font-mono text-gemini-cyan">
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
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/12 text-[11px] text-slate-300 cursor-pointer whitespace-nowrap"
                        >
                          导出此篇 .md
                        </button>
                        {confirmDeleteId === selectedItem.id ? (
                          <div className="flex items-center gap-1 text-[11px]">
                            <button
                              type="button"
                              onClick={() => void handleDeleteSelected(selectedItem.id)}
                              className="px-2 py-1 rounded bg-rose-500 text-white font-semibold cursor-pointer"
                            >
                              确认删除
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-white/10 text-slate-200 cursor-pointer"
                            >
                              取消
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedItem.id)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-200 cursor-pointer"
                            aria-label="删除此条笔记"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="block text-slate-400">笔记标题</label>
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => {
                            setDraftTitle(e.target.value);
                            setDirty(true);
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/15 text-sm font-semibold text-white focus:outline-none focus:border-gemini-cyan"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="space-y-1">
                          <label className="block text-slate-400">条目类型</label>
                          <select
                            value={draftKind}
                            onChange={(e) => {
                              setDraftKind(e.target.value as VaultEntryKind);
                              setDirty(true);
                            }}
                            className="w-full px-2.5 py-2 rounded-lg bg-black/50 border border-white/15 text-slate-100"
                          >
                            {(Object.keys(VAULT_ENTRY_KIND_LABELS) as VaultEntryKind[]).map((k) => (
                              <option key={k} value={k} className="bg-[#090d16]">
                                {VAULT_ENTRY_KIND_LABELS[k]}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-slate-400">关联模块</label>
                          <select
                            value={draftModuleCode}
                            onChange={(e) => {
                              setDraftModuleCode(e.target.value);
                              setDirty(true);
                            }}
                            className="w-full px-2.5 py-2 rounded-lg bg-black/50 border border-white/15 text-slate-100 font-mono"
                          >
                            {MODULE_OPTIONS.map((m) => (
                              <option key={m} value={m} className="bg-[#090d16]">
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-slate-400">标签（逗号分隔）</label>
                          <input
                            type="text"
                            value={draftTagsText}
                            onChange={(e) => {
                              setDraftTagsText(e.target.value);
                              setDirty(true);
                            }}
                            placeholder="例如：ACL, 踩坑, DoD"
                            className="w-full px-2.5 py-2 rounded-lg bg-black/50 border border-white/15 text-slate-100"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-slate-400">
                          我的理解与复盘（支持 Obsidian [[双向链接]]）
                        </label>
                        <textarea
                          rows={8}
                          value={draftNotes}
                          onChange={(e) => {
                            setDraftNotes(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="写下你的判断标准、代码踩坑总结，或使用 [[笔记标题]] 关联另一条笔记..."
                          className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-100 leading-relaxed focus:outline-none focus:border-gemini-cyan"
                        />
                      </div>

                      {currentWikilinks.length > 0 && (
                        <div className="space-y-1">
                          <div className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                            <Link2 className="w-3 h-3 text-gemini-cyan" />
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
                                  className="px-2.5 py-1 rounded-lg bg-gemini-cyan/10 hover:bg-gemini-cyan/20 border border-gemini-cyan/30 text-[11px] font-mono text-gemini-cyan cursor-pointer whitespace-nowrap"
                                >
                                  [[{wl}]] {exists ? "→" : "+"}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="block text-slate-400">我的待解问题 / 下次课堂提问</label>
                        <textarea
                          rows={3}
                          value={draftQuestions}
                          onChange={(e) => {
                            setDraftQuestions(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="记录还没彻底验证的疑问，课堂讨论或使用 AI 助教时直接带入..."
                          className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-xs text-slate-100 leading-relaxed focus:outline-none focus:border-gemini-cyan"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-mono text-slate-400">
                          {selectedItem.syncState === "synced" ? "已同步云端" : "本地优先存储"}
                          {dirty ? " · 有未保存更改" : ""}
                        </span>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleSaveSelected()}
                          className="px-4 py-2 rounded-xl bg-gemini-cyan text-slate-950 font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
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
                  <div className="xl:col-span-5 p-5 rounded-2xl bg-[#090d16] border border-white/10 space-y-3 text-xs">
                    <div className="border-b border-white/10 pb-3 space-y-1">
                      <div className="font-mono text-[11px] text-slate-400">
                        来源依据快照（只读锚点）
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {selectedItem.sourceTitle || VAULT_SOURCE_TYPE_LABELS[selectedItem.sourceType]}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                        <span>{VAULT_SOURCE_TYPE_LABELS[selectedItem.sourceType]}</span>
                        <span aria-hidden="true">·</span>
                        <span>保存版本 {selectedItem.sourceVersion || "v1.0"}</span>
                      </div>
                    </div>

                    {selectedItem.sourceUrl && (
                      <button
                        type="button"
                        onClick={() => handleOpenSourceLink(selectedItem)}
                        className="w-full px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/12 text-gemini-cyan font-mono text-[11px] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="truncate">打开原文出处：{selectedItem.sourceUrl}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}

                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400">
                        保存时摘录的原文/课程依据（只读，更新不会覆盖左侧笔记）：
                      </div>
                      <pre className="p-3 rounded-xl bg-black/50 border border-white/10 font-sans text-xs text-slate-300 whitespace-pre-wrap leading-relaxed max-h-[26rem] overflow-y-auto custom-scrollbar">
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
      {diffModalOpen && selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="来源版本更新差异对比"
        >
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-amber-400/40 bg-[#0b0f19] p-5 sm:p-6 space-y-4 text-xs custom-scrollbar">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div className="space-y-1">
                <div className="font-mono text-[11px] text-amber-300">
                  非破坏性来源同步 · {selectedItem.sourceVersion} → {selectedItem.latestSourceVersion}
                </div>
                <h2 className="text-lg font-bold text-white">
                  查看作者/课程原文更新差异
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDiffModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedItem.latestSourceChangelog && selectedItem.latestSourceChangelog.length > 0 && (
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.03] space-y-1">
                <div className="font-semibold text-white">本次版本更新说明：</div>
                <ul className="space-y-1 text-slate-300">
                  {selectedItem.latestSourceChangelog.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] text-slate-400">
                  您保存时的旧版快照 ({selectedItem.sourceVersion})
                </div>
                <pre className="p-3 rounded-xl bg-black/55 border border-white/10 font-sans text-slate-300 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto custom-scrollbar">
                  {selectedItem.sourceSnapshot || "（旧版快照为空）"}
                </pre>
              </div>
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] text-emerald-300">
                  最新原文内容 ({selectedItem.latestSourceVersion})
                </div>
                <pre className="p-3 rounded-xl bg-emerald-500/[0.05] border border-emerald-400/25 font-sans text-slate-100 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto custom-scrollbar">
                  {selectedItem.latestSourceSnapshot || "（暂无新增摘要）"}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={resolvingDiff}
                onClick={() => setDiffModalOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 cursor-pointer"
              >
                暂不处理
              </button>
              <button
                type="button"
                disabled={resolvingDiff}
                onClick={() => void handleResolveDiff("snapshot_only")}
                className="px-3.5 py-2 rounded-xl bg-gemini-cyan text-slate-950 font-semibold cursor-pointer disabled:opacity-50"
              >
                仅更新引用快照（保留我的笔记）
              </button>
              <button
                type="button"
                disabled={resolvingDiff}
                onClick={() => void handleResolveDiff("append_to_notes")}
                className="px-3.5 py-2 rounded-xl bg-emerald-400 text-slate-950 font-semibold cursor-pointer inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <span>将新要点追加到我的备注</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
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
