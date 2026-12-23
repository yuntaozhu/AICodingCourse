import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import { KnowledgeOntologySchema, type KnowledgeOntology } from "./schema";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const POSTS_DIR = path.join(__dirname, "posts");

export function listOntologySlugsInNode(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".ontology.yaml"))
    .map((f) => f.replace(/\.ontology\.yaml$/, ""));
}

export function loadOntologyBySlugInNode(slug: string): KnowledgeOntology | null {
  const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, "");
  const filePath = path.join(POSTS_DIR, `${safeSlug}.ontology.yaml`);
  if (!fs.existsSync(filePath)) return null;
  const rawText = fs.readFileSync(filePath, "utf8");
  const parsed = parseYaml(rawText);
  return KnowledgeOntologySchema.parse(parsed);
}
