import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import { KnowledgeOntologySchema, type KnowledgeOntology } from "./schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type OntologyDirScope = "posts" | "modules" | "courses";

function getScopeDir(scope: OntologyDirScope): string {
  return path.join(__dirname, scope);
}

export function listScopedOntologySlugsInNode(scope: OntologyDirScope): string[] {
  const dir = getScopeDir(scope);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".ontology.yaml"))
    .map((f) => f.replace(/\.ontology\.yaml$/, ""));
}

export function loadScopedOntologyInNode(
  scope: OntologyDirScope,
  slug: string
): KnowledgeOntology | null {
  const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, "");
  const filePath = path.join(getScopeDir(scope), `${safeSlug}.ontology.yaml`);
  if (!fs.existsSync(filePath)) return null;
  const rawText = fs.readFileSync(filePath, "utf8");
  const parsed = parseYaml(rawText);
  return KnowledgeOntologySchema.parse(parsed);
}

export function listOntologySlugsInNode(): string[] {
  return listScopedOntologySlugsInNode("posts");
}

export function loadOntologyBySlugInNode(slug: string): KnowledgeOntology | null {
  return loadScopedOntologyInNode("posts", slug);
}
