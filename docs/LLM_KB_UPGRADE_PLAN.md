# 基于 `awesome-llm-knowledge-bases` 的知识库系统完善开发方案

本方案将 [SingggggYee/awesome-llm-knowledge-bases](https://github.com/SingggggYee/awesome-llm-knowledge-bases) 生态提炼的 **Karpathy LLM 知识库工作流（Ingest → Compile → Lint → View → Query → Enhance）** 完整落地到 AICodingCourse 的个人知识库（Vault）、服务端爬虫与课程体系中。

---

## 一、总体架构与核心原则

1. **非破坏性原则（Non-Overwriting）**：任何自动编译、来源更新或 URL 剪藏，严禁覆盖用户手写的 `personalNotes` 与 `personalQuestions`。
2. **零成本确定性优先**：`kb-lint` 体检与 `INDEX.md` 编译均采用纯 TypeScript 确定性算法，无需消耗大模型 Token，离线及无数据库环境下均可即时运行。
3. **SSRF 与隐私边界**：所有 URL 剪藏复用 `blogCrawlerService.ts` 的受控爬虫，拒绝内网 IP、回环地址、云元数据端点与非 `http(s)` 协议；用户 Vault 在付费通行证过期后仍保持可读写与可导出。
4. **组件拆分原则**：`PersonalVaultWorkspace.tsx` 已超过 1600 行，新功能拆分为独立子组件，避免单文件继续膨胀。

---

## 二、模块级详细技术方案

### 模块 1：确定性知识库体检器（`kb-lint` · P0）

**目标**：自动扫描用户当前 `PersonalVaultItem[]`，输出结构化健康度评分与可点击修复项。

- **新增文件**：`src/data/kbLint.ts`
- **核心类型定义**：
  ```ts
  export type KbLintSeverity = "error" | "warn" | "info";
  export type KbLintRuleId =
    | "broken_wikilink"
    | "orphan_note"
    | "duplicate_title"
    | "pending_source_update"
    | "missing_metadata";

  export interface KbLintIssue {
    id: string;
    ruleId: KbLintRuleId;
    severity: KbLintSeverity;
    itemId: string;
    itemTitle: string;
    message: string;
    /** 断链时给出目标标题，供前端一键新建笔记 */
    suggestedTargetTitle?: string;
  }

  export interface KbLintReport {
    totalItems: number;
    healthScore: number; // 0-100，按严重度扣分
    brokenLinkCount: number;
    orphanCount: number;
    duplicateTitleCount: number;
    pendingUpdateCount: number;
    issues: KbLintIssue[];
  }
  ```
- **判定逻辑**：
  - `broken_wikilink`（`error`）：对每条未归档笔记提取 `[[目标]]`，若标准化标题（去空白转小写）不在现有笔记标题集合中，生成断链告警，并在 UI 提供 **「一键新建该概念笔记」** 按钮。
  - `orphan_note`（`warn`）：入度为 0 且出度为 0 的未归档笔记，提示推荐关联的同模块笔记。
  - `duplicate_title`（`warn`）：存在相同标准化标题的多条笔记，提示合并或重命名。
  - `pending_source_update`（`info`）：`item.hasSourceUpdate === true`，提醒审阅上游更新快照。
  - `missing_metadata`（`info`）：`tags.length === 0` 或 `moduleCode` 为空。
- **UI 组件**：新增 `src/components/course/VaultKbLintPanel.tsx`，以抽屉或标签页嵌入 Vault 工具栏，展示健康分、规则筛选与一键跳转/修复操作。

---

### 模块 2：URL 网页剪藏入库（`Ingest` · P1）

**目标**：让学员在 Vault 内直接粘贴公开文章或技术文档 URL，一键抓取并转为干净 Markdown（`entryKind: "clip"`）存入个人知识库。

- **后端接口**：`POST /api/vault/clip-url`（挂载于 `src/server/app.ts`，`requireAuth` 保护，受 `simpleRateLimit` 限流）
  - **请求校验（Zod）**：
    ```ts
    const vaultClipUrlSchema = z.object({
      url: z.string().trim().min(8).max(600),
      moduleCode: z.string().trim().max(32).optional().default("M1"),
      tags: z.array(z.string().trim().max(32)).max(12).optional().default([]),
      persist: z.boolean().optional().default(true),
    });
    ```
  - **处理流程**：
    1. 复用 `blogCrawlerService.ts` 的 URL 安全校验与正文抽取（拦截 `127.0.0.1`、`10.*`、`169.254.169.254`、`[::1]` 与非 `http/https`）。
    2. 生成结构化 `PersonalVaultItem`（`entryKind: "clip"`、`sourceType: "manual"`、`sourceUrl` 填目标地址、`sourceSnapshot` 存抽取后的干净 Markdown、`personalNotes` 留空供用户写批注）。
    3. 若 `persist === true`，调用 `upsertUserVaultItem` 落库；若用户处于本地试学未登录态，前端可直接提示登录后同步或本地暂存。
- **UI 组件**：新增 `src/components/course/VaultClipUrlModal.tsx`，支持输入 URL、选择归属模块、预览抽取结果与一键保存。

---

### 模块 3：Wiki 编译器与 Karpathy 仓库导出（`Compile` · P1）

**目标**：参考 `wiki-compiler` 与 `karpathy-kb-template`，一键把零散笔记编译为带 `INDEX.md` 与目录规范的便携知识包。

- **核心函数（`src/data/personalVaultStore.ts`）**：
  1. `compileVaultIndexMarkdown(items: PersonalVaultItem[]): string`
     - 按 `moduleCode`（`M1`~`M13` / 通用）与 `entryKind`（概念 / 实战笔记 / 踩坑 / 剪藏 / 问答）生成层级目录；
     - 每条附带 `[[标题]]` 双链、标签与更新日期，未归档笔记统计总数与关联度排名。
  2. `buildKarpathyVaultBundle(items: PersonalVaultItem[])`
     - 生成标准化三层文件映射（纯前端即可打包导出 JSON 或多文件 Markdown 合集）：
       - `wiki/INDEX.md`：编译后的全局索引；
       - `wiki/<slug>.md`：含 YAML Frontmatter、个人批注与 `[[wikilinks]]` 的 Obsidian 兼容笔记；
       - `raw/<slug>.source.md`：带 `sourceUrl` 与 `sourceVersion` 的只读原始来源快照；
       - `CLAUDE.md`：供 Claude Code / Cursor / Codex CLI 读取的知识库操作规范（写明 `raw/` 只读、`wiki/` 可增改、修改前过 `kb-lint` 检查）。
- **UI 联动**：在 `PersonalVaultWorkspace.tsx` 导出下拉菜单新增 **「导出 Karpathy 三层知识库包」** 与 **「预览编译 INDEX.md」**。

---

### 模块 4：D3 交互式双链知识图谱（`View` · P2）

**目标**：利用仓库已有 `d3` 依赖，替代纯静态卡片画布，直观呈现笔记之间的引用拓扑与健康状态。

- **新增组件**：`src/components/course/VaultKnowledgeGraph.tsx`
- **交互特性**：
  - 力导向布局（`d3.forceSimulation`），节点按 `moduleCode` 或 `entryKind` 着色；
  - 节点大小反映入度/出度（核心概念节点更大）；
  - **孤岛节点**外圈虚线高亮，**断链目标**以虚线红点/灰点展示，点击断链节点可直接弹出新建笔记；
  - 点击任意已有节点，同步选中并在编辑器打开对应 `PersonalVaultItem`；
  - 支持按模块筛选、搜索高亮与缩放拖拽，空库时展示清晰引导空态。

---

### 模块 5：与课程体系联动（《01 第二外脑操作系统》与 M1/M2 · P2）

**目标**：让知识库工具升级直接反哺教学，与 [MODULE1_UPGRADE_PLAN.md](file:///g:/antiproject/AICodingCourse/docs/MODULE1_UPGRADE_PLAN.md) 协同落地。

1. **[01-second-brain-os](file:///g:/antiproject/AICodingCourse/content/courses/01-second-brain-os/00-course.md)**：将 `Ingest → Compile → Lint → View → Query → Enhance` 明确列为核心方法主线，补充 `kb-lint` 与 Karpathy 三层仓库规范实操任务。
2. **M1 免费第 1 课与 M2 上下文治理**：M1 第 3 幕引导学员把实验蓝图存入 Vault 后即可体验一次「知识库体检」；M2 结合 `INDEX.md` 编译与信噪比过滤，展示如何用结构化 Wiki 消除 Context Rot。

---

## 三、分阶段实施排期与验收门禁

| 阶段 | 预计改动范围 | 新增 / 修改测试 | 验收门禁 |
| :--- | :--- | :--- | :--- |
| **Phase 1（P0）** | `src/data/kbLint.ts`、`VaultKbLintPanel.tsx`、`PersonalVaultWorkspace.tsx` | `tests/kbLint.test.ts`（断链、孤岛、重复标题、健康分） | `npm run verify` |
| **Phase 2（P1）** | `blogCrawlerService.ts`、`app.ts`、`VaultClipUrlModal.tsx`、`apiClient.ts` | `tests/blogAndVault.test.ts` 扩充（SSRF 拦截 + 剪藏转换） | `npm run verify` |
| **Phase 3（P1）** | `personalVaultStore.ts`、`vaultService.ts`、`PersonalVaultWorkspace.tsx` | `tests/blogAndVault.test.ts` 扩充（`INDEX.md` 编译 + 三层导出幂等） | `npm run verify` |
| **Phase 4（P2）** | `VaultKnowledgeGraph.tsx`、`PersonalVaultWorkspace.tsx` | 组件类型检查与空态/大数据量边界验证 | `npm run verify` + `npm run build` |
| **Phase 5（P2）** | `content/courses/01-second-brain-os/`、`courseCurriculum.ts` | `npm run build:courses` + `threeTrackAndPhase2.test.ts` | `npm run verify` + `npm run build` |
