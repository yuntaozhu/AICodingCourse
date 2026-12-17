# Explorable Authoring Playbook（约 30 分钟）

## 何时使用

仅年度旗舰常青文（全站每年 3–5 篇）。常规实证文与 TIL 保持纯 Markdown。

## 步骤

1. 在 `src/content/lab/<slug>/model.ts` 写零依赖纯函数：
   - `meta`（标题、假设、论文引用）
   - `defaultParams` / `paramSpecs`
   - `evaluate(params)` → 曲线点 + 关键指标
   - `renderStaticSnapshotMarkdown()` → 默认参数结论表
   - `sourceCodeSnippet` → Open-the-Hood
2. 在 `src/content/lab/registry.ts` 注册 `id`。
3. 正文用受控代码块挂载：
   - \`\`\`explorable-param → ParamExplorer
   - \`\`\`explorable-causal → CausalGraph
   - \`\`\`depth-lens → DepthLens
   - 段落内 InlineVar（按文档约定）
4. 发布前确认：无第三方 import；静态快照非空；AX HTML / `.md` / RSS 含快照。

## 红线

- 不引入重型图表库
- 不新增第 5 个原语
- 不做页内 Chatbot
