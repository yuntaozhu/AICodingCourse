import { useState } from "react";
import { Check, NotebookPen, X } from "lucide-react";
import type { PersonalVaultItem } from "@/data/personalVaultStore";
import { updateVaultItemQuickNote } from "@/lib/vaultClipClient";

interface VaultQuickNotePopoverProps {
  item: PersonalVaultItem;
  isSignedIn?: boolean;
  alreadyExisted?: boolean;
  onClose: () => void;
  onOpenVault?: (itemId: string) => void;
}

export default function VaultQuickNotePopover({
  item,
  isSignedIn,
  alreadyExisted = false,
  onClose,
  onOpenVault,
}: VaultQuickNotePopoverProps) {
  const [noteText, setNoteText] = useState(item.personalNotes || "");
  const [questionText, setQuestionText] = useState(item.personalQuestions || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveQuickNote = async () => {
    setSaving(true);
    await updateVaultItemQuickNote(
      item.id,
      {
        personalNotes: noteText.trim(),
        personalQuestions: questionText.trim(),
      },
      isSignedIn
    );
    setSaving(false);
    setSaved(true);
    window.setTimeout(() => {
      onClose();
    }, 900);
  };

  return (
    <div
      role="dialog"
      aria-label="随手记一句批注"
      className="fixed bottom-5 right-5 z-50 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-sky-200 bg-white p-4 shadow-xl space-y-3 text-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{alreadyExisted ? "已在「我的知识库」中" : "已存入「我的知识库」"}</span>
          </div>
          <div className="font-medium text-slate-900 truncate" title={item.title}>
            {item.title}
          </div>
          {!isSignedIn && (
            <div className="text-[11px] text-amber-700">
              已暂存在本机浏览器，登录后自动同步到云端。
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭随手批注"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2">
        <textarea
          rows={2}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="顺手记一句你的理解、适用场景或准备怎么用..."
          className="w-full p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white"
        />
        <input
          type="text"
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          placeholder="有没搞懂的地方？记一句待解疑问（可选）"
          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white"
        />
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            onClose();
            if (onOpenVault) {
              onOpenVault(item.id);
            } else {
              window.dispatchEvent(
                new CustomEvent("app:open-vault", { detail: { itemId: item.id } })
              );
            }
          }}
          className="inline-flex items-center gap-1 text-sky-700 hover:text-sky-900 font-medium cursor-pointer"
        >
          <NotebookPen className="w-3.5 h-3.5" />
          <span>打开我的知识库</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            先跳过
          </button>
          <button
            type="button"
            disabled={saving || saved}
            onClick={() => void handleSaveQuickNote()}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer disabled:opacity-60"
          >
            {saved ? "已补充" : saving ? "保存中..." : "保存批注"}
          </button>
        </div>
      </div>
    </div>
  );
}
