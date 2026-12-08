---
moduleId: m12
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m12-concept-design-patterns" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 试点主题：M12 · 运行时知识库：Pipeline / Chain of Responsibility & ACL 前置过滤
- **决策核心问题**：为什么访问控制与过期文档淘汰必须在向量/关键词检索之前作为硬 Pipeline 过滤生效，而不是在拿到文档之后让大模型过滤？

##### 检索前置过滤管道（ACL Pre-filter Retrieval Pipeline）
- **核心目标**：严格按「身份认证 -> 租户/角色 Pre-filter + Active 过滤 -> 排序召回 -> 引用校验 -> 缺据拒答」顺序串联。
- **变化轴与问题**：常见致命 Bug（Post-filter 越权）是先检索 Top-K 全部文档再拼接给模型并在 Prompt 里要求“不要泄露无权段落”——一旦遭遇提示词注入或摘要改写即全线泄露。变化方向是“检索管道各阶段责任固定、不可颠倒”。
- **最简可用实现**：
```ts
// 轻量知识库管道：1 个纯函数按固定 3 步串联 filter -> rank -> cite
const eligible = docs.filter(d => d.tenantId === ctx.tenantId && d.allowedRoles.includes(ctx.role) && d.status === "active");
```
- **模式边界解法**：
```ts
export function retrieveWithPreFilter(docs: KbDoc[], ctx: { tenantId: string; role: Role }, query: string) {
  // Stage 1: ACL & Tombstone 硬前置过滤（模型永不接触越权或废止原文）
  const authorized = docs.filter(
    (d) => d.tenantId === ctx.tenantId && d.allowedRoles.includes(ctx.role) && d.status === "active"
  );
  // Stage 2: 相关性排序 (仅在合规集合上检索)
  const hits = rankByRelevance(authorized, query).slice(0, 3);
  // Stage 3: 零依据强拒答契约
  if (hits.length === 0) return { refused: true as const, citations: [] };
  return { refused: false as const, citations: hits.map((h) => ({ docId: h.id, url: h.sourceUrl, version: h.version })) };
}
```
- **AI 协作规范**：在 M12 Eval (`runtime-kb-acl-eval-v1`) 中必须保留至少 1 条跨租户越权、1 条角色越权与 1 条 Tombstone 过期文档负向测试用例。
- **代价与反例警示**：代价：前置过滤索引字段（tenantId / role / status）必须在入库时强制标注且有默认值。
反例：为 500 篇文档接入重型微服务分布式图数据库和三套同步消息队列。
- **客观验收项**：
  - 开启模拟关闭 ACL Pre-filter 开关，验证 Eval 立刻抓出 `aclLeakCount > 0` 并 FAIL
  - 用 `guest` 请求 `admin` 文档或用任意角色请求 `deprecated` 文档，验证 0 条命中并触发拒答
- **何时坚决不用（防过度抽象）**：全库所有内容均 100% 面向公网完全公开且无历史版本淘汰需求的单一静态 FAQ 列表，可省略租户鉴权字段但仍须保留来源链接。

##### 可审计守卫链（Chain of Responsibility Guards）
- **核心目标**：把租户隔离、角色权限、文档有效性（Tombstone）和引用完整性拆分为独立可单测的 Guard 节点，按序执行。
- **变化轴与问题**：当所有过滤判断混成一个长布尔表达式时，一旦漏查某一种过期/跨租户条件很难排查原因。变化方向是“合规审查规则独立增减并需输出拒答定位”。
- **最简可用实现**：
```ts
// 只有 2 条固定条件时直接用 && 连接的纯函数筛选更直观
```
- **模式边界解法**：
```ts
type KbGuard = (doc: KbDoc, ctx: QueryCtx) => { ok: true } | { ok: false; reason: string };
const GUARD_CHAIN: KbGuard[] = [
  (doc, ctx) => (doc.tenantId === ctx.tenantId ? { ok: true } : { ok: false, reason: "tenant_mismatch" }),
  (doc, ctx) => (doc.allowedRoles.includes(ctx.role) ? { ok: true } : { ok: false, reason: "role_denied" }),
  (doc) => (doc.status === "active" ? { ok: true } : { ok: false, reason: "tombstone_deprecated" }),
];
```
- **AI 协作规范**：要求 AI 为链上每个 Guard 节点写 1 条独立失败断言，确保任何节点被删掉测试立即变红。
- **代价与反例警示**：代价：需防止 Guard 链里出现顺序混乱（例如先做向量查询再跑 Guard 链）。
反例：写一个支持运行期动态字节码织入的 AOP 拦截器框架。
- **客观验收项**：
  - 逐一破坏租户、角色、status 三个字段中的任意一个，验证 Guard 链返回明确拒因
