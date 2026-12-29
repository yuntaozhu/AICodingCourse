import { useState } from "react";
import { FileCode2, Folder } from "lucide-react";

export type FileChange = "added" | "modified" | "deleted" | "same" | "highlight";

export interface FileNode {
  path: string;
  change?: FileChange;
  note?: string;
}

interface SlideFileTreeDiffProps {
  leftTitle: string;
  rightTitle: string;
  left: FileNode[];
  right: FileNode[];
  className?: string;
}

const CHANGE_STYLE: Record<FileChange, { cls: string; mark: string }> = {
  added: { cls: "text-emerald-300", mark: "+" },
  modified: { cls: "text-amber-300", mark: "~" },
  deleted: { cls: "text-rose-300 line-through", mark: "−" },
  same: { cls: "text-slate-300", mark: " " },
  highlight: { cls: "text-cyan-300 font-semibold", mark: "▸" },
};

function Tree({
  title,
  nodes,
  onPick,
  picked,
}: {
  title: string;
  nodes: FileNode[];
  onPick: (n: FileNode) => void;
  picked?: FileNode;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#05070d] p-3 min-w-0">
      <div className="mb-2 text-[11px] font-mono font-semibold text-slate-400">{title}</div>
      <ul className="space-y-0.5 font-mono text-[12px]">
        {nodes.map((n) => {
          const depth = n.path.split("/").filter(Boolean).length - 1;
          const isDir = n.path.endsWith("/");
          const name = n.path.split("/").filter(Boolean).pop() + (isDir ? "/" : "");
          const style = CHANGE_STYLE[n.change ?? "same"];
          return (
            <li key={n.path}>
              <button
                type="button"
                onClick={() => onPick(n)}
                className={`flex w-full items-center gap-1.5 rounded px-1 text-left hover:bg-white/5 cursor-pointer ${
                  picked === n ? "bg-white/10" : ""
                }`}
                style={{ paddingLeft: depth * 14 + 4 }}
              >
                <span className="w-3 text-slate-500">{style.mark}</span>
                {isDir ? (
                  <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                ) : (
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <span className={`truncate ${style.cls}`}>{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * 文件树前后对比：新增、修改、删除用颜色标出，点击文件显示说明。
 */
export default function SlideFileTreeDiff({ leftTitle, rightTitle, left, right, className = "" }: SlideFileTreeDiffProps) {
  const [picked, setPicked] = useState<FileNode | undefined>(right.find((n) => n.note) ?? left.find((n) => n.note));
  return (
    <div className={`space-y-2 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Tree title={leftTitle} nodes={left} onPick={setPicked} picked={picked} />
        <Tree title={rightTitle} nodes={right} onPick={setPicked} picked={picked} />
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
        <span className="text-emerald-300">+ 新增</span>
        <span className="text-amber-300">~ 修改</span>
        <span className="text-rose-300">− 删除</span>
        <span className="text-cyan-300">▸ 重点</span>
        <span className="ml-auto text-slate-200">
          {picked?.note ? (
            <>
              <code className="text-cyan-300">{picked.path}</code>：{picked.note}
            </>
          ) : (
            "点击文件查看说明"
          )}
        </span>
      </div>
    </div>
  );
}
