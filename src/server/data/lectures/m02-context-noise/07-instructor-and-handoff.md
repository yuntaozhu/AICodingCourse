---
moduleId: m2
chapterTitle: "07 · 验收标准、资产交付与教师指南"
---

:::concept{id="m2-concept-rubric-handoff" requiresPriorHookId="m2-hook-context-rot"}
::::slot{type="narrative"}
### 五维工程验收标准（Rubric）

| 评审维度 | 通过标准 | 客观证据 | 红线警示（一票否决） |
| :--- | :--- | :--- | :--- |
| **索引降噪与密钥隔离** | `.cursorignore` 正确覆盖构建目录、覆盖率报告、大日志与真实 `.env` 密钥文件。 | `.cursorignore` 文件内容及安全核查确认不屏蔽 `.env.example`。 | 忽略清单为空，或误把源码目录屏蔽 / 放行真实 `.env`。 |
| **精准上下文投喂** | 能按任务粒度说明何时使用精确 `@File`，何时使用全库检索并核对动态引用。 | 任务上下文清单中列出了最小必要文件集合及排除理由。 | 无论改什么都一把梭全库粘贴整份需求+全部日志。 |
| **会话复位与交接质量** | 状态摘要包含当前目标、已锁定契约、待改文件与禁区，脱离原对话可独立继续。 | 生成的 `CONTEXT_CHECKLIST_AND_LOG.md` 交接片段。 | 摘要只写“继续修复刚才那个 bug”，无契约与文件路径。 |

### 可带走工程资产与三层笔记导出清单

- **可带走资产 1**：仓库根目录 `.cursorignore` 安全降噪基线；
- **可带走资产 2**：4 栏目 `Scratchpad` 重启模板与项目 `index.md` 导航页。

### 本模块标准交付物模板（`CONTEXT_SCOPE_CARD.md` · M2 上下文白名单与 .cursorignore 边界卡）

```markdown
## 本次任务挂载范围（Context Allowlist）
- 核心入口文件: @src/features/checkout/service.ts @src/features/checkout/types.ts
- 显式排除路径（.cursorignore）: dist/ node_modules/ legacy-v1/ *.log

## 噪音过滤检查
- [ ] 已关闭无关历史标签页与废弃草稿文件
- [ ] 修改前已通过「只读架构测绘 Prompt」核对真实函数签名
- [ ] 跨文件改动不超过 5 个核心模块；超出则拆成子任务
```
::::

::::slot{type="fact" ttlDays="120"}
### 多课时授课节奏建议

| 授课模式 | 建议时长 | 重点推进路线 |
| :--- | :--- | :--- |
| **双课时 (90m)** | 90 分钟 | 上下文窗口机理 + .cursorignore 配置 + 跨模块调用链追踪演示 + Context Rot 急救演练。 |
| **短讲座 (50m)** | 50 分钟 | 精讲“噪音污染与新会话复位”，现场演示去掉 dist/ 噪音前后的检索命中对比。 |
| **工作坊 (40m)** | 40 分钟 | 学员携带当前在研仓库清理 .cursorignore，并用 ACC 摘要模板给长对话做交接。 |
| **研讨复盘 (30m)** | 30 分钟 | 诊断一组“AI 一直改错旧字段”的对话历史，练习何时该切断对话重启。 |
| **自主学习** | 35 分钟 | 完成模块完整验证流程演练 + Lab 06 上下文负载压测对比 + M2 测验。 |
::::
:::

:::teacher{id="m2-teacher-script" duration="90m" only="instructor"}
### 教师演示：三文件击败全仓索引
1. **Step 1（0–15m）**：故意把 `dist/` 留在索引中并 `@codebase` 重命名字段，展示模型被编译旧代码误导的过程。
2. **Step 2（15–30m）**：启用 `.cursorignore` 后仅 `@` 3 个核心文件，1 次完成无遗漏修改。
3. **Step 3（30–45m）**：让学生两人一组互换混乱调试记录，限时 5 分钟压缩成 6 行 Scratchpad 交接单并验证能否在新会话接力完成。
:::
