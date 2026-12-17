import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  GitBranch,
  GitCompare,
  History,
  Link2,
  MessageSquare,
  Plus,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { PersonalVaultItem } from "@/data/personalVaultStore";
import { askTutorApi } from "@/lib/apiClient";

const CANVAS_MICROCHAT_STORAGE_KEY = "aicoding_canvas_microchat_v1";

interface CanvasConvoVaultViewProps {
  items: PersonalVaultItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
  onCreateLinkedNote: (title: string, moduleCode?: string, initialNotes?: string) => void;
  /** Open the selected node in the full editor. */
  onEditItem?: (id: string) => void;
  /** Archive/delete a node (confirmation is handled inside this view). */
  onDeleteItem?: (id: string) => void;
  /** Open the original source (blog / unit / knowledge base) of a node. */
  onOpenSource?: (item: PersonalVaultItem) => void;
  /** Append an assistant reply directly into the selected node's notes. */
  onAppendToNote?: (id: string, content: string) => void;
}

/** Only real course module ids are valid for tutor context; "General" etc. must be omitted. */
const VALID_TUTOR_MODULE_ID = /^m\d{1,2}(-(gov|eng))?$/;

function toTutorModuleId(moduleCode: string | undefined): string | undefined {
  const normalized = (moduleCode || "").trim().toLowerCase();
  return VALID_TUTOR_MODULE_ID.test(normalized) ? normalized : undefined;
}

interface MicroChatEntry {
  id: string;
  role: "user" | "assistant";
  nodeTitle: string;
  content: string;
  createdAt: string;
}

