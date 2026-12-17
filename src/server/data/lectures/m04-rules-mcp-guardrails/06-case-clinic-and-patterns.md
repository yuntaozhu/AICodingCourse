---
moduleId: m4
chapterTitle: "06 · 实战案例诊所与设计模式"
---

:::concept{id="m4-concept-design-patterns" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 设计模式试点与反过度抽象诊断

#### 试点主题：M4 · Rules / MCP 工具接入与 Adapter / Strategy / Ports 边界
- **决策核心问题**：如何在接入不同大模型或外部 MCP 工具时，用 Ports + Adapter + Registry 隔离提供方差异与权限范围，同时不为单一工具堆砌插件内核？

##### 端口与适配器边界（Ports & Adapter Pattern）
- **核心目标**：核心业务仅依赖领域语义 Port 接口，将供应商 SDK、错误码与鉴权细节收敛进 Adapter。
- **变化轴与问题**：直接把某家模型/搜索 SDK 的专有请求结构散落在业务代码里，会导致换模型或本地测试时大面积改业务层。变化方向在于“供应商协议和密钥会换，核心业务语义稳定”。
- **最简可用实现**：
```ts
// 当全系统只接 1 家稳定模型且短期绝不替换时：1 个包装函数即可
export async function summarizeDoc(text: string): Promise<string> {
  return modelSdk.generate({ prompt: text });
}
```
- **模式边界解法**：
```ts
// 1. Port（领域需要什么能力，不含供应商字段）
export interface DocSearchPort {
  searchPublicDocs(tenantId: string, query: string): Promise<Array<{ id: string; url: string }>>;
}
// 2. Adapter（仅在服务端适配器层读取环境变量并转换协议）
export function createMcpSearchAdapter(tokenEnvKey: string): DocSearchPort {
  return {
    async searchPublicDocs(tenantId, query) {
      const apiKey = process.env[tokenEnvKey];
      if (!apiKey) throw new Error("Missing server token");
      return callRemoteSearchNormalized(apiKey, tenantId, query);
    },
  };
}
```
- **AI 协作规范**：在 `.cursor/rules` 明确规定：业务服务只允许 import `ports/`，禁止直接引用具体第三方 SDK 与硬编码密钥。
- **代价与反例警示**：代价：需要多写一层领域数据映射类型（DTO）。
反例：只有 1 个读取函数却造出 AbstractAdapterFactory + DynamicPluginLoader + ReflectionMapper。
- **客观验收项**：
  - 静态审计确认前端与业务目录零硬编码密钥或供应商私有凭证字段
  - 用离线 Stub 实现 Port 接口运行全套业务测试，不依赖真实外网秘钥
- **何时坚决不用（防过度抽象）**：一次性个人脚本或全站只有 1 处简单单向调用且已明确不切换供应商时，直接函数封装即可。

##### 策略注册表与权限门禁（Strategy / Policy & Tool Registry）
- **核心目标**：用显式白名单 Registry 管理 MCP 工具的只读/写入分类与策略判定，拒绝隐式通配权限。
- **变化轴与问题**：AI 接入新 MCP 工具后常默认全量放行所有 tool calls，或用长串 `if/else` 硬编码供应商权限。变化方向是“工具数量与环境策略按规则独立增减”。
- **最简可用实现**：
```ts
// 只有 2 个固定只读工具时，一个 ReadonlySet 白名单已足矣
const ALLOWED_TOOLS = new Set(["kb_search", "spec_read"]);
```
- **模式边界解法**：
```ts
export interface ToolPolicyEntry {
  name: string;
  access: "read_only" | "write_gated";
  requiresApproval: boolean;
}
const TOOL_REGISTRY: Record<string, ToolPolicyEntry> = {
  kb_search: { name: "kb_search", access: "read_only", requiresApproval: false },
  db_migrate: { name: "db_migrate", access: "write_gated", requiresApproval: true },
};
export function assertToolAllowed(toolName: string, humanApproved: boolean) {
  const entry = TOOL_REGISTRY[toolName];
  if (!entry) throw new Error(\
```
- **AI 协作规范**：在 Rules 中禁止 `eval` / 动态远程拉取未签名 MCP 清单，要求 `mcp.json` 一律只读环境变量占位符 `${VAR}`。
- **代价与反例警示**：代价：每次新增工具必须在 Registry 登记元数据，否则默认拒绝。
反例：写一个支持热更新 Lua 脚本的通用策略虚拟机。
- **客观验收项**：
  - 传入未登记工具名，确认 `assertToolAllowed` 默认拒绝并抛出明确错误
  - 对 `write_gated` 工具在 `humanApproved=false` 时断言拦截
- **何时坚决不用（防过度抽象）**：内部纯展示型单工具脚本且无任何写入副作用与多角色鉴权要求。

##### 分域 Rules 与只读红线隔离（Glob-Scoped Rules & Immutable Redlines）
- **核心目标**：把全仓红线（密钥/鉴权）与特定目录规范拆分成按 `globs` 按需挂载的小文件，避免单文件千行污染上下文。
- **变化轴与问题**：把前端样式偏好、数据库规则和密钥禁忌混在同一个 800 行 `.cursorrules` 中，会导致模型注意力稀释并忽略关键安全条款。
- **最简可用实现**：
```ts
// 极简小型项目（< 10 文件）直接用 1 份 <= 40 行的核心 Rules 即可
```
- **模式边界解法**：
```ts
// rules/00-core-redlines.mdc (alwaysApply: true, 锁定红线)
// rules/20-mcp-tools.mdc (globs: ["src/server/mcp/**", "mcp.json"], alwaysApply: false)
// 通过 globs 按修改文件精确触发对应规则，不污染 UI 组件编辑上下文
```
- **AI 协作规范**：在工作区配置 `blockedPaths` 锁定 `00-core-redlines.mdc`，确保学员或 AI 补丁无法覆盖安全红线。
- **代价与反例警示**：代价：需要定期校验 globs 路径是否跟目录改写保持一致。
反例：为 5 个小文件建立 25 个互相矛盾的 `.mdc` 规则切片。
- **客观验收项**：
  - 静态审计验证触碰 `rules/00-core-redlines.mdc` 或硬编码密钥立即返回 422 阻断
- **何时坚决不用（防过度抽象）**：总文件数不超过 8 个的轻量演示仓库，保持单份简短清晰的 Rules 更易维护。
::::

::::slot{type="fact" ttlDays="120"}
- 工程模式自检四问：① 当前真实的变化点是什么？② 不用模式会坏在哪里？③ 引入抽象后新人读懂难度增加了多少？④ 现阶段能否先用更简单的纯函数替代？
::::
:::

:::concept{id="m4-concept-case-clinic" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### 真实工程案例诊所与迁移路径

#### CASE 03 · ECE-Brain · AI 会议系统与协作工程
- **实际问题起点**：团队/教研会议的讨论往往散落在即时消息中。若直接接入通用聊天机器人，AI 常在错误议程插话、越权引用保密附件，且更换模型后行为不可控。
- **系统构建产物**：围绕真实会议流转设计“议程状态机（未开始/讨论中/待表决/已归档） + AI 发言决策责任链 + 可插拔模型 Provider Adapter + 检索前权限过滤”架构，并配套对话失败场景回归集。
- **客观核验方式**：非法状态流转单元测试、AI 抢话与越权资料拒答率 Eval、多模型切换回退测试与教师架构边界 Review。
- **当前边界与诚实限制**：已实现开源原型与课程实训沙盘。真实企业/实验室落地前需补齐独立音频转写部署、人员鉴权映射与审计日志归档。

#### CASE 04 · GEO 企业系统 · 真实事实库、合规审计与引用监测
- **实际问题起点**：外包开发不了解医疗等强监管行业的合规红线，模型直接生成宣传页面极易编造参数。同时企业难以分辨“页面 Schema 审计通过”与“真实模型引用和获客转化”。
- **系统构建产物**：搭建“企业真实事实访谈库 → 结构化 Schema（缺证据字段强制保持待核验）→ 静态规则与禁宣词门禁 → 人工复核放行 → 非品牌问题跨模型抽样追踪”企业工作台。
- **客观核验方式**：规则引擎零禁宣词与零过期公告召回校验 + 人工事实核查门禁 + 定期对多模型发起非品牌查询记录来源引用与网站真实线索对照。
- **当前边界与诚实限制**：已完成原型与静态门禁体系。长期自然检索引用效果受行业竞争与外部权重影响，需持续监测并剔除非 GEO 归因因素。

#### 跨场景迁移要点
- 无论面向团队内部工具还是对外商业产品，都须坚持“先划边界、再做最小切片、用客观命令验真”。
::::

::::slot{type="primer" audience="pm"}
**非技术背景同学如何参与案例诊所**：不必陷入具体语法细节，只需抓住三件事——输入边界有哪些禁止字段、异常发生时用户看到什么明确提示、上线前由谁执行了哪一条客观检查。
::::
:::

:::concept{id="m4-concept-ce-no-cot-mdc" requiresPriorHookId="m4-hook-rules-clash"}
::::slot{type="narrative"}
### Coding Everything · 不锁思考路径（CE_THICKEN）

禁止把 CoT 话术写进 `.mdc`；换代做减法；HITL 写操作。外脑：`SOCRATIC_PACK.md` · `_source-kb/m4/links.md`
::::
:::
