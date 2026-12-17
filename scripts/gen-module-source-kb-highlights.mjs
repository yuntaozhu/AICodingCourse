#!/usr/bin/env node
/**
 * Generate slim TS highlights from _source-kb/MANIFEST.json for PPT + MD tooling.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  fs.readFileSync(
    path.join(root, "src/server/data/lectures/_source-kb/MANIFEST.json"),
    "utf8"
  )
);

const CODE_TO_ID = {
  M1: "m1",
  M2: "m2",
  M3: "m3",
  M4: "m4",
  M5: "m5",
  M6: "m6",
  M7: "m7",
  M8: "m8",
  M9: "m9",
  M10: "m10",
  M11: "m11",
  M12: "m12",
  "M13-Gov": "m13-gov",
  "M13-Eng": "m13-eng",
};

function normUrl(u) {
  return String(u || "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "")
    .replace(/^https?:\/\/(www\.)?/, "");
}

function normTitle(t) {
  return String(t || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ");
}

/** Prefer module-local files, then any localPath, then OA; dedupe URL/title; cap 4. */
function pick(mid, rows) {
  const scored = [...rows].sort((a, b) => {
    const localA = a.localPath || "";
    const localB = b.localPath || "";
    const sa =
      localA.startsWith(`${mid}/`) ? 0 : localA ? 1 : a.access === "oa" ? 2 : 3;
    const sb =
      localB.startsWith(`${mid}/`) ? 0 : localB ? 1 : b.access === "oa" ? 2 : 3;
    if (sa !== sb) return sa - sb;
    // Prefer papers / official over shared repos when scores tie
    const kindRank = (k) =>
      k === "paper" ? 0 : k === "official" ? 1 : k === "repo" ? 2 : 3;
    return kindRank(a.kind) - kindRank(b.kind);
  });
  const out = [];
  const seenId = new Set();
  const seenUrl = new Set();
  const seenTitle = new Set();
  for (const e of scored) {
    if (seenId.has(e.id)) continue;
    const u = normUrl(e.sourceUrl);
    const t = normTitle(e.title);
    if (u && seenUrl.has(u)) continue;
    if (t && seenTitle.has(t)) continue;
    seenId.add(e.id);
    if (u) seenUrl.add(u);
    if (t) seenTitle.add(t);
    out.push({
      id: e.id,
      kind: e.kind,
      title: e.title,
      sourceUrl: e.sourceUrl,
      localPath: e.localPath || null,
      access: e.access,
    });
    if (out.length >= 4) break;
  }
  return out;
}

const byModuleId = {};
for (const [mid, rows] of Object.entries(manifest.byModule || {})) {
  byModuleId[mid] = pick(mid, rows);
}

const byModuleCode = {};
for (const [code, mid] of Object.entries(CODE_TO_ID)) {
  byModuleCode[code] = byModuleId[mid] || [];
}

const outPath = path.join(root, "src/data/moduleSourceKbHighlights.ts");
const body = `/**
 * Auto-generated from lectures/_source-kb/MANIFEST.json
 * Re-run: node scripts/gen-module-source-kb-highlights.mjs
 */
export type SourceKbHighlight = {
  id: string;
  kind: string;
  title: string;
  sourceUrl: string;
  localPath: string | null;
  access: string;
};

export const SOURCE_KB_ROOT = "src/server/data/lectures/_source-kb";

export const MODULE_ID_BY_CODE: Record<string, string> = ${JSON.stringify(CODE_TO_ID, null, 2)};

/** Highlights keyed by lecture moduleId (m1, m13-gov, …) */
export const SOURCE_KB_BY_MODULE_ID: Record<string, SourceKbHighlight[]> = ${JSON.stringify(byModuleId, null, 2)};

/** Highlights keyed by teaching package / LoopStudio moduleCode (M1, M13-Gov, …) */
export const SOURCE_KB_BY_MODULE_CODE: Record<string, SourceKbHighlight[]> = ${JSON.stringify(byModuleCode, null, 2)};

export function sourceKbLinksPath(moduleIdOrCode: string): string {
  const mid =
    MODULE_ID_BY_CODE[moduleIdOrCode] ||
    (SOURCE_KB_BY_MODULE_ID[moduleIdOrCode] ? moduleIdOrCode : "m1");
  return \`\${SOURCE_KB_ROOT}/\${mid}/links.md\`;
}

/** Browser URL for a MANIFEST localPath (served at /source-kb/*). */
export function sourceKbPublicUrl(localPath: string | null | undefined): string | null {
  if (!localPath) return null;
  return \`/source-kb/\${localPath.replace(/^\\/+/, "")}\`;
}

export function getSourceKbHighlights(moduleIdOrCode: string): SourceKbHighlight[] {
  return (
    SOURCE_KB_BY_MODULE_CODE[moduleIdOrCode] ||
    SOURCE_KB_BY_MODULE_ID[moduleIdOrCode] ||
    []
  );
}
`;

fs.writeFileSync(outPath, body, "utf8");
console.log("wrote", outPath, "modules", Object.keys(byModuleId).length);
