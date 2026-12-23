import { useCallback, useState } from "react";
import { Tldraw, createShapeId, toRichText, type Editor } from "tldraw";
import "tldraw/tldraw.css";
import { Download, X } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";

interface OntologyWhiteboardProps {
  ontology: KnowledgeOntology;
  onClose: () => void;
}

/**
 * 基于 tldraw 的可分叉与批注白板：将文章本体实体注入无限画布，支持读者拖拽重构、手写批注与导出 JSON 快照。
 */
export default function OntologyWhiteboard({
  ontology,
  onClose,
}: OntologyWhiteboardProps) {
  const [editorRef, setEditorRef] = useState<Editor | null>(null);

  const handleMount = useCallback(
    (editor: Editor) => {
      setEditorRef(editor);
      const existing = editor.getCurrentPageShapes();
      if (existing.length > 0) return;

      const shapes = ontology.entities.slice(0, 12).map((entity, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const color: "blue" | "green" | "orange" =
          entity.epistemicStatus === "fact"
            ? "blue"
            : entity.epistemicStatus === "verified_experience"
              ? "green"
              : "orange";
        return {
          id: createShapeId(`ont-${entity.id}`),
          type: "geo" as const,
          x: 60 + col * 270,
          y: 60 + row * 140,
          props: {
            geo: "rectangle" as const,
            w: 230,
            h: 92,
            color,
            richText: toRichText(`[${entity.type}] ${entity.label}`),
          },
        };
      });

      editor.createShapes(shapes);
      editor.zoomToFit({ animation: { duration: 250 } });
    },
    [ontology.entities]
  );

  const handleExportSnapshot = () => {
    if (!editorRef) return;
    const snapshot = editorRef.getSnapshot();
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ontology.slug}-whiteboard-fork.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <div>
          <span className="font-bold text-slate-900">
            交互推演白板（Fork & 批注）
          </span>
          <span className="ml-2 text-slate-500">
            可自由拖拽节点、手写连线并导出你的本地推演快照
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出白板 JSON</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-800"
          >
            <X className="h-3.5 w-3.5" />
            <span>退出白板</span>
          </button>
        </div>
      </div>

      <div className="flex-1 w-full">
        <Tldraw onMount={handleMount} />
      </div>
    </div>
  );
}