- **何时坚决不用（防过度抽象）**：只有单一公开集合、最多 1~2 个布尔过滤条件的轻量检索函数。

##### 引用锚定与无据拒答（Grounded Citation & Zero-Evidence Refusal）
- **核心目标**：只有绑定了有效 `sourceUrl + version` 的命中片段才允许组织回答；召回为空时宁可拒答也不允许用模型常识猜测补充。
- **变化轴与问题**：当旧政策被标记 Tombstone 后知识库里暂时没有新文件，普通大模型会顺手用旧预训练记忆“编一个看似合理的答复”。
- **最简可用实现**：
```ts
if (citations.length === 0) return { refused: true, answer: "当前授权知识库无有效依据，已拒绝作答。" };
```
- **模式边界解法**：
```ts
export function formatGroundedAnswer(citations: Citation[], summary: string) {
  if (citations.length === 0) {
    return { refused: true, answer: "依据不足或文档已废止（Tombstone），请转人工核实。", citations: [] };
  }
  return { refused: false, answer: summary, citations };
}
```
- **AI 协作规范**：把 `refusalAccuracy >= 75%` 纳入标准化 Eval 通过硬阈值，不允许跳过空召回测试用例。
- **代价与反例警示**：代价：召回门限调得过严时可能提高正当问题的拒答率，需要用 Eval 调优 Recall@K。
反例：在拒答分支里依然顺手附上一句“但按通用经验可能是……”。
- **客观验收项**：
  - 查询已废止的 2024 旧政策时，验证 `staleRecallCount === 0` 且 `refused === true`
- **何时坚决不用（防过度抽象）**：开放式创意头脑风暴场景（不涉及事实一致性或企业合规问答）。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m12-concept-case-clinic" requiresPriorHookId="m12-hook-acl-leak"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 03 · ECE-Brain · AI 会议系统与协作工程
- **实际问题起点**：团队/教研会议的讨论往往散落在即时消息中；若直接接入通用聊天机器人，AI 常在错误议程插话、越权引用保密附件，且更换模型后行为不可控。
- **系统构建产物**：围绕真实会议流转设计“议程状态机（未开始/讨论中/待表决/已归档） + AI 发言决策责任链 + 可插拔模型 Provider Adapter + 检索前权限过滤”架构，并配套对话失败场景回归集。
- **客观核验方式**：非法状态流转单元测试、AI 抢话与越权资料拒答率 Eval、多模型切换回退测试与教师架构边界 Review。
- **当前边界与诚实限制**：已实现开源原型与课程实训沙盘；真实企业/实验室落地前需补齐独立音频转写部署、人员鉴权映射与审计日志归档。

#### CASE 04 · GEO 企业系统 · 真实事实库、合规审计与引用监测
- **实际问题起点**：外包开发不了解医疗等强监管行业的合规红线，模型直接生成宣传页面极易编造参数；同时企业难以分辨“页面 Schema 审计通过”与“真实模型引用和获客转化”。
- **系统构建产物**：搭建“企业真实事实访谈库 → 结构化 Schema（缺证据字段强制保持待核验）→ 静态规则与禁宣词门禁 → 人工复核放行 → 非品牌问题跨模型抽样追踪”企业工作台。
- **客观核验方式**：规则引擎零禁宣词与零过期公告召回校验 + 人工事实核查门禁 + 定期对多模型发起非品牌查询记录来源引用与网站真实线索对照。
- **当前边界与诚实限制**：已完成原型与静态门禁体系；长期自然检索引用效果受行业竞争与外部权重影响，需持续监测并剔除非 GEO 归因因素。

#### CASE 06 · 哲学研究平台 · 原典对照与防幻觉引文工作台
- **实际问题起点**：AI 辅助哲学与人文研究时极易伪造原典页码或混淆不同学派概念边界。
- **系统构建产物**：按“概念界定 → 核心论点 → 常见反驳 → 权威出处”组织检索上下文与引文锚点，强制要求缺出处时安全拒答。
- **客观核验方式**：原典卷次核查 + 负向“无出处必须拒答”用例验证。
- **当前边界与诚实限制**：已实现研究工作台原型；持续扩充原典语料需经著作权与学术合规审查。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::
