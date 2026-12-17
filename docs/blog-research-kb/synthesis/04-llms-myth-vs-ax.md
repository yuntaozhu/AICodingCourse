# 04 — `llms.txt` 迷信 vs AX

## Claim

绝大多数 `llms.txt` 几乎零请求；推理 Agent 90%+ 依赖实时打开网页钻取。核心杠杆是无 JS 完整正文 HTML + `.md` 镜像 + 结构化结论。

## Evidence

- `ax-new-aeo-2026`：记忆作答跌至 7–10%；Find/Read/Act
- `cjr-ai-search-citation-2025`：AI 搜索引用系统性失灵
- `nlweb-microsoft-2025`：站点可成为会话端点，复用 RSS/Schema

## Engineering

- `buildBlogPostServerHtml` 输出完整语义 HTML + JSON-LD
- `/blog/:slug.md` 与 `Accept: text/markdown` 协商
- `llms.txt` 仅轻量索引，不作增长 KPI
- vercel bot 规则覆盖用户触发型 Agent

## Anti-patterns

- SPA 空壳留给爬虫
- 把 `llms.txt` 请求量当成功指标
