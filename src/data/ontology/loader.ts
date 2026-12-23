import { parse as parseYaml } from "yaml";
import { KnowledgeOntologySchema, type KnowledgeOntology } from "./schema";

let rawYamlModules: Record<string, () => Promise<string>> = {};
try {
  rawYamlModules = import.meta.glob("./posts/*.ontology.yaml", {
    query: "?raw",
    import: "default",
  }) as Record<string, () => Promise<string>>;
} catch {
  // Node.js 环境请使用 nodeLoader.ts
}

/** 列出所有已配置本体 YAML 的文章 slug（浏览器端同步可用） */
export function listOntologySlugsInBrowser(): string[] {
  return Object.keys(rawYamlModules)
    .map((p) => {
      const m = /\/([^/]+)\.ontology\.yaml$/.exec(p);
      return m?.[1] ?? "";
    })
    .filter(Boolean);
}

/** 按 slug 懒加载并校验单篇文章的本体模型（浏览器端） */
export async function loadOntologyBySlug(slug: string): Promise<KnowledgeOntology | null> {
  const key = `./posts/${slug}.ontology.yaml`;
  const loader = rawYamlModules[key];
  if (!loader) return null;
  const rawText = await loader();
  const parsed = parseYaml(rawText);
  return KnowledgeOntologySchema.parse(parsed);
}
