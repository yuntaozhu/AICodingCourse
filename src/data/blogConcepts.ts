export interface BlogConceptEntry {
  slug: string;
  term: string;
  aliases: string[];
  summary: string;
  boundary: string;
  relatedModuleIds: string[];
}

/** 专栏核心原创概念与工程术语词库（支撑正文匹配与右侧概念卡片） */
export const BLOG_CONCEPTS: BlogConceptEntry[] = [
  {
    slug: "acl-pre-filter",
    term: "ACL Pre-filter（权限前置过滤）",
    aliases: ["ACL Pre-filter", "Pre-filtering", "权限前置过滤", "权限感知检索"],
    summary: "把租户、用户组与密级条件直接下推到向量与 BM25 每个检索分支内部执行，确保无权分块绝不出库。",
    boundary: "绝不能只在融合重排后做后置过滤，否则既存在中间环节泄露风险，也会把 Top-K 剪空。",
    relatedModuleIds: ["m12", "m4"],
  },
  {
    slug: "rrf-hybrid-search",
    term: "RRF 混合检索融合",
    aliases: ["RRF", "Reciprocal Rank Fusion", "混合检索"],
    summary: "用公式 1/(k + rank) 按名次融合 BM25 词法召回与稠密向量语义召回，无需对异构分数量纲做脆弱归一化。",
    boundary: "RRF 只解决初筛融合，高精度场景仍需在 Top-N 之后接 Cross-Encoder 重排。",
    relatedModuleIds: ["m12", "m2"],
  },
  {
    slug: "durable-execution",
    term: "持久化执行与检查点",
    aliases: ["Durable Execution", "检查点", "Checkpoint", "Execution State"],
    summary: "将智能体执行进度与每步状态快照原子写入持久化库，与工作记忆隔离，崩溃或等待审批后从断点无损续跑。",
    boundary: "外部副作用调用必须配合 idempotency_key 与对账查询，平台不盲目承诺严格一次执行。",
    relatedModuleIds: ["m8", "m4"],
  },
  {
    slug: "tool-bloat",
    term: "工具膨胀（Tool Bloat）",
    aliases: ["工具膨胀", "Tool Bloat", "极简工具集"],
    summary: "上下文里塞入过多工具定义或深层嵌套参数，导致模型选错工具、触发死循环并推高延迟与费用。",
    boundary: "单个工具参数建议少于 5 个、采用简单类型与固定枚举，按当前任务按需加载。",
    relatedModuleIds: ["m4", "m7"],
  },
  {
    slug: "meta-knowledge-graph",
    term: "元知识图谱（Context Graph）",
    aliases: ["元知识图谱", "Context Graph", "Meta Knowledge Graph"],
    summary: "在领域事实图谱之外，专门记录决策原因、实体消歧规则与运行轨迹的共享上下文底座。",
    boundary: "后台自动提炼的经验必须经过人类验收门禁才能晋升，避免把高频错误放大为长期规则。",
    relatedModuleIds: ["m2", "m8", "m12"],
  },
  {
    slug: "harness-engineering",
    term: "Harness 工程纪律",
    aliases: ["Harness", "状态机", "沙箱隔离", "评估门禁"],
    summary: "围绕大模型构建确定性的权限校验、状态机跃迁、沙箱执行、预算熔断与可观测追踪外围系统。",
    boundary: "LLM 只负责提议下一步动作，控制权与停机开关永远留在运行时代码里。",
    relatedModuleIds: ["m1", "m4", "m7", "m8"],
  },
  {
    slug: "model-collapse",
    term: "模型坍缩（Model Collapse）",
    aliases: ["模型坍缩", "Model Collapse", "递归合成数据"],
    summary: "模型持续用合成文本递归训练会丢失分布长尾事件与真实误差信号，最终导致输出同质化与退化。",
    boundary: "一手现场经验、失败日志与真实数据配比是防止知识库与模型退化的核心资产。",
    relatedModuleIds: ["m2", "m7"],
  },
  {
    slug: "context-engineering",
    term: "上下文工程（Context Engineering）",
    aliases: ["Context Engineering", "上下文工程", "Token 预算", "上下文卸载"],
    summary: "按任务阶段与 Token 预算动态挑选系统规则、任务状态、检索片段与近期对话，并通过落盘卸载与可回溯压缩对抗 Context Rot。",
    boundary: "不能把完整聊天历史或全量工具描述直接塞进每一轮窗口，大结果必须先落盘再按需回读。",
    relatedModuleIds: ["m2", "m4", "m7"],
  },
  {
    slug: "working-vs-long-term-memory",
    term: "工作记忆 vs 长期记忆",
    aliases: ["工作记忆", "Working Memory", "长期记忆", "情景记忆", "程序记忆"],
    summary: "工作记忆服务当前活跃任务的动态窗口拼装；长期记忆分为语义、情景与程序三类，以关系库/文档库为权威主库，向量仅作派生索引。",
    boundary: "召回记忆只是不可信数据而非系统指令，写入前必须经过权限与防投毒门禁。",
    relatedModuleIds: ["m2", "m8", "m12"],
  },
  {
    slug: "tombstone-invalidation",
    term: "Tombstone 废止门禁",
    aliases: ["Tombstone", "废止标记", "SUPERSEDED", "时效失效"],
    summary: "当业务规则、法条或文档版本被取代或废止时，通过显式墓碑字段与 superseded_by 版本链把旧记录排除出默认激活检索视图。",
    boundary: "绝不能只靠更新提示词说明「以新版为准」，必须在数据库查询条件与索引层完成硬剔除。",
    relatedModuleIds: ["m12", "m13-eng"],
  },
  {
    slug: "write-gate-memory",
    term: "Write Gate 记忆写入门禁",
    aliases: ["Write Gate", "写入门禁", "防记忆投毒"],
    summary: "在任何内容进入长期记忆主库前执行信任分级、权限核验、来源绑定与过期时间校验，拦截一次性日志、未验证猜测与外部指令注入。",
    boundary: "网页或外部工具返回的文本一律视作低信任数据，禁止直接升格为系统规则。",
    relatedModuleIds: ["m4", "m8", "m12"],
  },
  {
    slug: "llm-wiki-compiler",
    term: "LLM Wiki 构建期预编译",
    aliases: ["LLM Wiki", "构建期预编译", "wiki-compiler", "INDEX.md"],
    summary: "把相对稳定的原始语料在构建期预编译为带层级目录、双链与对比表的结构化 Markdown Wiki，避免每次提问时让模型现场拼接碎片。",
    boundary: "仅适用于语料相对稳定且查询维度可预测的场景，高频实时数据仍需结合检索或受控计算。",
    relatedModuleIds: ["m2", "m12"],
  },
  {
    slug: "token-prompt-prefix-cache",
    term: "TokenPrompt 仅追加缓存",
    aliases: ["TokenPrompt", "Prefix Caching", "前缀缓存"],
    summary: "在多轮长程 Agent 循环中全程维护 token_ids 数组，仅在末尾追加新生成 token 与工具返回，保持前缀字节与分词边界完全不变以复用 KV Cache。",
    boundary: "每轮重新把完整对话拼接为字符串再分词会破坏前缀一致性，导致长会话重复重算。",
    relatedModuleIds: ["m7", "m10"],
  },
  {
    slug: "outer-harness-guardrails",
    term: "Outer Harness 仓级护栏",
    aliases: ["Outer Harness", "仓级护栏", "AGENTS.md", "CI 硬闸"],
    summary: "独立于具体客户端或模型之外的仓库级运行护栏，包含 200 行以内的规则地图、受保护测试路径、类型与体积门禁以及真实报错日志回喂。",
    boundary: "禁止让 Agent 通过修改或跳过测试来换取绿灯，证明命令必须在最后一次编辑之后运行。",
    relatedModuleIds: ["m1", "m4", "m5", "m9"],
  },
  {
    slug: "cite-or-refuse-graphrag",
    term: "Cite-or-Refuse 路径拒答",
    aliases: ["Cite-or-Refuse", "有路径才作答", "路径拒答"],
    summary: "在图谱或深度研究问答中，要求任何实体连接或事实声称必须回溯到已打开的原文段落或完整跳数路径，否则由代码强制改写为拒答。",
    boundary: "搜索摘要与孤立实体名不能替代原文段落，正确拒答率应与准确率同等入账评测。",
    relatedModuleIds: ["m12", "m13-eng"],
  },
  {
    slug: "agent-sandbox-idle-cost-autosleep",
    term: "沙盒隔离与空闲休眠成本控制",
    aliases: ["沙盒空闲休眠", "Auto-sleep", "agent-sandbox-idle-cost-autosleep"],
    summary: "将编码 Agent 放进独立容器或 Git Worktree 沙盒，并配置空闲自动休眠与按秒计费边界，防止失控死循环烧空预算。",
    boundary: "沙盒空闲超时与单次执行预算必须写在平台控制层，不能靠模型自律。",
    relatedModuleIds: ["m4", "m8"],
  },
  {
    slug: "agent-skills-eval-baseline-length",
    term: "Agent 技能评测基线与长度控制",
    aliases: ["Skills 评测基线", "agent-skills-eval-baseline-length"],
    summary: "为技能说明书与读取器建立固定题集基线，验证增加机制或裁剪篇幅后任务完成率与 Token 消耗的真实净变化。",
    boundary: "未跑通固定题集对比前，禁止仅凭主观体验增加提示词或工具数量。",
    relatedModuleIds: ["m7", "m9"],
  },
  {
    slug: "durable-ai-kb-markdown-git",
    term: "Markdown + Git 长青个人知识库",
    aliases: ["Markdown + Git 知识库", "durable-ai-kb-markdown-git"],
    summary: "把可读、可 diff 的 Markdown 与 Git 留作事实底座，把向量索引与检索外壳视为可随时重建的派生层。",
    boundary: "禁止把权威知识锁死在私有向量库或黑盒数据库中，丢失版本追溯能力。",
    relatedModuleIds: ["m1", "m2", "m12"],
  },
  {
    slug: "agent-memory-write-gate-expire",
    term: "记忆写入门禁与 TTL 过期淘汰",
    aliases: ["记忆过期淘汰", "agent-memory-write-gate-expire"],
    summary: "写入长期记忆前校验来源可信度，并为时效性事实绑定 TTL 过期时间与覆盖链，防止陈旧结论污染新决策。",
    boundary: "临时工具观察结果与未经核验的猜想禁止直接写入长期记忆主库。",
    relatedModuleIds: ["m8", "m12"],
  },
  {
    slug: "long-run-context-offload-compaction",
    term: "长程上下文卸载与可回溯压缩",
    aliases: ["上下文卸载与压缩", "long-run-context-offload-compaction"],
    summary: "长会话中将大体积工具输出先落盘保存，窗口内仅保留路径摘要与最新状态，避免上下文腐烂（Context Rot）。",
    boundary: "压缩摘要必须保留原始文件引用与关键约束，不能盲目丢弃报错堆栈。",
    relatedModuleIds: ["m4", "m7"],
  },
  {
    slug: "plan-mode-scope-convergence",
    term: "Plan 模式与边界收敛",
    aliases: ["Plan模式与边界收敛", "Plan 模式", "In/Out of Scope"],
    summary: "动手改代码前先用 Plan 模式写清允许改动的文件白名单（In Scope）与禁止触碰区（Out of Scope），防止 AI 顺手改坏邻近模块。",
    boundary: "未确认文件白名单前不进入自动写文件循环。",
    relatedModuleIds: ["m1", "m4", "m5"],
  },
  {
    slug: "physical-limit-circuit-breaker",
    term: "物理极值熔断",
    aliases: ["物理极值熔断", "确定性极值校验"],
    summary: "在 AI 视觉或数值输出进入战报前，用真实物理极值与几何交叉锁（如球速上限、IoU 重叠度）做硬拦截。",
    boundary: "模型只负责识别与提议，违反物理常识的结果由代码直接拦截。",
    relatedModuleIds: ["m4", "m9"],
  },
  {
    slug: "spec-and-dod-gates",
    term: "Spec 规格与 DoD 门禁",
    aliases: ["Spec 规格", "DoD 门禁", "Definition of Done"],
    summary: "把需求写成可检验的规格（Spec），并把完成定义（DoD）绑定到 TypeScript 类型检查、构建与单测绿灯。",
    boundary: "聊天窗口里的「已完成」不算数，必须由独立命令返回 0 退出码才算通过。",
    relatedModuleIds: ["m1", "m4", "m5"],
  },
];

/** 按文章标题、摘要、标签与正文匹配最多 3 个最相关的核心概念 */
export function matchConceptsForPost(text: string, limit = 3): BlogConceptEntry[] {
  const haystack = text.toLowerCase();
  const scored = BLOG_CONCEPTS.map((c) => {
    let hits = 0;
    for (const alias of c.aliases) {
      if (haystack.includes(alias.toLowerCase())) hits += 1;
    }
    return { concept: c, hits };
  })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits);
  return scored.slice(0, limit).map((item) => item.concept);
}
