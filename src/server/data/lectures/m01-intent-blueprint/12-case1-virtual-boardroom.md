---
moduleId: m1
chapterTitle: "12 · 案例一详案：私人战略与投资虚拟董事会"
---

:::concept{id="m1-concept-case1-boardroom" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 案例 01：《会争辩的私人战略与投资虚拟董事会》（编码决策）

#### 一、前沿探讨议题
大模型天生存在 **顺从偏见（Sycophancy）**：当你在网页聊天框输入一个自己很想做的计划时，模型往往顺着你的期待补全乐观假设。本案演示如何用本地代码隔离 5 位立场对立的董事，逼它们读取真实 `cashflow.csv` 互相挑刺并把结论落盘 SQLite。

#### 二、课前本地目录初始化
```bash
mkdir virtual-boardroom && cd virtual-boardroom
mkdir -p docs agents server data tests
```

#### 三、三步现场跟跑指令（可复制到本地 AI Coding 工具）
1. **Step 1 · 挂载真实预算表**：
   > 在 `docs/cashflow.csv` 写入个人或一人公司真实储蓄、月固定算力成本与获客单价；只读挂载该文件，禁止修改原始数值。
2. **Step 2 · 建立 5 份隔离角色卡**：
   > 在 `agents/` 下分别创建 `investor.md`、`legal.md`、`competitor.md`、`customer.md`、`cfo.md`。规则：每位董事在首轮发言时互相隔离，严禁附和，每条质疑必须标注 `cashflow.csv#Lxx` 行号。
3. **Step 3 · 启动辩论引擎并写入 SQLite**：
   > 编写 `server/debateEngine.ts` 与前端五维风险雷达图；每次辩论结束写入 `data/decisions.db`，并在 `tests/isolation.test.ts` 验证“撤掉行号引用即报错”。

#### 四、核心防串台断言片段
```ts
expect(cfoOutput.citations.length).toBeGreaterThanOrEqual(1);
expect(cfoOutput.citations[0]).toMatch(/^cashflow\.csv#L\d+$/);
expect(cfoOutput.netMarginCents).toBeLessThan(0);
```

#### 五、60 秒下课验收与排错
- **验收命令**：`npm test -- tests/isolation.test.ts && sqlite3 data/decisions.db "SELECT id, topic, verdict FROM debates LIMIT 3;"`
- **常见卡壳 1（财务董事仍在泛泛而谈）**：检查是否在 `agents/cfo.md` 写死“缺少行号引用直接判为无效输出”。
- **常见卡壳 2（刷新页面记录丢失）**：确认 `debateEngine.ts` 已把结果 `INSERT` 到 `data/decisions.db` 而非只存在内存变量。
- **进阶改装方向**：把 `cashflow.csv` 替换为家庭购房贷款利率表、留学预算表或产品定价表，后续在 **M4 / M8 / M11** 深入。
::::

::::slot{type="fact" ttlDays="180"}
- **教学定位**：编码决策能力，破除单模型迎合偏见。
::::
:::

:::teacher{id="m1-case1-script" duration="25m" only="instructor"}
### 案例 01 · 25 分钟逐分钟带教台本
- **00–03m（对比开场）**：投屏演示把“拿 3 万元做垂直 AI SaaS 可不可行”发给网页聊天框，指出它 300 字客套夸奖里完全没算服务器与获客成本。
- **03–15m（三步构建）**：现场新建 `virtual-boardroom/`，依次执行 Step 1–3，重点展示 5 位董事互相独立读取 `cashflow.csv` 后的尖锐质疑。
- **15–20m（故意翻车演示）**：暂时把 5 位董事拼进同一个历史数组重跑，让学生亲眼看到财务董事立刻软化附和；随后跑 `npm test` 抓出“漏引行号与漏算固定成本”。
- **20–25m（巡堂验收）**：要求每位学员输入一个自己近期纠结的真实决定，确认本地 `decisions.db` 至少落盘 1 条记录。
:::
