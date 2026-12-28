import { MultiDirectedGraph } from "graphology";
import type {
  EpistemicStatus,
  KnowledgeOntology,
  OntologyEntityType,
  OntologyPredicate,
} from "./schema";

export interface OntologyLintIssue {
  level: "warn" | "error";
  code:
    | "MISSING_NODE_REF"
    | "ORPHAN_CLAIM"
    | "UNDECLARED_CYCLE"
    | "COMPLEXITY_CEILING"
    | "LABEL_TOO_LONG"
    | "UNBOUND_PARAMETER"
    | "MISSING_METRICS_SOURCE_OR_TAKEAWAY"
    | "MISSING_TIERS_OR_FORMULA";
  message: string;
  entityId?: string;
}

const ENTITY_TYPE_LABEL: Record<OntologyEntityType, string> = {
  question: "核心问题",
  claim: "核心主张",
  evidence: "实证数据",
  mechanism: "因果机制",
  parameter: "边界参数",
  constraint: "硬性约束",
};

const EPISTEMIC_LABEL: Record<EpistemicStatus, string> = {
  fact: "客观事实 (fact)",
  verified_experience: "已验证经验 (verified_experience)",
  hypothesis: "待证猜想 (hypothesis)",
};

const PREDICATE_LABEL: Record<OntologyPredicate, string> = {
  causes: "驱动",
  constrains: "约束",
  supports: "支撑",
  opposes: "反驳",
  trades_off: "权衡",
  depends_on: "依赖",
};

/**
 * 使用 graphology 对本体图谱执行静态逻辑检查（Phase 1 输出 WARN，不阻断构建）。
 */
export function lintOntologyGraph(ontology: KnowledgeOntology): OntologyLintIssue[] {
  const issues: OntologyLintIssue[] = [];
  const graph = new MultiDirectedGraph();
  const entityMap = new Map(ontology.entities.map((e) => [e.id, e]));

  for (const entity of ontology.entities) {
    if (!graph.hasNode(entity.id)) {
      graph.addNode(entity.id, entity);
    }
    if (entity.label.length > 15) {
      issues.push({
        level: "warn",
        code: "LABEL_TOO_LONG",
        entityId: entity.id,
        message: `节点 [${entity.id}] 标题「${entity.label}」共 ${entity.label.length} 字，建议压缩至 15 字以内`,
      });
    }
  }

  const l0Count = ontology.entities.filter((e) => (e.layer ?? 0) === 0).length;
  if (l0Count > 15) {
    issues.push({
      level: "warn",
      code: "COMPLEXITY_CEILING",
      message: `L0 首屏可见节点共 ${l0Count} 个，超过单屏建议上限（15 个），请下沉部分节点到 L1/L2`,
    });
  }

  for (const rel of ontology.relations) {
    if (!entityMap.has(rel.from) || !entityMap.has(rel.to)) {
      issues.push({
        level: "warn",
        code: "MISSING_NODE_REF",
        message: `关系 ${rel.from} -> ${rel.to} 引用了不存在的实体 ID`,
      });
      continue;
    }
    graph.addDirectedEdge(rel.from, rel.to, rel);
  }

  // 1. 孤立断言检查：claim 至少应有一条 supports 或 causes 入边
  for (const entity of ontology.entities) {
    if (entity.type !== "claim") continue;
    const incoming = graph.inEdges(entity.id).map((edgeId) => graph.getEdgeAttributes(edgeId));
    const hasSupport = incoming.some(
      (attr) => attr.predicate === "supports" || attr.predicate === "causes"
    );
    if (!hasSupport) {
      issues.push({
        level: "warn",
        code: "ORPHAN_CLAIM",
        entityId: entity.id,
        message: `断言 [${entity.id}]「${entity.label}」缺少 supports/causes 入边，属于孤立断言`,
      });
    }
  }

  // 2. 循环论证检测：排除显式声明 isFeedbackLoop 的边后检查有向环
  const dag = new MultiDirectedGraph();
  for (const e of ontology.entities) dag.addNode(e.id);
  for (const r of ontology.relations) {
    if (r.isFeedbackLoop) continue;
    if (r.predicate !== "causes" && r.predicate !== "depends_on") continue;
    if (dag.hasNode(r.from) && dag.hasNode(r.to)) {
      dag.addDirectedEdge(r.from, r.to, r);
    }
  }
  const visited = new Set<string>();
  const stack = new Set<string>();
  const detectCycle = (node: string): string | null => {
    visited.add(node);
    stack.add(node);
    for (const next of dag.outNeighbors(node)) {
      if (!visited.has(next)) {
        const hit = detectCycle(next);
        if (hit) return hit;
      } else if (stack.has(next)) {
        return `${node} -> ${next}`;
      }
    }
    stack.delete(node);
    return null;
  };
  for (const node of dag.nodes()) {
    if (!visited.has(node)) {
      const cycleEdge = detectCycle(node);
      if (cycleEdge) {
        issues.push({
          level: "warn",
          code: "UNDECLARED_CYCLE",
          message: `检测到未声明反馈回路的有向环（${cycleEdge}），如属有意反馈请标记 isFeedbackLoop: true`,
        });
        break;
      }
    }
  }

  // 3. 参数边界覆盖 & 防伪科学门禁检查
  for (const entity of ontology.entities) {
    if (entity.type === "evidence" && entity.metrics && entity.metrics.length > 0) {
      if (!entity.metricsSource?.trim() || !entity.takeaway?.trim()) {
        issues.push({
          level: "warn",
          code: "MISSING_METRICS_SOURCE_OR_TAKEAWAY",
          entityId: entity.id,
          message: `实证图表 [${entity.id}]「${entity.label}」必须同时填写 metricsSource 来源与 takeaway 一句话结论`,
        });
      }
    }

    if (entity.type !== "parameter") continue;
    if (
      entity.parameterSpec &&
      (!entity.parameterSpec.tiers || entity.parameterSpec.tiers.length === 0) &&
      !entity.parameterSpec.formulaSource?.trim()
    ) {
      issues.push({
        level: "warn",
        code: "MISSING_TIERS_OR_FORMULA",
        entityId: entity.id,
        message: `参数 [${entity.id}]「${entity.label}」缺少分档工程后果 (tiers) 或真实公式出处 (formulaSource)`,
      });
    }
    const covered = ontology.scenarios.some(
      (s) =>
        s.highlightEntityIds.includes(entity.id) ||
        Boolean(s.parameterOverrides && entity.id in s.parameterOverrides)
    );
    if (!covered && ontology.scenarios.length > 0) {
      issues.push({
        level: "warn",
        code: "UNBOUND_PARAMETER",
        entityId: entity.id,
        message: `参数 [${entity.id}]「${entity.label}」未在任何 scenario 中定义边界推演值`,
      });
    }
  }

  return issues;
}

