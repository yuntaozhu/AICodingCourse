# 01 — 流量断崖：Why How-to dies

## Claim

AI Overviews / 摘要把百科式 How-to 的外链 CTR 腰斩，零点击升至七成量级；小站搜索导流持续塌方。造物台 Blog 不再用「教程覆盖」换流量。

## Evidence

- `agarwal-sen-ai-overviews-2026`：CTR ~−40%，零点击 ~73%
- `chapekis-pew-ai-summaries-2026`：摘要页外链点击大幅下降
- `geo-kdd-2024`：关键词堆砌反而减损 AI 可见度

## Engineering

- 发布门禁阻断「是什么/入门教程」模板
- `editorialKind` 仅允许 `empirical` | `curated_til` | `evergreen_synthesis`
- KPI 从 PV 转为订阅、存库、项目意向、品牌直搜

## Anti-patterns

- 批量生产 SEO 长尾 How-to
- 把 AI 摘要引用点击率当 OKR
