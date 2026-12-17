# 模块源知识库 (_source-kb) 维护

路径：`src/server/data/lectures/_source-kb/`

## 常用命令

```bash
# 从 MANIFEST 生成 PPT highlights（src/data/moduleSourceKbHighlights.ts）
npm run kb:highlights

# 刷新各模块 00 CE_KB_LOCALS + 05 精选条目（去重、本地优先）
npm run kb:refresh-md

# 上述两步一并跑
npm run kb:sync

# 抓取/更新 OA PDF 与官方快照（耗时；付费书只写 links）
node scripts/fetch-module-source-kb.mjs

# M9 本地镜像充实（Handbook / CS50 / 相关拷贝）
node scripts/enrich-m9-source-kb.mjs
```

## 规则

- 付费论文与商业书：**只登记外链**，不落全文到仓库。
- 课堂浏览器直开 OA：`/source-kb/<localPath>`（Express 静态挂载）。
- 改 MANIFEST 后务必 `npm run kb:sync`，避免 PPT 与讲义精选脱节。

## 一次性补丁脚本

`patch-lecture-*.mjs` 多为历史批量改写入口；内容已入库后一般**不必重跑**。日常只维护 `kb:*` 与 `fetch-module-source-kb.mjs`。
