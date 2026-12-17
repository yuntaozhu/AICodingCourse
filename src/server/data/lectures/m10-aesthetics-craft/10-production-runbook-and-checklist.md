---
moduleId: m10
chapterTitle: "10 · 生产运维检查单与 CI 门禁"
---

:::concept{id="m10-concept-production-runbook" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### M10 前端视觉与无障碍验收清单

- [ ] 页面普通文字对比度 >= 4.5:1，次级按钮与输入边框对比度 >= 3:1。
- [ ] 所有指标百分比、金额与日期均配置 `font-mono tabular-nums`。
- [ ] 全页面禁止裸用 `outline-none` 导致键盘无法定位聚焦控件。
- [ ] 在 `< 640px` 窄屏视口检查横向滚动距离严格为 `0`。

```bash
# 快速扫描 UI 组件是否违规使用不可见焦点样式或极低对比色值
rg -n "outline-none" src/components/ && echo "[WARN] 请确认均配对 focus-visible:ring-2"
```

### 生产突发故障 5 分钟应急响应手册

| 线上告警症状 | 首条排查命令 | 高概率根因 | 5 分钟安全止损动作 |
| :--- | :--- | :--- | :--- |
| **手机端 375px 打开表单按钮被裁出屏幕外** | 浏览器开发者工具切换窄屏模式检查溢出元素 | 卡片写死固定像素宽度（如 `w-[600px]`） | 改用弹性流式布局与合理内边距，确认横向滚动条为 0 |
| **接口超时期间按钮无反应，用户连点触发重复提交** | 断网或强行延迟 API 响应观察交互态 | 遗漏 Loading 加载禁用态与 Error 提示回退 | 补充 Loading/Empty/Error 三态组件与提交锁 |
| **浅色卡片上小号灰字被测试标注无法看清** | 核查设计 Token 前后景色彩对比度计算值 | 使用盲目生成的低对比灰阶色值 | 修正字色对比度达到 WCAG AA `4.5:1` 基线 |

### 生产可观测性信号（Telemetry Signals）
- **视觉与无障碍指标**：WCAG AA 对比度达标比例、移动端窄屏零横向溢出页面占比。
- **交互完备度**：所有数据展示与提交容器覆盖三态（Loading / Empty / Error）的比例。

### 上线前一分钟核心核对条目
- 在 375px 与 1280px 双视口人工浏览一遍三态效果，确保对比度与按钮焦点状态清晰。
::::



### Coding Everything · 验真与冷却复测（CE_CONTROL_CONSOLE）

- **主攻闸门**：①意图与权限 · ②反馈与验真
- **可跑验真命令**（禁止「功能正常」空话）：
```bash
# 对比度/WCAG 检查命令
# 三态 UI 对照
```
- **冷却后脱 AI**：合上提示词，60 秒口述本模块边界与至少一条 exit-code 命令。
- **横切**：视觉规格=控制台输入契约。
- **外脑**：`anti-ai-slop.mdc`、`kb-m10-anti-ai-slop-spec.md`、`_source-kb/m10/links.md` · 链接库 `_source-kb/m10/links.md`

::::slot{type="fact" ttlDays="90"}
- CI 脚本与本地 pre-commit 能把人工记忆变成自动门槛。触发红灯时先定位具体违规行，绝不关闭检测脚本强行提交。
::::
:::
