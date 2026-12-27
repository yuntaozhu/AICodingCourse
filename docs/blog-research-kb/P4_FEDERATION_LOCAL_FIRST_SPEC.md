# 开放协议与本地优先同步技术规范（P4-4 预研结论）

本文档对应 [NEXTGEN_BLOG_MASTER_DEV_PLAN.md](file:///g:/antiproject/AICodingCourse/docs/NEXTGEN_BLOG_MASTER_DEV_PLAN.md) 中的 `P4-4` 任务，基于本地知识库 [gh-automerge.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-automerge.md) 与 [gh-whitewind-blog.md](file:///g:/antiproject/AICodingCourse/docs/blog-research-kb/sources/ontology-v3-kb/gh-whitewind-blog.md)，给出不破坏现有账号同步体系的演进方案。

---

## 一、Personal Vault 本地优先离线同步（参考 `automerge`）

### 1. 现状与边界
- 现有 [vaultService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/vaultService.ts) 通过 PostgreSQL 服务端读写用户收藏的博客快照与个人批注；跨设备离线编辑批注时缺少冲突合并能力。
- 前端已在 [readerProfileStore.ts](file:///g:/antiproject/AICodingCourse/src/website/features/blog/ontology/readerProfileStore.ts) 中把项目画像与节点状态（`已用上` / `留个问号`）存入 `localStorage`。

### 2. 渐进演进路径（不破坏现有 DB）
1. **本地缓存层（IndexedDB）**：在浏览器侧保存每条 Vault 笔记的本地副本与 `updatedAt` 逻辑时钟，离线状态下允许直接修改批注与节点标记。
2. **CRDT 增量合并层（可选引入 `@automerge/automerge`）**：
   - 将单条 Vault 笔记（`noteMarkdown`、`nodeMarks`、`selectedActionId`）抽象为独立 CRDT 文档；
   - 联网时向 `/api/vault/sync` 提交二进制增量或 JSON Patch，服务端保留 PostgreSQL 权威表结构并新增 `crdtStateBytea`（可选列），同时兼容旧版 REST 客户端。
3. **纯文本离线导出包**：提供一键导出 `.zip` / `.md` 归档（含 YAML Frontmatter：`slug`、`updatedAt`、`nodeMarks`、`selectedBoundaries`），确保随时可导入 Obsidian 或本地 Git 仓库。

---

## 二、ATProto 便携文章与 ActivityPub 联邦对照（参考 `whitewind-blog`）

### 1. 现网联邦与发现底座
- 现有系统已通过 [blogDiscoveryService.ts](file:///g:/antiproject/AICodingCourse/src/server/services/blogDiscoveryService.ts) 暴露 ActivityPub Actor/Note、`/blog/:slug.md`、`/feed.json` 与 `/rss.xml`。

### 2. ATProto (`com.whtwnd.blog.entry`) 便携导出映射
无需自建完整 PDS（Personal Data Server），只需在构建或导出层提供标准 ATProto Record 映射规范，即可让作者文章一键同步到 Bluesky / WhiteWind 生态：

| 本仓字段 | ATProto `com.whtwnd.blog.entry` 字段 | 映射说明 |
| :--- | :--- | :--- |
| `post.title` | `title` | 文章主标题 |
| `post.bodyMarkdown` + 编译本体摘要 | `content` | 纯正文加上末尾 Mermaid 拓扑与失效边界摘要 |
| `post.updatedAt` | `createdAt` | ISO-8601 时间戳 |
| `post.status === "published"` | `visibility` | 映射为 `"public"`，草稿映射为 `"author"` |

### 3. 实施结论与优先级
- **零风险先行项**：先在构建产物或导出菜单增加「导出为本地 Obsidian / Git 离线包（含节点标记与失效边界）」与标准 ATProto JSON Record 映射；
- **按需启用项**：当学员离线批注高频发生多端并发编辑冲突时，再在 Vault 同步接口引入 `automerge` CRDT 增量合并，不提前引入重型运行时依赖。