function sanitizeMermaidId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_]/g, "_");
}

function escapeMermaidLabel(text: string): string {
  return text.replace(/"/g, "'").replace(/\n/g, " ");
}

/** 将本体实体与强语义关系编译为标准 Mermaid flowchart */
export function compileOntologyToMermaid(ontology: KnowledgeOntology): string {
  const lines: string[] = ["flowchart LR"];
  for (const entity of ontology.entities) {
    const safeId = sanitizeMermaidId(entity.id);
    const tag = ENTITY_TYPE_LABEL[entity.type];
    lines.push(`  ${safeId}["[${tag}] ${escapeMermaidLabel(entity.label)}"]`);
  }
  for (const rel of ontology.relations) {
    const fromId = sanitizeMermaidId(rel.from);
    const toId = sanitizeMermaidId(rel.to);
    const label = escapeMermaidLabel(rel.label || PREDICATE_LABEL[rel.predicate]);
    const arrow =
      rel.predicate === "constrains" || rel.predicate === "trades_off"
        ? "-.->"
        : rel.predicate === "opposes"
          ? "--x"
          : "-->";
    lines.push(`  ${fromId} ${arrow}|"${label}"| ${toId}`);
  }
  return lines.join("\n");
}

/** 粗略估算中英混排 Markdown 的 Token 数 */
export function estimateTokenCount(text: string): number {
  const cjkChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const nonCjkChars = text.length - cjkChars;
  return Math.max(1, Math.round(cjkChars * 1.4 + nonCjkChars / 4));
}

/** 编译供 AI 阅读的高密度语义 Markdown（含命题、Mermaid 拓扑与认知状态台账） */
export function compileOntologyToAiMarkdown(
  ontology: KnowledgeOntology,
  title?: string
): string {
  const mermaid = compileOntologyToMermaid(ontology);
  const ledgerRows = ontology.entities.map((e) => {
    const typeText = ENTITY_TYPE_LABEL[e.type];
    const epistemicText = EPISTEMIC_LABEL[e.epistemicStatus];
    const safeSummary = e.summary.replace(/\|/g, "\\|").replace(/\n/g, " ");
    return `| \`${e.id}\` | ${typeText} | ${epistemicText} | **${e.label}**：${safeSummary} |`;
  });

  const scenarioBlocks =
    ontology.scenarios.length > 0
      ? [
          "### 场景推演与反事实边界 (Scenarios)",
          ...ontology.scenarios.map(
            (s) =>
              `- **${s.title}**（\`${s.id}\`）：${s.description}${
                s.brokenEntityIds.length > 0
                  ? `；失效节点：${s.brokenEntityIds.map((id) => `\`${id}\``).join("、")}`
                  : ""
              }`
          ),
        ]
      : [];

  return [
    title ? `## 本体知识编译摘要：${title}` : "## 本体知识编译摘要",
    "",
    `> **核心命题 (Thesis)**：${ontology.thesis}`,
    "",
    "### 因果与约束拓扑 (Mermaid)",
    "",
    "```mermaid",
    mermaid,
    "```",
    "",
    "### 认知状态与证据台账 (Epistemic Ledger)",
    "",
    "| 实体 ID | 类型 | 认知状态 | 摘要 |",
    "| :--- | :--- | :--- | :--- |",
    ...ledgerRows,
    ...(scenarioBlocks.length > 0 ? ["", ...scenarioBlocks] : []),
  ].join("\n");
}

/** 生成嵌入网页的 Schema.org JSON-LD 结构化本体图谱 */
export function compileOntologyToJsonLd(
  ontology: KnowledgeOntology,
  canonicalUrl: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${canonicalUrl}#ontology`,
    name: ontology.thesis,
    version: ontology.version,
    hasDefinedTerm: ontology.entities.map((e) => ({
      "@type": "DefinedTerm",
      termCode: e.canonicalConceptId || e.id,
      name: e.label,
      description: e.summary,
      additionalType: `${e.type}:${e.epistemicStatus}`,
      url: e.sourceUrl || `${canonicalUrl}#entity-${e.id}`,
    })),
  };
}

