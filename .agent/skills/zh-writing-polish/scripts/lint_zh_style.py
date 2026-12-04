#!/usr/bin/env python3
"""Deterministic Chinese style linter for documentation, UI copy, and comments.

Standard-library-only checker implementing two severity tiers:
- ERROR: internet buzzwords, short-video slang, marketing rhetoric, AI boilerplate,
         and ungrounded degree adverbs.
- WARN:  overlong sentences (> 40 Hanzi), Chinese semicolons, stacked '的' particles,
         long paragraphs (> 6 sentences), coaxing particles, or '进行+动词' phrasing.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

HANZI_RE = re.compile(r"[\u4e00-\u9fff]")
SENTENCE_SPLIT_RE = re.compile(r"[。！？!?]+")
INLINE_CODE_RE = re.compile(r"`[^`\n]+`")
MD_LINK_TARGET_RE = re.compile(r"\]\([^)]+\)")
URL_RE = re.compile(r"https?://\S+")
HTML_COMMENT_RE = re.compile(r"<!--.*?-->")
HTML_TAG_RE = re.compile(r"<[^>]+>")

DEFAULT_IGNORE_DIRS = {
    ".git",
    "node_modules",
    "dist",
    "build",
    ".next",
    ".vercel",
    "coverage",
    "__pycache__",
}

DEFAULT_SKIP_SUBPATHS = (
    "public/assets/",
    ".agent/skills/zh-writing-polish/",
    ".agents/skills/zh-writing-polish/",
    ".agent/rules/zh-expression.md",
    ".agents/rules/zh-expression.md",
)

DEFAULT_SKIP_FILENAMES = {
    "CHANGELOG.md",
    "LICENSE.md",
}

SUPPORTED_MD_EXTS = {".md", ".mdx"}
SUPPORTED_CODE_EXTS = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".html"}

# Standard academic or engineering terms exempted from buzzword errors.
EXEMPT_TERMS = (
    "闭环控制",
    "控制闭环",
    "闭环系统",
    "闭环调节",
    "闭环增益",
    "闭环传递函数",
    "迭代算法",
    "迭代法",
    "迭代求解",
    "迭代计算",
    "迭代次数",
    "迭代器",
    "雅可比迭代",
    "牛顿迭代",
    "协方差矩阵",
    "状态转移矩阵",
    "转移矩阵",
    "混淆矩阵",
    "单位矩阵",
    "邻接矩阵",
    "系数矩阵",
    "雅可比矩阵",
    "稀疏矩阵",
    "逆矩阵",
    "转置矩阵",
    "单应性矩阵",
    "Homography 矩阵",
    "标定矩阵",
    "矩阵乘法",
    "矩阵运算",
    "矩阵分解",
    "代码重构",
    "重构代码",
    "函数重构",
    "数据链路层",
    "通信链路",
    "物理链路",
    "链路层",
    "文本对齐",
    "左对齐",
    "右对齐",
    "居中对齐",
    "两端对齐",
    "字节对齐",
    "内存对齐",
    "对齐方式",
    "对齐标准",
)

EXEMPT_PATTERN = re.compile("|".join(re.escape(t) for t in sorted(EXEMPT_TERMS, key=len, reverse=True)))

BUZZWORD_TERMS = (
    "底层逻辑",
    "顶层设计",
    "降维打击",
    "生态位",
    "护城河",
    "颗粒度",
    "组合拳",
    "天花板",
    "赋能",
    "抓手",
    "闭环",
    "沉淀",
    "对齐",
    "拉通",
    "打通",
    "拆解",
    "重构",
    "迭代",
    "孵化",
    "深耕",
    "破局",
    "突围",
    "痛点",
    "爽点",
    "痒点",
    "链路",
    "矩阵",
)

SLANG_MULTI_TERMS = (
    "稳稳当当",
    "稳稳地",
    "绝绝子",
    "太顶了",
    "太燃了",
    "燃起来",
    "硬核",
    "硬控",
    "扎实",
    "给力",
    "炸裂",
    "拉满",
    "绝了",
    "一绝",
    "稳了",
    "真香",
    "真绝",
    "真牛",
    "真强",
    "燃爆",
    "顶流",
    "顶配",
)

MARKETING_TERMS = (
    "谁懂啊",
    "狠狠共情了",
    "狠狠共情",
    "时代的眼泪",
    "双向奔赴",
    "清醒一点",
    "细思极恐",
    "不得不说",
    "狠狠拿捏",
    "家人们",
    "泪目",
)

AI_BOILERPLATE_PATTERNS = (
    ("AI套话", re.compile(r"值得注意的是|显而易见|总而言之|综上所述|希望能帮到你|让我们一起|毋庸置疑|毫无疑问|归根结底|简而言之|开启.{0,12}之旅")),
)

UNGROUNDED_ADVERB_RE = re.compile(r"非常(?![规态量])|极其|深刻地|狠狠地|极大地|高度地|全面地|彻底地")
SLANG_CONTEXT_RE = re.compile(r"(?:太|超|巨|贼|相当|真是|真的)(?:稳|硬|绝|顶|燃)|(?:^|[，。！？\s])(?:稳|燃|绝|顶)[！!。]")

BUZZWORD_RE = re.compile("|".join(re.escape(t) for t in BUZZWORD_TERMS))
SLANG_MULTI_RE = re.compile("|".join(re.escape(t) for t in SLANG_MULTI_TERMS))
MARKETING_RE = re.compile("|".join(re.escape(t) for t in MARKETING_TERMS))

STACKED_DE_RE = re.compile(r"的[^，。！？\n]{0,18}的[^，。！？\n]{0,18}的")
COAXING_OR_TRANS_RE = re.compile(
    r"[哦呢呀亲][~～！!]"
    r"|进行(?:修改|分析|处理|同步|验证|测试|开发|检查|部署|配置|优化|迭代|重构|排查|评估|判定)"
    r"|致力于|旨在|不可或缺|与此同时|不仅如此|换句话说"
    r"|在.{1,16}的背景下|通过.{1,16}的方式"
)
SPEECH_QUOTE_RE = re.compile(r"(?:说|问|答|写道|原文|引用|声明)[:：]\s*[“「][^”」]{10,}[”」]")


@dataclass
class LintIssue:
    path: str
    line: int
    severity: str  # "ERROR" | "WARN"
    rule: str
    match: str
    excerpt: str


def mask_exempt_and_noise(text: str, is_markdown: bool) -> str:
    cleaned = HTML_COMMENT_RE.sub("", text)
    cleaned = URL_RE.sub(" ", cleaned)
    if is_markdown:
        cleaned = MD_LINK_TARGET_RE.sub("]()", cleaned)
        cleaned = INLINE_CODE_RE.sub(" ", cleaned)
        cleaned = HTML_TAG_RE.sub(" ", cleaned)
        cleaned = SPEECH_QUOTE_RE.sub(" ", cleaned)
    cleaned = EXEMPT_PATTERN.sub(lambda m: " " * len(m.group(0)), cleaned)
    return cleaned


def inspect_segment(
    rel_path: str,
    line_no: int,
    raw_text: str,
    is_markdown: bool,
    issues: list[LintIssue],
) -> None:
    if not HANZI_RE.search(raw_text):
        return

    cleaned = mask_exempt_and_noise(raw_text, is_markdown=is_markdown)
    excerpt = raw_text.strip()
    if len(excerpt) > 100:
        excerpt = excerpt[:97] + "..."

    for m in BUZZWORD_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "ERROR", "buzzword", m.group(0), excerpt))

    for m in SLANG_MULTI_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "ERROR", "short_video_slang", m.group(0), excerpt))

    for m in SLANG_CONTEXT_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "ERROR", "short_video_slang", m.group(0).strip(), excerpt))

    for m in MARKETING_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "ERROR", "marketing_rhetoric", m.group(0), excerpt))

    for rule_name, pat in AI_BOILERPLATE_PATTERNS:
        for m in pat.finditer(cleaned):
            issues.append(LintIssue(rel_path, line_no, "ERROR", "ai_boilerplate", m.group(0), excerpt))

    for m in UNGROUNDED_ADVERB_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "ERROR", "ungrounded_adverb", m.group(0), excerpt))

    # WARN checks
    if "；" in cleaned:
        issues.append(LintIssue(rel_path, line_no, "WARN", "chinese_semicolon", "；", excerpt))

    for m in STACKED_DE_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "WARN", "stacked_de", m.group(0), excerpt))

    for m in COAXING_OR_TRANS_RE.finditer(cleaned):
        issues.append(LintIssue(rel_path, line_no, "WARN", "tone_or_translationese", m.group(0), excerpt))

    # Long sentence (> 40 Hanzi) check, skipping Markdown table rows and code-heavy lines
    stripped = cleaned.strip()
    if not (is_markdown and stripped.startswith("|")):
        for sent in SENTENCE_SPLIT_RE.split(stripped):
            hanzi_count = len(HANZI_RE.findall(sent))
            if hanzi_count > 40:
                issues.append(
                    LintIssue(
                        rel_path,
                        line_no,
                        "WARN",
                        "long_sentence",
                        f"{hanzi_count}字",
                        excerpt,
                    )
                )
                break


def lint_markdown(rel_path: str, content: str) -> list[LintIssue]:
    issues: list[LintIssue] = []
    lines = content.splitlines()
    in_frontmatter = False
    in_fence = False
    fence_marker = ""

    para_start_line = 0
    para_sentence_count = 0

    def flush_paragraph() -> None:
        nonlocal para_start_line, para_sentence_count
        if para_sentence_count > 6:
            issues.append(
                LintIssue(
                    rel_path,
                    para_start_line,
                    "WARN",
                    "long_paragraph",
                    f"{para_sentence_count}句",
                    f"第 {para_start_line} 行起自然段包含 {para_sentence_count} 句，建议拆分",
                )
            )
        para_start_line = 0
        para_sentence_count = 0

    for idx, line in enumerate(lines, start=1):
        stripped = line.strip()

        if idx == 1 and stripped == "---":
            in_frontmatter = True
            continue
        if in_frontmatter:
            if stripped == "---":
                in_frontmatter = False
            continue

        fence_match = re.match(r"^(```|~~~)", stripped)
        if fence_match:
            marker = fence_match.group(1)
            if not in_fence:
                flush_paragraph()
                in_fence = True
                fence_marker = marker
            elif marker == fence_marker:
                in_fence = False
                fence_marker = ""
            continue

        if in_fence or "zh-lint-ignore" in line:
            continue

        if not stripped:
            flush_paragraph()
            continue

        is_prose_line = not re.match(r"^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|\||---+$)", stripped)
        if is_prose_line:
            if para_start_line == 0:
                para_start_line = idx
            cleaned_line = mask_exempt_and_noise(line, is_markdown=True)
            para_sentence_count += len(re.findall(r"[。！？]", cleaned_line))
        else:
            flush_paragraph()

        inspect_segment(rel_path, idx, line, is_markdown=True, issues=issues)

    flush_paragraph()
    return issues


STRING_LITERAL_RE = re.compile(r'"([^"\\]*(?:\\.[^"\\]*)*)"|\'([^\'\\]*(?:\\.[^\'\\]*)*)\'|`([^`\\]*(?:\\.[^`\\]*)*)`')
LINE_COMMENT_RE = re.compile(r"//(.*)$")
JSX_TEXT_RE = re.compile(r">([^<>{}\n]+)<")


def lint_code_or_ui(rel_path: str, content: str) -> list[LintIssue]:
    issues: list[LintIssue] = []
    lines = content.splitlines()
    in_block_comment = False

    for idx, line in enumerate(lines, start=1):
        if "zh-lint-ignore" in line:
            continue

        stripped = line.strip()
        if in_block_comment:
            end_pos = line.find("*/")
            seg = line if end_pos == -1 else line[:end_pos]
            inspect_segment(rel_path, idx, seg, is_markdown=False, issues=issues)
            if end_pos != -1:
                in_block_comment = False
            continue

        if "/*" in line and "*/" not in line and not stripped.startswith(("'", '"', "`")):
            start_pos = line.find("/*")
            inspect_segment(rel_path, idx, line[start_pos + 2 :], is_markdown=False, issues=issues)
            in_block_comment = True
            continue

        if not HANZI_RE.search(line):
            continue

        # Collect Chinese-bearing segments cleanly (comments, string literals, JSX text)
        segments: list[str] = []
        comment_m = LINE_COMMENT_RE.search(line)
        if comment_m and "http://" not in line[: comment_m.start()] and "https://" not in line[: comment_m.start()]:
            segments.append(comment_m.group(1))

        for sm in STRING_LITERAL_RE.finditer(line):
            val = sm.group(1) or sm.group(2) or sm.group(3) or ""
            if HANZI_RE.search(val):
                segments.append(val)

        for jm in JSX_TEXT_RE.finditer(line):
            val = jm.group(1).strip()
            if HANZI_RE.search(val):
                segments.append(val)

        if not segments:
            # Fallback for multi-line template literals or plain JSX text lines without surrounding <>
            if not re.match(r"^(import|export|type|interface|const|let|var)\b", stripped):
                segments.append(line)

        seen_segments: set[str] = set()
        for seg in segments:
            if seg not in seen_segments:
                seen_segments.add(seg)
                inspect_segment(rel_path, idx, seg, is_markdown=False, issues=issues)

    return issues


def collect_target_files(paths: list[str], include_archives: bool) -> list[Path]:
    collected: list[Path] = []
    seen: set[Path] = set()

    for raw in paths:
        p = Path(raw)
        if not p.exists():
            print(f"[warn] Path does not exist: {raw}", file=sys.stderr)
            continue

        if p.is_file():
            resolved = p.resolve()
            if resolved not in seen:
                seen.add(resolved)
                collected.append(p)
            continue

        for root, dirs, files in os.walk(p):
            dirs[:] = sorted(d for d in dirs if d not in DEFAULT_IGNORE_DIRS)
            for fname in sorted(files):
                fpath = Path(root) / fname
                rel = fpath.as_posix().lstrip("./")
                if fname in DEFAULT_SKIP_FILENAMES:
                    continue
                if not include_archives and any(sub in rel for sub in DEFAULT_SKIP_SUBPATHS):
                    continue
                ext = fpath.suffix.lower()
                if ext in SUPPORTED_MD_EXTS or ext in SUPPORTED_CODE_EXTS:
                    resolved = fpath.resolve()
                    if resolved not in seen:
                        seen.add(resolved)
                        collected.append(fpath)

    return collected


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic Chinese writing style linter.")
    parser.add_argument(
        "paths",
        nargs="*",
        default=["."],
        help="Files or directories to scan (default: current repository).",
    )
    parser.add_argument(
        "--format",
        choices=("text", "json"),
        default="text",
        help="Output format.",
    )
    parser.add_argument(
        "--include-archives",
        action="store_true",
        help="Include public/assets/ and skill reference files.",
    )
    parser.add_argument(
        "--errors-only",
        action="store_true",
        help="Only output ERROR issues.",
    )
    args = parser.parse_args()

    files = collect_target_files(args.paths, include_archives=args.include_archives)
    all_issues: list[LintIssue] = []

    for fpath in files:
        try:
            content = fpath.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        if not HANZI_RE.search(content):
            continue
        rel = fpath.as_posix().lstrip("./")
        if fpath.suffix.lower() in SUPPORTED_MD_EXTS:
            all_issues.extend(lint_markdown(rel, content))
        else:
            all_issues.extend(lint_code_or_ui(rel, content))

    if args.errors_only:
        all_issues = [i for i in all_issues if i.severity == "ERROR"]

    error_count = sum(1 for i in all_issues if i.severity == "ERROR")
    warn_count = sum(1 for i in all_issues if i.severity == "WARN")

    if args.format == "json":
        print(
            json.dumps(
                {
                    "scannedFiles": len(files),
                    "errorCount": error_count,
                    "warnCount": warn_count,
                    "issues": [asdict(i) for i in all_issues],
                },
                ensure_ascii=False,
                indent=2,
            )
        )
    else:
        for issue in all_issues:
            print(
                f"{issue.path}:{issue.line}: [{issue.severity}] {issue.rule} ({issue.match}) -> {issue.excerpt}"
            )
        print(
            f"\nSummary: {len(files)} files scanned | {error_count} ERROR(s) | {warn_count} WARN(s)"
        )

    return 1 if error_count > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