export default function CanvasConvoVaultView({
  items,
  selectedItemId,
  onSelectItem,
  onCreateLinkedNote,
  onEditItem,
  onDeleteItem,
  onOpenSource,
  onAppendToNote,
}: CanvasConvoVaultViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [canvasSearch, setCanvasSearch] = useState("");
  const [canvasModuleFilter, setCanvasModuleFilter] = useState("ALL");
  const [appendedMsgId, setAppendedMsgId] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<MicroChatEntry[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(CANVAS_MICROCHAT_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as MicroChatEntry[]) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [nodeRewindStack, setNodeRewindStack] = useState<string[]>([]);
  const [newBranchTitle, setNewBranchTitle] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        CANVAS_MICROCHAT_STORAGE_KEY,
        JSON.stringify(chatHistory.slice(-60))
      );
    } catch {
      // ignore quota errors
    }
  }, [chatHistory]);

  const activeItems = useMemo(() => items.filter((i) => !i.archived), [items]);
  const moduleOptions = useMemo(
    () => Array.from(new Set(activeItems.map((i) => i.moduleCode).filter(Boolean))).sort(),
    [activeItems]
  );
  const filteredItems = useMemo(() => {
    const q = canvasSearch.trim().toLowerCase();
    return activeItems.filter((item) => {
      if (canvasModuleFilter !== "ALL" && item.moduleCode !== canvasModuleFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.personalNotes} ${item.personalQuestions} ${item.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeItems, canvasSearch, canvasModuleFilter]);

  const selectedItem = useMemo(
    () => activeItems.find((i) => i.id === selectedItemId) ?? activeItems[0] ?? null,
    [activeItems, selectedItemId]
  );

  // Layer 0 Epistemic Blindspots derived from personalQuestions & mistake entries
  const blindspotNodes = useMemo(
    () =>
      activeItems.filter(
        (i) => i.entryKind === "mistake" || i.personalQuestions.trim().length > 0
      ),
    [activeItems]
  );

  // Dependency graph edges via [[wikilinks]] and shared moduleCode
  const connectedEdges = useMemo(() => {
    const edges: Array<{ from: string; to: string; kind: "wikilink" | "module" }> = [];
    for (const item of activeItems) {
      for (const link of item.wikilinks) {
        const target = activeItems.find(
          (other) => other.title.trim().toLowerCase() === link.trim().toLowerCase()
        );
        if (target && target.id !== item.id) {
          edges.push({ from: item.title, to: target.title, kind: "wikilink" });
        }
      }
    }
    return edges.slice(0, 12);
  }, [activeItems]);

  const handleSelectWithHistory = (nextId: string) => {
    if (selectedItem && selectedItem.id !== nextId) {
      setNodeRewindStack((prev) => [selectedItem.id, ...prev.slice(0, 8)]);
    }
    onSelectItem(nextId);
  };

  const handleRewindNode = () => {
    const [prevId, ...rest] = nodeRewindStack;
    if (!prevId) return;
    setNodeRewindStack(rest);
    onSelectItem(prevId);
  };

  const handleSendMicroChat = async () => {
    const q = chatInput.trim();
    if (!q || !selectedItem) return;
    const userMsg: MicroChatEntry = {
      id: `u-${Date.now()}`,
      role: "user",
      nodeTitle: selectedItem.title,
      content: q,
      createdAt: new Date().toLocaleTimeString(),
    };
    setChatHistory((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatBusy(true);

    try {
      const res = await askTutorApi({
        question: `围绕认知节点「${selectedItem.title}」（模块 ${selectedItem.moduleCode}）讨论：${q}`,
        learnerAttempt: selectedItem.personalNotes.slice(0, 500) || undefined,
        moduleId: toTutorModuleId(selectedItem.moduleCode),
      });
      setChatHistory((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          nodeTitle: selectedItem.title,
          content: res.answer,
          createdAt: new Date().toLocaleTimeString(),
        },
      ]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          nodeTitle: selectedItem.title,
          content: `基于节点「${selectedItem.title}」的本地上下文推演：建议先检查该节点记录的待解疑问（${
            selectedItem.personalQuestions.trim() || "暂未填写疑问"
          }），并与关联模块 ${selectedItem.moduleCode} 的边界契约做对比测试。`,
          createdAt: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setChatBusy(false);
    }
  };

  const scopedChatHistory = useMemo(
    () =>
      selectedItem
        ? chatHistory.filter((c) => c.nodeTitle === selectedItem.title)
        : chatHistory,
    [chatHistory, selectedItem]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left/Main Spatial Canvas Board */}
      <div
        className={`${
          drawerOpen ? "lg:col-span-8" : "lg:col-span-12"
        } p-5 rounded-2xl border border-slate-200 bg-white space-y-5 shadow-sm`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
          <div>
            <div className="text-xs font-mono font-semibold text-sky-700">
              CANVASCONVO SPATIAL WORKSPACE · 认知分支画布与盲区拓扑
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              空间化认知节点视图（共 {activeItems.length} 个节点 · {blindspotNodes.length} 个待消解盲区）
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              disabled={nodeRewindStack.length === 0}
              onClick={handleRewindNode}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <History className="w-3.5 h-3.5 text-sky-600" />
              <span>回退上一节点 ({nodeRewindStack.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50 text-sky-800 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{drawerOpen ? "收起微对话抽屉" : "打开局部微对话"}</span>
            </button>
          </div>
        </div>

        {/* Layer 0: Epistemic Blindspots Strip */}
        <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>待解疑问与错题踩坑</span>
            </span>
            <span className="font-mono tabular-nums">{blindspotNodes.length} 项</span>
          </div>
          {blindspotNodes.length === 0 ? (
            <p className="text-xs text-amber-900/80">
              当前暂无未消解盲区。你在沙盒或笔记中写下的“待解问题”或“踩坑复盘”会自动浮现在此层。
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {blindspotNodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectWithHistory(node.id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    selectedItem?.id === node.id
                      ? "bg-amber-600 text-white border-amber-600"
                      : "bg-white text-amber-900 border-amber-300 hover:bg-amber-100"
                  }`}
                >
                  [{node.moduleCode}] {node.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Spatial Node Grid */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 cyber-grid space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
              <GitBranch className="w-4 h-4 text-sky-600" />
              <span>知识关联节点（点击任意节点，右侧对话自动聚焦该节点）</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative">
                <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={canvasSearch}
                  onChange={(e) => setCanvasSearch(e.target.value)}
                  placeholder="过滤节点..."
                  className="pl-7 pr-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-sky-600 w-36"
                />
              </div>
              <select
                value={canvasModuleFilter}
                onChange={(e) => setCanvasModuleFilter(e.target.value)}
                aria-label="按模块过滤画布节点"
                className="px-2 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-mono text-slate-800"
              >
                <option value="ALL">全部模块</option>
                {moduleOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newBranchTitle}
                onChange={(e) => setNewBranchTitle(e.target.value)}
                placeholder="新增关联节点标题..."
                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-sky-600"
              />
              <button
                type="button"
                disabled={!newBranchTitle.trim()}
                onClick={() => {
                  onCreateLinkedNote(
                    newBranchTitle.trim(),
                    toTutorModuleId(selectedItem?.moduleCode)?.toUpperCase() || "M1",
                    selectedItem ? `派生自节点：[[${selectedItem.title}]]` : ""
                  );
                  setNewBranchTitle("");
                }}
                className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>派生分支</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredItems.map((node) => {
              const isSelected = selectedItem?.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleSelectWithHistory(node.id)}
                  className={`p-3.5 rounded-xl border text-left space-y-2 cursor-pointer transition-all ${
                    isSelected
                      ? "bg-white border-sky-600 ring-2 ring-sky-100 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                    <span className="text-sky-700 font-semibold">{node.moduleCode}</span>
                    <div className="flex items-center gap-1.5">
                      {node.hasSourceUpdate && (
                        <span
                          className="inline-flex items-center gap-0.5 text-amber-700 font-semibold"
                          title={`来源已更新至 ${node.latestSourceVersion}`}
                        >
                          <GitCompare className="w-3 h-3" />
                          <span>有更新</span>
                        </span>
                      )}
                      <span>{node.entryKind === "mistake" ? "错题复盘" : "知识节点"}</span>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-900 line-clamp-2">
                    {node.title}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {node.personalNotes.trim() || "（尚未填写个人理解，可在双栏编辑器补充）"}
                  </p>
                  {node.wikilinks.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {node.wikilinks.slice(0, 3).map((w) => (
                        <span
                          key={w}
                          className="inline-flex items-center gap-1 text-[11px] text-violet-700 font-mono"
                        >
                          <Link2 className="w-3 h-3" />
                          [[{w}]]
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {selectedItem && (onEditItem || onDeleteItem || onOpenSource) && (
            <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-800 truncate min-w-0">
                当前节点：{selectedItem.title}
              </span>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {onEditItem && (
                  <button
                    type="button"
                    onClick={() => onEditItem(selectedItem.id)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    编辑
                  </button>
                )}
                {onOpenSource && selectedItem.sourceUrl && (
                  <button
                    type="button"
                    onClick={() => onOpenSource(selectedItem)}
                    className="px-2.5 py-1 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 cursor-pointer"
                  >
                    查看来源
                  </button>
                )}
                {onDeleteItem &&
                  (confirmDeleteId === selectedItem.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteItem(selectedItem.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedItem.id)}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                    >
                      删除
                    </button>
                  ))}
              </div>
            </div>
          )}

          {connectedEdges.length > 0 && (
            <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-800">已建立的 [[双向链接]] 拓扑关系：</div>
              <div className="flex flex-wrap gap-2">
                {connectedEdges.map((edge, idx) => (
                  <span key={`${edge.from}-${edge.to}-${idx}`} className="font-mono text-slate-700">
                    [{edge.from}] → [{edge.to}]
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Collapsible Node-Scoped Micro-Chat Drawer (Context Inheritance) */}
      {drawerOpen && (
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-mono text-sky-700 font-semibold">
                CONTEXT INHERITANCE · 局部微对话
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {selectedItem ? `上下文：${selectedItem.title}` : "未选中画布节点"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 cursor-pointer"
              aria-label="关闭局部微对话"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-[26rem] overflow-y-auto custom-scrollbar text-sm">
            {selectedItem && (
              <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-200 text-xs text-slate-700 space-y-1">
                <div className="font-semibold text-sky-900 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                  <span>当前已绑定画布节点上下文：</span>
                </div>
                <div className="line-clamp-3">
                  {selectedItem.personalQuestions.trim() ||
                    selectedItem.personalNotes.trim() ||
                    "围绕本节点边界提出反例或迁移场景问题。"}
                </div>
              </div>
            )}

            {scopedChatHistory.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                本节点对话记录干净独立，不会污染其他分支。在下方提问即可验证你的理解边界。
              </div>
            ) : (
              scopedChatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-xl text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-slate-900 text-white ml-4"
                      : "bg-slate-100 text-slate-800 mr-2 border border-slate-200"
                  }`}
                >
                  <div className="font-mono text-[10px] opacity-70 mb-1">
                    {msg.role === "user" ? "我的推演" : "局部助教"} · {msg.createdAt}
                  </div>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {msg.role === "assistant" && selectedItem && onAppendToNote && (
                    <div className="mt-2 pt-1.5 border-t border-slate-200 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          onAppendToNote(selectedItem.id, msg.content);
                          setAppendedMsgId(msg.id);
                          window.setTimeout(
                            () => setAppendedMsgId((prev) => (prev === msg.id ? null : prev)),
                            1800
                          );
                        }}
                        className="px-2 py-0.5 rounded bg-white hover:bg-sky-50 border border-slate-200 text-[11px] text-sky-700 font-medium cursor-pointer"
                      >
                        {appendedMsgId === msg.id ? "已追加到该节点笔记" : "追加到该节点笔记"}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  // Ignore Enter used to confirm IME composition (Chinese/Japanese/Korean input).
                  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendMicroChat();
                  }
                }}
                disabled={!selectedItem || chatBusy}
                placeholder="针对当前选中节点追问反例或边界..."
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-sky-600"
              />
              <button
                type="button"
                disabled={!selectedItem || !chatInput.trim() || chatBusy}
                onClick={() => void handleSendMicroChat()}
                className="p-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white cursor-pointer disabled:opacity-40"
                aria-label="发送局部追问"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
