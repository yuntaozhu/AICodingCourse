import { parse as parseYaml } from "yaml";
import { GENERATED_ONTOLOGY_SLUGS } from "./ontologySlugs.generated";
import { KnowledgeOntologySchema, type KnowledgeOntology } from "./schema";

let rawPostYamlModules: Record<string, () => Promise<string>> = {};
let rawModuleYamlModules: Record<string, () => Promise<string>> = {};
let rawCourseYamlModules: Record<string, () => Promise<string>> = {};

try {
  rawPostYamlModules = import.meta.glob("./posts/*.ontology.yaml", {
    query: "?raw",
    import: "default",
  }) as Record<string, () => Promise<string>>;
  rawModuleYamlModules = import.meta.glob("./modules/*.ontology.yaml", {
    query: "?raw",
    import: "default",
  }) as Record<string, () => Promise<string>>;
  rawCourseYamlModules = import.meta.glob("./courses/*.ontology.yaml", {
    query: "?raw",
    import: "default",
  }) as Record<string, () => Promise<string>>;
} catch {
  // Node.js 环境回退至 GENERATED_ONTOLOGY_SLUGS 与 nodeLoader.ts
}

function extractSlugs(modules: Record<string, () => Promise<string>>): string[] {
  return Object.keys(modules)
    .map((p) => {
      const m = /\/([^/]+)\.ontology\.yaml$/.exec(p);
      return m?.[1] ?? "";
    })
    .filter(Boolean);
}

/** 列出所有已配置本体 YAML 的文章 slug（浏览器与 Node 同构可用） */
export function listOntologySlugsInBrowser(): string[] {
  const fromGlob = extractSlugs(rawPostYamlModules);
  return fromGlob.length > 0 ? fromGlob : GENERATED_ONTOLOGY_SLUGS;
}

export function listModuleOntologySlugsInBrowser(): string[] {
  return extractSlugs(rawModuleYamlModules);
}

export function listCourseOntologySlugsInBrowser(): string[] {
  return extractSlugs(rawCourseYamlModules);
}

async function loadScopedOntology(
  scope: "posts" | "modules" | "courses",
  slug: string,
  modulesMap: Record<string, () => Promise<string>>
): Promise<KnowledgeOntology | null> {
  const key = `./${scope}/${slug}.ontology.yaml`;
  const loader = modulesMap[key];
  if (loader) {
    const rawText = await loader();
    const parsed = parseYaml(rawText);
    return KnowledgeOntologySchema.parse(parsed);
  }
  if (typeof process !== "undefined" && Boolean(process.versions?.node)) {
    const nodeLoader = await import(/* @vite-ignore */ "./nodeLoader.ts");
    return nodeLoader.loadScopedOntologyInNode(scope, slug);
  }
  return null;
}

/** 按 slug 懒加载并校验单篇文章的本体模型（浏览器与 Node 同构可用） */
export async function loadOntologyBySlug(slug: string): Promise<KnowledgeOntology | null> {
  return loadScopedOntology("posts", slug, rawPostYamlModules);
}

/** 按 moduleId（如 m1, m2, m13-eng）懒加载并校验底座模块本体 */
export async function loadModuleOntology(moduleId: string): Promise<KnowledgeOntology | null> {
  return loadScopedOntology("modules", moduleId, rawModuleYamlModules);
}

/** 按 courseSlug（如 second-brain-os）懒加载并校验专题课本体 */
export async function loadCourseOntology(courseSlug: string): Promise<KnowledgeOntology | null> {
  return loadScopedOntology("courses", courseSlug, rawCourseYamlModules);
}
