export interface VisualSlideShortcut {
  label: string;
  kind: "交互模拟" | "时序/流程" | "代码对比" | "图表/热力" | "实战案例";
  slideOffset: number;
}

export interface ModuleVisualHighlight {
  caseTitle: string;
  caseOffset: number;
  visuals: VisualSlideShortcut[];
}

export const MODULE_VISUAL_HIGHLIGHTS: Record<string, ModuleVisualHighlight> = {
  m1: {
    caseTitle: "三大前沿体验案例：虚拟董事会 / 论文仿真实验室 / 本地数字分身",
    caseOffset: 3,
    visuals: [
      { label: "一次对话 vs 一个工程目录树", kind: "代码对比", slideOffset: 26 },
      { label: "传统团队 42 天 vs 单人 2 天", kind: "图表/热力", slideOffset: 27 },
      { label: "三大案例对应后续课程路线", kind: "时序/流程", slideOffset: 28 },
    ],
  },
  m2: {
    caseTitle: "《50 篇前沿 AI 论文与行业情报本地外脑库治理》",
    caseOffset: 20,
    visuals: [
      { label: "越塞越笨 U 形召回曲线", kind: "交互模拟", slideOffset: 15 },
      { label: "128k 窗口 50 篇论文预算账", kind: "交互模拟", slideOffset: 16 },
      { label: "常驻 / 按需 / 禁入三层外脑", kind: "时序/流程", slideOffset: 17 },
      { label: "外脑索引仓库目录树对比", kind: "代码对比", slideOffset: 18 },
    ],
  },
  m3: {
    caseTitle: "《AI 订阅与 API 额度分账风控台（三层全栈原型）》",
    caseOffset: 19,
    visuals: [
      { label: "前端伪鉴权绕过时序", kind: "时序/流程", slideOffset: 14 },
      { label: "支付回调重放找错", kind: "交互模拟", slideOffset: 15 },
      { label: "轻量三层边界手绘草图", kind: "时序/流程", slideOffset: 16 },
      { label: "上线前三项红绿灯回放", kind: "交互模拟", slideOffset: 17 },
    ],
  },
  m4: {
    caseTitle: "《一人投研/创作工作台的目录级 .mdc 宪法与 MCP 直连》",
    caseOffset: 20,
    visuals: [
      { label: "有规则 vs 无规则输出对比", kind: "代码对比", slideOffset: 15 },
      { label: "globs 目录级规则管辖树", kind: "代码对比", slideOffset: 16 },
      { label: "MCP 最小权限勾选与雷达", kind: "交互模拟", slideOffset: 17 },
      { label: "50 次任务规则拦截热力格", kind: "图表/热力", slideOffset: 18 },
    ],
  },
  m5: {
    caseTitle: "《跨境多币种汇率与阶梯抽成结算引擎》",
    caseOffset: 9,
    visuals: [
      { label: "测试由红变绿三轮自愈回放", kind: "交互模拟", slideOffset: 10 },
      { label: "AI 偷改断言凑绿灯找错", kind: "交互模拟", slideOffset: 11 },
      { label: "自愈熔断轮数成本模拟", kind: "交互模拟", slideOffset: 12 },
      { label: "千单 1 分钱尾差实证图", kind: "图表/热力", slideOffset: 13 },
    ],
  },
  m6: {
    caseTitle: "《多租户 AI 提示词资产库安全加固、并发修补与本地安检》",
    caseOffset: 9,
    visuals: [
      { label: "缺少 tenant_id 越权时序", kind: "时序/流程", slideOffset: 10 },
      { label: "无锁覆盖 vs 409 乐观锁", kind: "图表/热力", slideOffset: 11 },
      { label: "PR 审查批量与漏检率模拟", kind: "交互模拟", slideOffset: 12 },
      { label: "提交前明文密钥本地拦截", kind: "交互模拟", slideOffset: 13 },
    ],
  },
  m7: {
    caseTitle: "《抢救 1000 行崩溃的“AI 多模型比价与实时路由控制台”》",
    caseOffset: 9,
    visuals: [
      { label: "单文件行数 vs 改对率曲线", kind: "交互模拟", slideOffset: 10 },
      { label: "1000 行文件职责耦合热力", kind: "图表/热力", slideOffset: 11 },
      { label: "四层 ≤250 行拆分目录树", kind: "代码对比", slideOffset: 12 },
      { label: "大小模型路由算力账本", kind: "图表/热力", slideOffset: 13 },
    ],
  },
  m8: {
    caseTitle: "《三路 Agent 并行打造“AI 实时热点雷达与多源核真简报站”》",
    caseOffset: 12,
    visuals: [
      { label: "串行 180m vs 并行 65m 甘特图", kind: "图表/热力", slideOffset: 7 },
      { label: "git worktree 三路隔离目录", kind: "代码对比", slideOffset: 8 },
      { label: "handoff.md 跨会话接力时序", kind: "时序/流程", slideOffset: 9 },
      { label: "无交接卡导致重写的失忆对比", kind: "代码对比", slideOffset: 10 },
    ],
  },
  m9: {
    caseTitle: "《解剖“前端白屏 + CORS + 401 + 缺环境变量”混合故障》",
    caseOffset: 15,
    visuals: [
      { label: "一次请求走过的四站路径", kind: "时序/流程", slideOffset: 10 },
      { label: "4 种报错交互定位地图", kind: "交互模拟", slideOffset: 11 },
      { label: "控制台报错原文回放", kind: "交互模拟", slideOffset: 12 },
      { label: "白盒地图 vs 盲猜排错耗时", kind: "图表/热力", slideOffset: 13 },
    ],
  },
  m10: {
    caseTitle: "《用离散设计令牌把“紫色渐变 AI 模板”改造成 Linear 级数据看板》",
    caseOffset: 13,
    visuals: [
      { label: "紫蓝模板味 vs 离散令牌对比", kind: "代码对比", slideOffset: 8 },
      { label: "4/8/16 离散刻度切换对比", kind: "交互模拟", slideOffset: 9 },
      { label: "WCAG 2.2 AA 对比度刻度尺", kind: "交互模拟", slideOffset: 10 },
      { label: "tokens.ts 约束目录树", kind: "代码对比", slideOffset: 11 },
    ],
  },
  m11: {
    caseTitle: "《带“不可逆熔断闸门”的商业合同与交易指令起草 Agent》",
    caseOffset: 11,
    visuals: [
      { label: "Workflow vs Agent 交互象限", kind: "交互模拟", slideOffset: 6 },
      { label: "绿/黄/红三级动作权限分层", kind: "时序/流程", slideOffset: 7 },
      { label: "HITL 挂起与人工拍板时序", kind: "时序/流程", slideOffset: 8 },
      { label: "删掉拍板点的事故开关对比", kind: "交互模拟", slideOffset: 9 },
    ],
  },
  m12: {
    caseTitle: "《企业/投研级防泄密知识问答引擎（ACL 预过滤 + 溯源拒答）》",
    caseOffset: 13,
    visuals: [
      { label: "Post-filter 泄露 vs 预过滤", kind: "时序/流程", slideOffset: 8 },
      { label: "切换身份看 RLS 文档拦截", kind: "交互模拟", slideOffset: 9 },
      { label: "回答与原文段落溯源连线", kind: "图表/热力", slideOffset: 10 },
      { label: "证据门槛 vs 幻觉/误拒答", kind: "交互模拟", slideOffset: 11 },
    ],
  },
  "m13-gov": {
    caseTitle: "《无代码主审医疗/投研 AI 助理执行轨迹与 Go/No-Go 审签》",
    caseOffset: 11,
    visuals: [
      { label: "演示全绿 vs 红队暴露盲区", kind: "代码对比", slideOffset: 6 },
      { label: "执行轨迹越权动作审阅", kind: "时序/流程", slideOffset: 7 },
      { label: "风控严格度与误报/漏报权衡", kind: "交互模拟", slideOffset: 8 },
      { label: "Go / No-Go 红黄绿审签表", kind: "图表/热力", slideOffset: 9 },
    ],
  },
  "m13-eng": {
    caseTitle: "《从 0 到 1 上线带双层 Eval 门禁与 ACL 知识库的真实 AI 产品》",
    caseOffset: 13,
    visuals: [
      { label: "生产五站控制面架构草图", kind: "时序/流程", slideOffset: 8 },
      { label: "脚本门禁 + Promptfoo 双层评测", kind: "时序/流程", slideOffset: 9 },
      { label: "并发请求与超时雪崩滑块", kind: "交互模拟", slideOffset: 10 },
      { label: "上线放行四条命令行证据", kind: "交互模拟", slideOffset: 11 },
    ],
  },
};