export interface CrossPostConflictIssue {
  conceptId: string;
  slugs: string[];
  message: string;
}

/**
 * 跨文章权威概念合并与参数冲突检测（v3.0）：
 * 当多篇文章引用同一个 canonicalConceptId 且给出不同默认参数值、又未声明 supersedes 时返回告警。
 */
export function detectCrossPostOntologyConflicts(
  ontologies: KnowledgeOntology[]
): CrossPostConflictIssue[] {
  const byConcept = new Map<
    string,
    Array<{ slug: string; defaultValue?: number; supersedes: string[] }>
  >();

  for (const ont of ontologies) {
    const ontSupersedes = ont.supersedes ?? [];
    for (const e of ont.entities) {
      if (!e.canonicalConceptId) continue;
      const list = byConcept.get(e.canonicalConceptId) ?? [];
      list.push({
        slug: ont.slug,
        defaultValue: e.parameterSpec?.defaultValue,
        supersedes: [...ontSupersedes, ...(e.supersedes ?? [])],
      });
      byConcept.set(e.canonicalConceptId, list);
    }
  }

  const issues: CrossPostConflictIssue[] = [];
  for (const [conceptId, entries] of byConcept.entries()) {
    if (entries.length < 2) continue;
    const withParam = entries.filter((x) => typeof x.defaultValue === "number");
    const distinctValues = new Set(withParam.map((x) => x.defaultValue));
    if (distinctValues.size > 1) {
      const slugs = withParam.map((x) => x.slug);
      const hasSupersedes = withParam.some((x) =>
        x.supersedes.some((target) => slugs.includes(target) && target !== x.slug)
      );
      if (!hasSupersedes) {
        issues.push({
          conceptId,
          slugs,
          message: `权威概念 "${conceptId}" 在 [${slugs.join(", ")}] 中默认参数值不一致 (${Array.from(distinctValues).join(" vs ")})，且未声明 supersedes 取代关系。`,
        });
      }
    }
  }
  return issues;
}

/**
 * 一源五出（目标 4）：将本体编译为 Marp 幻灯片骨架（.slides.md）。
 */
