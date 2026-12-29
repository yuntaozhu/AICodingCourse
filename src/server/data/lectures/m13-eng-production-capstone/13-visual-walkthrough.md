---
moduleId: m13-eng
chapterTitle: "13 · 新增可视化图解讲稿（生产上线门禁）"
---

:::concept{id="m13-eng-concept-visual-walkthrough" requiresPriorHookId="m13-eng-hook-avalanche"}
::::slot{type="narrative"}
### 本课新增可视化图解与建议节奏

1. **ProdArchSketchSlide · 上线架构总图（2 分钟）**：用白板草图串起前端、鉴权网关、ACL 知识库、双层 Eval 与 OTEL 审计。
2. **DualEvalLayerSlide · 双层评测（2 分钟）**：用 `SlideLayerStack` 讲清脚本门禁、Promptfoo 语义评测与双半区测功机。
3. **AvalancheSimSlide · 压测雪崩点（3 分钟）**：拖动并发请求数滑块，观察延迟曲线在无熔断下的指数飙升。
4. **ReleaseEvidenceReplaySlide · 放行证据包（2 分钟）**：回放 4 条上线前命令行全绿输出。
::::
:::

:::teacher{id="m13-eng-visual-script" duration="9m" only="instructor"}
### M13-Eng 可视化图解授课提示
- 强调“没有 `exit code 0` 的命令行证据，不签生产放行字”。
:::
