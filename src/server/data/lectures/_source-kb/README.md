# Coding Everything · 模块源知识库 (_source-kb)

按 14 个平台模块归档的 **官方白皮书 / OA 论文 / GitHub 快照 / 文章与商业书外链**。

## 规则

- **OA 论文**：下载 PDF 到 `<mod>/papers/`
- **公开官方文**：尽力抓取为 `<mod>/official/*.md`
- **GitHub**：仅 README 快照到 `<mod>/repos/`（不整仓 clone）
- **付费论文 / 商业书**：**只写入** `links.md` + `MANIFEST.json` 的 `sourceUrl`，`localPath` 恒为 null

本目录与 `m01-*` 并列；`lectureMdService` 不会把它拼进讲义 AST。

## 刷新

```bash
node scripts/fetch-module-source-kb.mjs
```

编辑 `seed.json` 后重跑即可；已成功落盘的条目默认跳过。