export function compileOntologyToMarpSlides(
  ontology: KnowledgeOntology,
  title?: string
): string {
  const stepSlides = ontology.scrollytelling.map(
    (s, idx) =>
      `---\n\n## ${idx + 1}. ${s.stepTitle}\n\n${s.assertion}\n`
  );
  const boundarySlide = ontology.boundaries
    ? [
        "---",
        "",
        "## 适用边界：什么时候成立、什么时候会失效",
        "",
        ...(ontology.boundaries.premises.length
          ? ["### 成立前提", ...ontology.boundaries.premises.map((p) => `- ${p}`), ""]
          : []),
        ...(ontology.boundaries.stopsWorkingWhen.length
          ? [
              "### 已知失效边界",
              ...ontology.boundaries.stopsWorkingWhen.map((b) => `- ⚠️ ${b}`),
            ]
          : []),
      ].join("\n")
    : "";

  return [
    "---",
    "marp: true",
    "theme: default",
    "paginate: true",
    "---",
    "",
    `# ${title || ontology.slug}`,
    "",
    `> ${ontology.thesis}`,
    "",
    ...stepSlides,
    boundarySlide,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * 一源五出（目标 5）：将本体中的 constraint 与失效边界编译为可直接落盘的 .mdc 规则文件。
 */
export function compileOntologyToMdcRule(
  ontology: KnowledgeOntology,
  title?: string
): string {
  const constraints = ontology.entities.filter((e) => e.type === "constraint");
  const mechanisms = ontology.entities.filter((e) => e.type === "mechanism");
  const rulesList = (constraints.length > 0 ? constraints : mechanisms).map(
    (e) => `- **${e.label}**：${e.summary}`
  );
  const stops = ontology.boundaries?.stopsWorkingWhen ?? [];

  return [
    "---",
    `description: ${title || ontology.slug} 工程门禁约束（由 Ontology 自动编译）`,
    "alwaysApply: false",
    "---",
    "",
    `# ${title || ontology.slug}`,
    "",
    `> 核心结论：${ontology.thesis}`,
    "",
    "## 必守工程门禁",
    ...(rulesList.length > 0 ? rulesList : ["- 请结合本文上下文补齐输入校验与回滚门禁。"]),
    ...(stops.length > 0
      ? ["", "## 禁止强行套用的失效边界", ...stops.map((s) => `- ${s}`)]
      : []),
    "",
  ].join("\n");
}

/**
 * 将课程/模块本体导出为 Obsidian 双向链接笔记（.obsidian.md），便于写入个人第二外脑。
 */
export function compileOntologyToObsidianMarkdown(
  ontology: KnowledgeOntology,
  title?: string
): string {
  const heading = title || ontology.slug;
  const conceptLinks = Array.from(
    new Set(
      ontology.entities
        .map((e) => e.canonicalConceptId)
        .filter((x): x is string => Boolean(x))
    )
  ).map((id) => `[[concept-${id}]]`);

  const modLinks = (ontology.relatedModuleIds ?? []).map((id) => `[[module-${id}]]`);
  const courseLinks = (ontology.relatedCourseSlugs ?? []).map((s) => `[[course-${s}]]`);
  const blogLinks = (ontology.relatedBlogSlugs ?? []).map((s) => `[[blog-${s}]]`);

  const entityMap = new Map(ontology.entities.map((e) => [e.id, e]));
  const relationLines = ontology.relations.map((r) => {
    const fromLabel = entityMap.get(r.from)?.label ?? r.from;
    const toLabel = entityMap.get(r.to)?.label ?? r.to;
    const pred = PREDICATE_LABEL[r.predicate] ?? r.predicate;
    return `- ${fromLabel} —${pred}（${r.label}）→ ${toLabel}`;
  });

  return [
    "---",
    `slug: "${ontology.slug}"`,
    `scope: "${ontology.scope ?? "post"}"`,
    ...(ontology.pillarTag ? [`pillar: "${ontology.pillarTag}"`] : []),
    `tags: [ontology, coding-everything${ontology.pillarTag ? `, ${ontology.pillarTag}` : ""}]`,
    "---",
    "",
    `# ${heading}`,
    "",
    `> ${ontology.thesis}`,
    "",
    "## 核心因果链",
    ...(relationLines.length > 0 ? relationLines : ["- 暂无显式因果边。"]),
    "",
    ...(ontology.boundaries?.stopsWorkingWhen?.length
      ? [
          "## 适用边界与失效条件",
          ...ontology.boundaries.stopsWorkingWhen.map((s) => `- ⚠️ ${s}`),
          "",
        ]
      : []),
    "## 知识外脑双向链接",
    `- 核心概念：${conceptLinks.length > 0 ? conceptLinks.join(" ") : "无"}`,
    `- 关联底座模块：${modLinks.length > 0 ? modLinks.join(" ") : "无"}`,
    `- 关联专题课程：${courseLinks.length > 0 ? courseLinks.join(" ") : "无"}`,
    `- 关联 Blog 实证：${blogLinks.length > 0 ? blogLinks.join(" ") : "无"}`,
    "",
  ].join("\n");
}
