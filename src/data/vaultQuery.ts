import { compileVaultIndexMarkdown, type PersonalVaultItem } from "./personalVaultStore";

export interface VaultQueryHit {
  item: PersonalVaultItem;
  score: number;
  matchedFields: string[];
  snippet: string;
}

export interface VaultQueryResult {
  query: string;
  hits: VaultQueryHit[];
  indexPreview: string;
  groundedContextPrompt: string;
}

function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s,，。；;、/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 1);
}

function extractSnippet(text: string, terms: string[]): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();
  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx >= 0) {
      const start = Math.max(0, idx - 32);
      const end = Math.min(clean.length, idx + term.length + 96);
      return `${start > 0 ? "…" : ""}${clean.slice(start, end)}${end < clean.length ? "…" : ""}`;
    }
  }
  return clean.slice(0, 120) + (clean.length > 120 ? "…" : "");
}

/**
 * 确定性知识库索引检索（Query 阶段）：不消耗大模型 Token，按标题/标签/批注/快照打分并生成可引用上下文。
 */
export function queryPersonalVault(
  items: PersonalVaultItem[],
  query: string,
  limit = 6
): VaultQueryResult {
  const active = items.filter((i) => !i.archived);
  const indexPreview = compileVaultIndexMarkdown(active);
  const terms = tokenizeQuery(query);

  if (terms.length === 0) {
    return {
      query,
      hits: [],
      indexPreview,
      groundedContextPrompt: "",
    };
  }

  const hits: VaultQueryHit[] = [];

  for (const item of active) {
    let score = 0;
    const matchedFields = new Set<string>();
    const titleLower = item.title.toLowerCase();
    const tagsLower = item.tags.map((t) => t.toLowerCase());
    const notesLower = `${item.personalNotes}\n${item.personalQuestions}`.toLowerCase();
    const snapLower = item.sourceSnapshot.toLowerCase();
    const modLower = (item.moduleCode || "").toLowerCase();

    for (const term of terms) {
      if (titleLower.includes(term)) {
        score += 10;
        matchedFields.add("标题");
      }
      if (tagsLower.some((t) => t.includes(term))) {
        score += 6;
        matchedFields.add("标签");
      }
      if (modLower === term) {
        score += 5;
        matchedFields.add("模块");
      }
      if (notesLower.includes(term)) {
        score += 4;
        matchedFields.add("个人批注");
      }
      if (snapLower.includes(term)) {
        score += 2;
        matchedFields.add("来源快照");
      }
    }

    if (score > 0) {
      const snippetSource =
        item.personalNotes.trim() || item.personalQuestions.trim() || item.sourceSnapshot;
      hits.push({
        item,
        score,
        matchedFields: Array.from(matchedFields),
        snippet: extractSnippet(snippetSource, terms),
      });
    }
  }

  hits.sort((a, b) => b.score - a.score || b.item.updatedAt.localeCompare(a.item.updatedAt));
  const topHits = hits.slice(0, limit);

  const groundedContextPrompt =
    topHits.length === 0
      ? ""
      : [
          `# 问题：${query.trim()}`,
          "",
          "请仅基于以下个人知识库检索命中条目作答，并在结论中用 [[笔记标题]] 标注依据；若资料未覆盖，请明确说明缺口：",
          "",
          ...topHits.map((h, idx) => {
            const body =
              h.item.personalNotes.trim() || h.item.sourceSnapshot.slice(0, 500) || "（暂无正文）";
            return `## [${idx + 1}] [[${h.item.title}]] (${h.item.moduleCode || "General"})\n${body}`;
          }),
        ].join("\n");

  return {
    query,
    hits: topHits,
    indexPreview,
    groundedContextPrompt,
  };
}
