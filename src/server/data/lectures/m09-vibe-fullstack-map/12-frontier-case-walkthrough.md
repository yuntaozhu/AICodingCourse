---
moduleId: m9
chapterTitle: "12 · 前沿实战：全栈混合故障分层定位与 ADR"
---

:::concept{id="m9-concept-frontier-case" requiresPriorHookId="m9-hook-vanishing-state"}
::::slot{type="narrative"}
### 本课前沿开发案例：《解剖“前端白屏 + CORS + 401 + 缺环境变量”混合故障》

#### 一、探讨议题
不会手写每行代码时，如何靠白盒地图 5 分钟精准定位故障发生在前端、接口还是数据库？

#### 二、三步本地跟跑指令
1. 按浏览器 Network → 服务端日志 → `.env` 检查顺序分层排查。
2. 修复白名单域名与鉴权中间件（严禁使用 `origin: "*"` 绕过）。
3. 记录一份简短 ADR（架构决策记录）存入本地外脑。

#### 三、下课带走产出与验收命令
- **产出物**：修好的全栈仓库 + 5 分钟排错记录 + ADR。
- **验收命令**：页面恢复正常渲染且受保护接口返回 `200`。
::::
:::

:::teacher{id="m9-case-script" duration="12m" only="instructor"}
### M9 课堂实操要点
- 故意删除 `.env` 中一个变量并触发 CORS 报错，带学生看懂 Network 状态码而非盲目重试。
:::
