import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SEED_DIR = path.join(ROOT, "src", "data", "blogSeedFromResource");
const OUT_FILE = path.join(ROOT, "src", "data", "blogProvenance.generated.json");

function extractSlugFromTs(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const match = text.match(/slug:\s*["']([^"']+)["']/);
  return match ? match[1] : null;
}

function getGitCommitsForFile(relPath, limit = 6) {
  try {
    const out = execSync(
      `git log -n ${limit} --date=short --pretty=format:"%h|%ad|%s" -- "${relPath}"`,
      { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    if (!out) return [];
    return out
      .split(/\r?\n/)
      .map((line) => {
        const [hash, date, ...msgParts] = line.split("|");
        return { hash, date, message: msgParts.join("|") };
      })
      .filter((c) => c.hash && c.date);
  } catch {
    return [];
  }
}

const files = fs
  .readdirSync(SEED_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "index.ts");

const provenance = {};
for (const file of files) {
  const fullPath = path.join(SEED_DIR, file);
  const slug = extractSlugFromTs(fullPath);
  if (!slug) continue;
  const relPath = path.relative(ROOT, fullPath).replace(/\\/g, "/");
  provenance[slug] = {
    sourcePath: relPath,
    commits: getGitCommitsForFile(relPath),
  };
}

fs.writeFileSync(OUT_FILE, JSON.stringify(provenance, null, 2) + "\n", "utf8");
console.log(
  `[extract-blog-provenance] Wrote ${Object.keys(provenance).length} entries to ${path.relative(ROOT, OUT_FILE)}`
);
