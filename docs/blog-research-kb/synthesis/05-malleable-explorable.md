# 05 — Malleable / Explorable：冻结 4 原语

## Claim

形式化锚定的可探索阅读显著优于自由 Chatbot；无约束 GenUI 累积状态漂移。全站只冻结 4 个声明式原语，旗舰文注入零依赖纯函数模型。

## Evidence

- `explorable-theorems-2026`
- `evaluating-interactivity-2026`
- `genui-tech-debt-2026`
- `ink-switch-malleable-2025`
- `malleable-ai-probe-2026`

## Engineering

- 原语：`InlineVar` / `ParamExplorer` / `CausalGraph` / `DepthLens`
- `src/content/lab/<slug>/model.ts` + `registry.ts`
- Open-the-Hood 折叠源码；构建期静态快照写入 AX/RSS
- 年度旗舰交互 ≤ 3–5 篇

## Anti-patterns

- 页内万能 Chatbot 冒充可探索
- 为单篇文章手写第五套定制可视化
