import { useEffect, useMemo, useState } from "react";
import { GraphCanvas, type GraphEdge, type GraphNode } from "reagraph";
import { ArrowRight, Network } from "lucide-react";
import { BLOG_CONCEPTS } from "@/data/blogConcepts";
import {
  listOntologySlugsInBrowser,
  loadOntologyBySlug,
} from "@/data/ontology/loader";
import type { KnowledgeOntology } from "@/data/ontology/schema";

interface GlobalOntologyGraphProps {
  onOpenPost: (slug: string) => void;
}

interface SelectedNodeInfo {
  id: string;
  label: string;
  summary: string;
  postSlug?: string;
}

/**
 * 全站跨文章 WebGL 本体知识网络（基于 reagraph），聚合所有已配置本体与核心概念锚点。
 */
export default function GlobalOntologyGraph({
  onOpenPost,
}: GlobalOntologyGraphProps) {
  const [ontologies, setOntologies] = useState<KnowledgeOntology[]>([]);
  const [selected, setSelected] = useState<SelectedNodeInfo | null>(null);

  useEffect(() => {
    let cancelled = false;
    const slugs = listOntologySlugsInBrowser();
    Promise.all(slugs.map((s) => loadOntologyBySlug(s).catch(() => null)))
      .then((list) => {
        if (!cancelled) {
          setOntologies(list.filter((x): x is KnowledgeOntology => Boolean(x)));
        }
      })
      .catch(() => {
        if (!cancelled) setOntologies([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { nodes, edges, infoMap } = useMemo(() => {
    const gNodes: GraphNode[] = [];
    const gEdges: GraphEdge[] = [];
    const meta = new Map<string, SelectedNodeInfo>();

    for (const ont of ontologies) {
      const postNodeId = `post:${ont.slug}`;
      const shortTitle = ont.slug.replace(/-/g, " ").slice(0, 26);
      gNodes.push({
        id: postNodeId,
        label: shortTitle,
        fill: "#0284c7",
      });
      meta.set(postNodeId, {
        id: postNodeId,
        label: shortTitle,
        summary: ont.thesis,
        postSlug: ont.slug,
      });

      for (const entity of ont.entities) {
        const entNodeId = `${ont.slug}:${entity.id}`;
        gNodes.push({
          id: entNodeId,
          label: entity.label,
          fill:
            entity.epistemicStatus === "fact"
              ? "#0ea5e9"
              : entity.epistemicStatus === "verified_experience"
                ? "#10b981"
                : "#f59e0b",
        });
        meta.set(entNodeId, {
          id: entNodeId,
          label: entity.label,
          summary: entity.summary,
          postSlug: ont.slug,
        });
        gEdges.push({
          id: `e:${postNodeId}->${entNodeId}`,
          source: postNodeId,
          target: entNodeId,
          label: entity.type,
        });
      }

      for (const rel of ont.relations) {
        gEdges.push({
          id: `r:${ont.slug}:${rel.from}->${rel.to}`,
          source: `${ont.slug}:${rel.from}`,
          target: `${ont.slug}:${rel.to}`,
          label: rel.predicate,
        });
      }
    }

    // 关联跨文章概念词库节点
    for (const concept of BLOG_CONCEPTS.slice(0, 8)) {
      const cid = `concept:${concept.slug}`;
      gNodes.push({
        id: cid,
        label: concept.term,
        fill: "#6366f1",
      });
      meta.set(cid, {
        id: cid,
        label: concept.term,
        summary: concept.summary,
      });
      for (const ont of ontologies) {
        const hay = `${ont.thesis} ${ont.entities.map((e) => `${e.label} ${e.summary}`).join(" ")}`.toLowerCase();
        if (concept.aliases.some((a) => hay.includes(a.toLowerCase()))) {
          gEdges.push({
            id: `c:${cid}->${ont.slug}`,
            source: cid,
            target: `post:${ont.slug}`,
            label: "概念锚定",
          });
        }
      }
    }

    return { nodes: gNodes, edges: gEdges, infoMap: meta };
  }, [ontologies]);

  if (ontologies.length === 0) return null;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">
            全站跨文章概念网络（WebGL · {nodes.length} 节点 / {edges.length} 关系）
          </h2>
        </div>
        <span className="text-[11px] text-slate-500">
          蓝=文章/事实 · 绿=经验 · 琥珀=猜想 · 紫=概念锚点（点击节点查看）
        </span>
      </div>

      <div className="relative h-[420px] w-full bg-slate-950">
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          layoutType="forceDirected2d"
          onNodeClick={(node) => {
            const info = infoMap.get(node.id);
            if (info) setSelected(info);
          }}
        />
      </div>

      {selected && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs">
          <div className="max-w-2xl">
            <div className="font-bold text-slate-900">{selected.label}</div>
            <p className="mt-0.5 text-slate-600">{selected.summary}</p>
          </div>
          {selected.postSlug && (
            <button
              type="button"
              onClick={() => onOpenPost(selected.postSlug!)}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 font-medium text-white hover:bg-sky-700"
            >
              <span>打开关联文章</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
