import { parse as parseYaml } from "yaml";
import { GENERATED_ONTOLOGY_SLUGS } from "./ontologySlugs.generated";
import { KnowledgeOntologySchema, type KnowledgeOntology } from "./schema";

let rawYamlModules: Record<string, () => Promise<string>> = {};
try {
  rawYamlModules = import.meta.glob("./posts/*.ontology.yaml", {
    query: "?raw",
    import: "default",
  }) as Record<string, () => Promise<string>>;
} catch {
  // Node.js 环境回退至 GENERATED_ONTOLOGY_SLUGS 与 nodeLoader.ts
}

/** 列出所有已配置本体 YAML 的文章 slug（浏览器与 Node 同构可用） */
export function listOntologySlugsInBrowser(): string[] {
  const fromGlob = Object.keys(rawYamlModules)
    .map((p) => {
      const m = /\/([^/]+)\.ontology\.yaml$/.exec(p);
      return m?.[1] ?? "";
    })
    .filter(Boolean);
  return fromGlob.length > 0 ? fromGlob : GENERATED_ONTOLOGY_SLUGS;
}

/** 按 slug 懒加载并校验单篇文章的本体模型（浏览器与 Node 同构可用） */
export async function loadOntologyBySlug(slug: string): Promise<KnowledgeOntology | null> {
  const key = `./posts/${slug}.ontology.yaml`;
  const loader = rawYamlModules[key];
  if (loader) {
    const rawText = await loader();
    const parsed = parseYaml(rawText);
    return KnowledgeOntologySchema.parse(parsed);
  }
  if (typeof process !== "undefined" && Boolean(process.versions?.node)) {
    const { loadOntologyBySlugInNode } = await import(/* @vite-ignore */ "./nodeLoader.ts");
    return loadOntologyBySlugInNode(slug);
  }
  return null;
}
