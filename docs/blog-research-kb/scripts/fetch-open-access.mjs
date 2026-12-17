#!/usr/bin/env node
/**
 * Idempotent OA fetch for docs/blog-research-kb.
 * Only downloads entries with access:"oa" and downloadUrl (or arxiv abs→pdf).
 * Never mirrors paywalled PDFs (access:"metadata").
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const bibPath = join(root, "BIBLIOGRAPHY.json");
const sourcesDir = join(root, "sources");
const logPath = join(root, "fetch-log.json");

mkdirSync(sourcesDir, { recursive: true });

const bib = JSON.parse(readFileSync(bibPath, "utf8"));
const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : { runs: [], files: {} };

function resolvePdfUrl(entry) {
  if (entry.downloadUrl) return entry.downloadUrl;
  const m = String(entry.url || "").match(/arxiv\.org\/abs\/([\w./-]+)/i);
  if (m) return `https://arxiv.org/pdf/${m[1]}`;
  return null;
}

function safeName(id, url) {
  const ext = url.includes(".pdf") ? "pdf" : url.endsWith(".html") ? "html" : "bin";
  return `${id}.${ext}`;
}

const run = { at: new Date().toISOString(), attempted: 0, ok: 0, skipped: 0, failed: [] };

for (const entry of bib) {
  if (entry.access !== "oa") {
    run.skipped += 1;
    continue;
  }
  const url = resolvePdfUrl(entry);
  if (!url) {
    run.skipped += 1;
    continue;
  }
  const file = safeName(entry.id, url);
  const dest = join(sourcesDir, file);
  if (existsSync(dest) && log.files?.[entry.id]?.ok) {
    run.skipped += 1;
    continue;
  }
  run.attempted += 1;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "AICodingCourse-blog-research-kb/1.0 (OA cache; educational)" },
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 500) throw new Error("payload too small");
    writeFileSync(dest, buf);
    log.files[entry.id] = {
      ok: true,
      file: basename(dest),
      bytes: buf.length,
      url,
      at: run.at,
    };
    entry.localPath = `sources/${basename(dest)}`;
    run.ok += 1;
    console.log(`OK ${entry.id} → ${file} (${buf.length} bytes)`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log.files[entry.id] = { ok: false, url, error: msg, at: run.at };
    run.failed.push({ id: entry.id, error: msg });
    console.warn(`FAIL ${entry.id}: ${msg}`);
  }
}

log.runs.push(run);
writeFileSync(logPath, JSON.stringify(log, null, 2));
writeFileSync(bibPath, JSON.stringify(bib, null, 2));
console.log(JSON.stringify({ attempted: run.attempted, ok: run.ok, skipped: run.skipped, failed: run.failed.length }, null, 2));
