import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Download,
  GitBranch,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  compileOntologyToMdcRule,
  compileOntologyToObsidianMarkdown,
} from "@/data/ontology/compiler";
import {
  getCourseDisplayMeta,
  getModuleDisplayMeta,
} from "@/data/ontology/courseOntologyLabels";
import {
  listCourseOntologySlugsInBrowser,
  listModuleOntologySlugsInBrowser,
  loadCourseOntology,
  loadModuleOntology,
} from "@/data/ontology/loader";
import {
  getOntologyProgressSnapshot,
  toggleOntologyBoundaryMastered,
} from "@/data/ontology/ontologyProgressStore";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import { buildVaultMarkdownBundle, type PersonalVaultItem } from "@/data/personalVaultStore";
import { buildZipBytes } from "@/data/zipBuilder";

interface VaultCourseOntologyPanelProps {
  vaultItems: PersonalVaultItem[];
  onOpenModule?: (moduleId: string) => void;
}

type NodeStatus = "mastered" | "review" | "unstarted";

export default function VaultCourseOntologyPanel({
  vaultItems,
  onOpenModule,
}: VaultCourseOntologyPanelProps) {
  const [moduleOntologies, setModuleOntologies] = useState<KnowledgeOntology[]>([]);
  const [courseOntologies, setCourseOntologies] = useState<KnowledgeOntology[]>([]);
  const [snapshot, setSnapshot] = useState(() => getOntologyProgressSnapshot());
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const modIds = listModuleOntologySlugsInBrowser();
    const courseSlugs = listCourseOntologySlugsInBrowser();

    void Promise.all([
      Promise.all(modIds.map((id) => loadModuleOntology(id).catch(() => null))),
      Promise.all(courseSlugs.map((slug) => loadCourseOntology(slug).catch(() => null))),
    ]).then(([mods, courses]) => {
      if (cancelled) return;
      setModuleOntologies(mods.filter((x): x is KnowledgeOntology => Boolean(x)));
      setCourseOntologies(courses.filter((x): x is KnowledgeOntology => Boolean(x)));
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const entries = useMemo(() => {
    const guesses = Object.values(snapshot.guesses);
    const toEntry = (ont: KnowledgeOntology, scope: "module" | "course") => {
      const scopeKey = `${scope}:${ont.slug}`;
      const mastered = snapshot.masteredScopes.includes(scopeKey);
      const scopeGuesses = guesses.filter((g) => g.scopeKey === scopeKey);
      const hasWrongGuess = scopeGuesses.some((g) => !g.correct);
      const status: NodeStatus = mastered
        ? "mastered"
        : hasWrongGuess
          ? "review"
          : "unstarted";
      const title =
        scope === "module"
          ? getModuleDisplayMeta(ont.slug).shortTitle
          : getCourseDisplayMeta(ont.slug).title;
      return {
        scope,
        scopeKey,
        title,
        ont,
        status,
        guessCount: scopeGuesses.length,
        correctCount: scopeGuesses.filter((g) => g.correct).length,
      };
    };

    return [
      ...moduleOntologies.map((m) => toEntry(m, "module")),
      ...courseOntologies.map((c) => toEntry(c, "course")),
    ];
  }, [moduleOntologies, courseOntologies, snapshot]);

  const counts = useMemo(() => {
    return {
      mastered: entries.filter((e) => e.status === "mastered").length,
      review: entries.filter((e) => e.status === "review").length,
      unstarted: entries.filter((e) => e.status === "unstarted").length,
    };
  }, [entries]);

  const handleToggleMastered = (scopeKey: string) => {
    toggleOntologyBoundaryMastered(scopeKey);
    setSnapshot(getOntologyProgressSnapshot());
  };

  const handleExportObsidianZip = () => {
    setExporting(true);
    try {
      const files: Array<{ path: string; content: string }> = [];
      const indexLines: string[] = [
        "# Coding Everything · 个人第二外脑课程本体包",
        "",
        `> 导出时间：${new Date().toISOString().slice(0, 10)} | 已掌握边界：${counts.mastered} | 待复习故障：${counts.review} | 总节点：${entries.length}`,
        "",
        "## 待复习的「先猜易错」边界",
      ];

      const reviewEntries = entries.filter((e) => e.status === "review");
      if (reviewEntries.length === 0) {
        indexLines.push("- 暂无待复习错题边界。");
      } else {
        for (const item of reviewEntries) {
          indexLines.push(`- ⚠️ [[${item.scope}-${item.ont.slug}]] — ${item.title}`);
        }
      }

      indexLines.push("", "## 全部课程与底座本体索引");
      for (const item of entries) {
        const mark =
          item.status === "mastered" ? "✅" : item.status === "review" ? "⚠️" : "⬜";
        indexLines.push(`- ${mark} [[${item.scope}-${item.ont.slug}]] · ${item.title}`);

        const folder = item.scope === "module" ? "modules" : "courses";
        files.push({
          path: `${folder}/${item.scope}-${item.ont.slug}.md`,
          content: compileOntologyToObsidianMarkdown(item.ont, item.title),
        });
        files.push({
          path: `rules/${item.scope}-${item.ont.slug}.mdc`,
          content: compileOntologyToMdcRule(item.ont, item.title),
        });
      }

      files.unshift({ path: "00-INDEX.md", content: indexLines.join("\n") });

      const activeVaultItems = vaultItems.filter((i) => !i.archived);
      if (activeVaultItems.length > 0) {
        files.push({
          path: "vault-notes/my-personal-vault.md",
          content: buildVaultMarkdownBundle(vaultItems),
        });
      }

      files.push({
        path: "ontology-progress.json",
        content: JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            progress: snapshot,
            counts,
          },
          null,
          2
        ),
      });

      const zipBytes = buildZipBytes(files);
      const blob = new Blob([zipBytes as unknown as BlobPart], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `second-brain-ontology-vault-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 顶部概览与一键导出 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-700">
            <GitBranch className="w-3.5 h-3.5" />
            <span>MY ONTOLOGY BRAIN · 个人课程知识本体图谱</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            汇总你在 14 门底座模块与 12 门专题课中的「先猜复盘」与「边界掌握」状态，一键打包为本地 Obsidian 双链 + `.mdc` 规则外脑包。
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-0.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              已掌握边界 {counts.mastered}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-0.5 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              待复习故障 {counts.review}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 px-2.5 py-0.5 font-medium">
              <Circle className="w-3 h-3" />
              未练习 {counts.unstarted}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportObsidianZip}
          disabled={exporting || entries.length === 0}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? "正在打包…" : "一键下载 Obsidian 外脑包 (.zip)"}</span>
        </button>
      </div>

      {/* 底座与专题课本体卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {entries.map((item) => {
          const borderClass =
            item.status === "mastered"
              ? "border-emerald-200 bg-emerald-50/30"
              : item.status === "review"
                ? "border-amber-200 bg-amber-50/40"
                : "border-slate-200 bg-white";
          const statusLabel =
            item.status === "mastered"
              ? "已掌握边界"
              : item.status === "review"
                ? "需复习故障"
                : "未练习";
          const badgeClass =
            item.status === "mastered"
              ? "bg-emerald-100 text-emerald-800"
              : item.status === "review"
                ? "bg-amber-100 text-amber-800"
                : "bg-slate-100 text-slate-600";

          return (
            <div
              key={item.scopeKey}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${borderClass}`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-500">
                    {item.scope === "module" ? (
                      <Layers className="w-3 h-3 text-sky-600" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                    )}
                    {item.scope === "module" ? "通用底座" : "专题实战"}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${badgeClass}`}>
                    {statusLabel}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{item.ont.thesis}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs">
                <button
                  type="button"
                  onClick={() => handleToggleMastered(item.scopeKey)}
                  className="text-slate-700 hover:text-slate-900 font-medium cursor-pointer"
                >
                  {item.status === "mastered" ? "取消掌握标记" : "标记已掌握"}
                </button>
                {item.scope === "module" && onOpenModule && (
                  <button
                    type="button"
                    onClick={() => onOpenModule(item.ont.slug)}
                    className="text-sky-700 hover:text-sky-800 font-semibold cursor-pointer"
                  >
                    进入模块 →
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
