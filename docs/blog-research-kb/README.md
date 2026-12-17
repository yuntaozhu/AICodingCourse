# Blog Research Knowledge Base

研发证据知识库：把 2024–2026 实证与行业报告映射到造物台 Blog 的六条架构铁律。

## 目录

| 路径 | 用途 |
|------|------|
| `BIBLIOGRAPHY.json` / `.md` | 统一书目 |
| `LICENSE_NOTES.md` | OA 缓存边界 |
| `scripts/fetch-open-access.mjs` | 幂等下载 OA 全文到 `sources/` |
| `scripts/gen-cards.mjs` | 由书目生成证据卡 |
| `cards/*.md` | 逐篇证据卡 |
| `synthesis/*.md` | 7 篇主题综合 |
| `playbooks/explorable-authoring.md` | 4 原语作者手册 |

## 架构决策 ↔ 证据矩阵

| 铁律 | 工程决策 | 主要证据卡 |
|------|----------|------------|
| 1 砍 How-to | 仅实证 + 策展 TIL | `agarwal-sen-ai-overviews-2026`, `chapekis-pew-ai-summaries-2026`, `geo-kdd-2024` |
| 2 AI 仅对抗审稿 | 禁止 AI 选题/初稿立意 | `doshi-hauser-creativity-2024`, `shumailov-model-collapse-2024`, `li-banks-ai-slop-2026` |
| 3 `/colophon` + 证据链 | 禁止逐篇 AI 角标 | `schilke-reimann-transparency-2025`, `full-disclosure-less-trust-2026`, `disclosure-bias-ai-reviewers-2026` |
| 4 强 AX，弱 `llms.txt` KPI | 无 JS 全文 + `.md` 镜像 | `ax-new-aeo-2026`, `cjr-ai-search-citation-2025`, `nlweb-microsoft-2025` |
| 5 冻结 4 原语 | 形式化小模型，拒 Chatbot | `explorable-theorems-2026`, `ink-switch-malleable-2025`, `genui-tech-debt-2026` |
| 6 直连订阅 + 品牌 | 放弃 PV 考核 | `manzoor-training-compensation-2026`, `appleton-dark-forest`, `del-rio-chanona-so-2024` |

## 使用

```bash
node docs/blog-research-kb/scripts/gen-cards.mjs
node docs/blog-research-kb/scripts/fetch-open-access.mjs
```

## 部署备忘

- Schema 增量：`src/db/migrations/2026-03-blog-contract-ax.sql` 或 `npm run db:push:vercel`
- 品牌外提清单：`playbooks/brand-entity-mentions.md`
