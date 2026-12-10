---
moduleId: m10
chapterTitle: "08 · 对话实录、终端演练与提示模板"
---

:::concept{id="m10-concept-worked-dialogue" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 完整对话对比实录：Bad Prompt vs 受控契约指令

#### 回合对比：“高级现代风”抽象指令 vs WCAG 2.2 AA Token 规格
- **失败指令（Bad Prompt）**：
  > `把我的诊断报告面板改得高级现代一点，用深色炫酷科技风 Bento 卡片，字体精致点。`
  - **AI 实际越界动作**：铺上深黑背景 + 多层紫蓝光晕阴影 + `#71717a` 低对比度灰字，去掉了所有 `focus` 轮廓，且没有空状态提示。
- **受控视觉规格（Good Visual Spec）**：
  > `按局部科研白卡结构改写 @src/components/ReportCard.tsx：底色 bg-white 边框 border-slate-200，正文 text-slate-900、辅助说明 text-slate-600（对比度 >= 4.5:1），数值列强制 font-mono tabular-nums；保留 focus-visible:ring-2 且显式实现 Loading / Empty / Error 三态。`
  - **AI 收敛输出**：产出清晰高可读性组件，在窄屏与键盘遍历测试下均零缺陷。

### 真实终端执行演练与预期输出

```bash
# Step 1: 检查组件内是否残留破坏键盘聚焦的 outline-none（无对应 focus-visible 替代）
$ rg -n "outline-none|outline:\s*none" src/components/
(verified: all interactive controls carry focus-visible:ring-2)

# Step 2: 校验类型与响应式构建是否完整通过
$ npx tsc --noEmit
(exit code 0)
```
::::

::::slot{type="fact" ttlDays="90"}
- 在工作区实操时，优先将稳定不变的校验指令和路径白名单放入项目规则或脚本，避免每次重新口头提醒大模型。
::::
:::

:::concept{id="m10-concept-preset-playbooks" requiresPriorHookId="m10-hook-ai-slop"}
::::slot{type="narrative"}
### 本模块可直接复制的工程配置与调试速查

#### 全栈调试高频报错速查表

| 高频报错关键字 | 真实归因分层 | 立刻定位修正动作 |
| :--- | :--- | :--- |
| `Cannot read properties of undefined` | 异步请求还在加载中、空数组未设默认值，或后端返回结构与前端假设不一致。 | 增加加载态判断与可选链守卫：if (!data) return <Skeleton /> 或使用 data?.items ?? []。 |
| `Module not found / Cannot find module` | AI 虚构了不存在的组件路径、@/ 别名配置有误，或新增依赖忘记执行 npm install。 | 核对路径大小写与 tsconfig paths 别名。缺失包在终端运行 npm install <pkg>。 |
| `Hydration mismatch (Next.js 高频)` | 在组件初次渲染时直接读取 Date.now()、window.innerWidth、localStorage 或受浏览器插件注入干扰。 | 把依赖浏览器环境或随机值的渲染放进 useEffect(() => setMounted(true), []) 之后执行。 |
| `Too many re-renders` | 在组件函数体顶层直接调用了 setState，或 onClick={fn()} 写成了立即执行而非传函数引用 onClick={() => fn()}。 | 将 setState 移入事件处理函数或带正确依赖项的 useEffect 内。 |
| `ECONNREFUSED` | 数据库/后端服务未启动、.env 里的 PORT 或 DATABASE_URL 配错，或主机用了 127.0.0.1 vs 容器域名不一致。 | 先确认本地 Postgres / Express 进程正在运行，再核对 .env 连接串端口。 |

#### M10 设计 Token 锁定与三态界面自检清单
```markdown
- [ ] 色彩系统：仅使用预定义表面色、正文主色与唯一品牌强调色
- [ ] 对比度检查：正文文字与背景满足 >= 4.5:1（WCAG AA）
- [ ] 三态完备：Loading 骨架屏 / Empty 引导操作 / Error 重试按钮齐全
- [ ] 响应视口：375px 窄屏与 1280px 桌面均无横向滚动条溢出
```
::::

::::slot{type="extension" audience="all"}
**课堂演练建议**：把上面的 `Bad Prompt` 与 `Good Blueprint` 在同一分支起点分别跑一次，记录两轮修改波及到的文件个数，是建立边界直觉最直接的方法。
::::
:::
