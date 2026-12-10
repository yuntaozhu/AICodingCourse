#!/usr/bin/env node
/**
 * 公开前端与构建产物术语防泄漏门禁脚本（npm run check:copy）
 * 检查项：双贝叶斯 | IAIF（非代码标识符）| 阿什比 | PACE-Q | HERMES
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const SCAN_DIRS = [
  "src/components/website",
  "src/components/course",
  "src/data",
];

const FORBIDDEN_PATTERNS = [
  { label: "双贝叶斯", regex: /双贝叶斯/g },
  { label: "阿什比", regex: /阿什比/g },
  { label: "PACE-Q", regex: /\bPACE-Q\b/g },
  { label: "HERMES", regex: /\bHERMES\b/g },
  // 匹配面向用户文案里的独立词 IAIF（排除 evaluateIaifGuardrails、iaifStatusNote、iaifDecision 等小驼峰代码标识符）
  { label: "IAIF", regex: /(?<![a-zA-Z0-9_])IAIF(?![a-zA-Z0-9_])/g },
];

function walkFiles(dirPath, extensions) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

function isCommentOnlyLine(line) {
  const trimmed = line.trim();
  return (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("{/*")
  );
}

const violations = [];

for (const relDir of SCAN_DIRS) {
  const files = walkFiles(path.join(ROOT, relDir), [".ts", ".tsx"]);
  for (const filePath of files) {
    const relPath = path.relative(ROOT, filePath).replace(/\\/g, "/");
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (isCommentOnlyLine(line)) return;
      for (const { label, regex } of FORBIDDEN_PATTERNS) {
        regex.lastIndex = 0;
        if (regex.test(line)) {
          violations.push({
            file: relPath,
            line: idx + 1,
            term: label,
            snippet: line.trim().slice(0, 120),
          });
        }
      }
    });
  }
}

// 若已构建 dist/，同步扫描 dist/index.html 与 dist/assets/*.js 中的公开文案
const distDir = path.join(ROOT, "dist");
if (fs.existsSync(distDir)) {
  const distFiles = walkFiles(distDir, [".html", ".js"]);
  const DIST_STRICT_PATTERNS = [
    { label: "双贝叶斯", regex: /双贝叶斯/g },
    { label: "阿什比", regex: /阿什比/g },
    { label: "PACE-Q", regex: /\bPACE-Q\b/g },
    { label: "HERMES", regex: /\bHERMES\b/g },
    { label: "IAIF 引擎/间歇式", regex: /IAIF\s*(?:引擎|间歇式|对比)/g },
  ];
  for (const filePath of distFiles) {
    const relPath = path.relative(ROOT, filePath).replace(/\\/g, "/");
    const content = fs.readFileSync(filePath, "utf8");
    for (const { label, regex } of DIST_STRICT_PATTERNS) {
      regex.lastIndex = 0;
      const match = regex.exec(content);
      if (match) {
        const start = Math.max(0, match.index - 40);
        const end = Math.min(content.length, match.index + 80);
        violations.push({
          file: relPath,
          line: 0,
          term: label,
          snippet: content.slice(start, end).replace(/\s+/g, " "),
        });
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`[check:copy] FAILED: 检出 ${violations.length} 处公开前端内部术语泄漏：`);
  for (const v of violations) {
    console.error(`  - ${v.file}${v.line ? `:${v.line}` : ""} [${v.term}] ${v.snippet}`);
  }
  process.exit(1);
}

console.log("[check:copy] PASSED: 公开前端源码与构建产物中未检出内部学术术语泄漏。");
