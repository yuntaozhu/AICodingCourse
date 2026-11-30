export type CaseDomainKey =
  | "personal-learning"
  | "research-modeling"
  | "enterprise-product"
  | "enterprise-growth";

export type CaseMaturityStatus = "implemented" | "demo_simulated" | "planned";

export type AudienceLane = "student_parent" | "enterprise" | "both";

export interface CaseSixPartTemplate {
  problem: string;
  whatWasBuilt: string;
  learnerRoleAndContribution: string;
  deliverables: string;
  verificationMethod: string;
  currentStageAndLimits: string;
}

export interface CaseStudyRecord {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  domain: CaseDomainKey;
  domainLabel: string;
  audienceLane: AudienceLane;
  maturityStatus: CaseMaturityStatus;
  maturityLabel: string;
  simulationVsRealNote: string;
  coursePathLabel: string;
  moduleIds: string[];
  starterTemplateSlug: string | null;
  patternTags: string[];
  publicUrl?: string;
  publicUrlLabel?: string;
  consentBoundary: string;
  isPrimaryPillar: boolean;
  template: CaseSixPartTemplate;
  workflowSteps: string[];
}

export interface DesignPatternLine {
  id: string;
  name: string;
  englishName: string;
  caseChangePoint: string;
  relatedCaseIds: string[];
  relatedModuleIds: string[];
  withoutPatternRisk: string;
  abstractionCost: string;
  simplerAlternative: string;
}

export const CORE_TEACHING_FLOW_STEPS = [
  { step: "01", title: "业务 / 研究问题", detail: "从真实考后复盘、数模赛题、会议痛点或企业业务事实出发" },
  { step: "02", title: "需求与证据", detail: "拆清数据来源、角色边界与禁止编造的字段清单" },
  { step: "03", title: "Spec / 架构决策", detail: "编写 SPEC.md、ADR 与仅在变化点引入的设计模式" },
  { step: "04", title: "AI Coding 实现", detail: "在 .cursorrules 与目录白名单约束下完成局部 Diff" },
  { step: "05", title: "测试与评审", detail: "确定性判核、静态审计、回归用例与教师 HITL 审校" },
  { step: "06", title: "演示交付", detail: "输出可演示原型、实证报告与交接 Handoff 文档" },
  { step: "07", title: "复盘沉淀", detail: "脱敏归档至双链路 WIKI，经授权进入公开作品集" },
] as const;

export const PATTERN_REFLECTION_QUESTIONS = [
  "当前真正发生的变化点是什么？",
  "如果不加这个设计模式，代码会退化出什么具体问题？",
  "引入这个抽象会带来哪些维护与理解成本？",
  "在当前规模下，有没有更简单的确定性实现？",
] as const;

export const DESIGN_PATTERN_LINES: DesignPatternLine[] = [
  {
    id: "state-machine",
    name: "状态机",
    englishName: "State Machine",
    caseChangePoint: "会议生命周期、作业提交状态（draft → submitted → changes_requested → approved）与复测闭环",
    relatedCaseIds: ["ece-brain", "keymaster"],
    relatedModuleIds: ["m3", "m8", "m11"],
    withoutPatternRisk: "散落的 boolean 开关导致“未审过直接发布”或会议已结束仍触发 AI 抢话",
    abstractionCost: "需要维护显式状态转换表与非法流转拦截测试",
    simplerAlternative: "仅有 2 个固定阶段且无回退分支时，可直接用枚举字段 + 单函数校验",
  },
  {
    id: "strategy-adapter",
    name: "策略与适配器",
    englishName: "Strategy / Adapter",
    caseChangePoint: "多模型 Provider 边界切换、不同检索器与多渠道发布接口解耦",
    relatedCaseIds: ["ece-brain", "geo", "himcm"],
    relatedModuleIds: ["m4", "m9", "m12"],
    withoutPatternRisk: "业务逻辑直接耦合单一模型 SDK，换模型或降级回放时全仓库重写",
    abstractionCost: "需定义统一请求/响应契约，增加一层接口映射代码",
    simplerAlternative: "明确只调用单个固定内置客户端时，先用单个 service 函数封装即可",
  },
  {
    id: "chain-pipeline",
    name: "责任链 / 流水线",
    englishName: "Chain of Responsibility / Pipeline",
    caseChangePoint: "AI 发言决策门槛、GEO 内容规则审计+人工复核门禁、KeyMaster 确定性判核+诊断建议流",
    relatedCaseIds: ["ece-brain", "geo", "keymaster", "himcm"],
    relatedModuleIds: ["m5", "m11", "m13-eng"],
    withoutPatternRisk: "权限检查、敏感词审计与模型生成揉成千行长函数，难以单独开关或单测",
    abstractionCost: "多步上下文传递变长，需清晰记录每一步中断原因",
    simplerAlternative: "只有 2 步固定校验（如先鉴权后查询）时，顺序调用两个纯函数更直观",
  },
  {
    id: "repository-facade",
    name: "仓储与门面边界",
    englishName: "Repository / Facade",
    caseChangePoint: "企业知识库 ACL Pre-filter 检索隔离、KeyMaster 考试档案与课程测验隔离",
    relatedCaseIds: ["geo", "keymaster", "ece-brain"],
    relatedModuleIds: ["m9", "m12", "m13-gov"],
    withoutPatternRisk: "前端或模型直接拼接 SQL/检索条件，导致跨租户或未授权学生隐私数据泄露",
    abstractionCost: "多一层数据访问边界，要求所有查询经由统一仓储入口",
    simplerAlternative: "公开静态数据表无需多租户隔离，可直接只读查询",
  },
  {
    id: "pub-sub",
    name: "事件发布订阅",
    englishName: "Event Pub-Sub",
    caseChangePoint: "实时会议纪要更新、评审通过通知与学员补救复测进度联动",
    relatedCaseIds: ["ece-brain", "keymaster"],
    relatedModuleIds: ["m6", "m8", "m13-eng"],
    withoutPatternRisk: "主流程同步等待通知、归档和日志写入，接口阻塞且高度耦合",
    abstractionCost: "异步事件排查链路变长，需幂等标识与失败重试记录",
    simplerAlternative: "低频单步同步场景直接在事务返回后执行轻量记录即可",
  },
];

export const CASE_STUDY_RECORDS: CaseStudyRecord[] = [
  {
    id: "keymaster",
    code: "CASE 01",
    title: "KeyMaster · AI 个性化学习与考试诊断",
    subtitle: "个人学习档案隔离、客观题确定性判核、AI 诊断建议与复测闭环原型",
    domain: "personal-learning",
    domainLabel: "个人学习与考试诊断",
    audienceLane: "student_parent",
    maturityStatus: "implemented",
    maturityLabel: "已实现（个人原型 / 含规划演进）",
    simulationVsRealNote:
      "已实现个人端 localStorage 原型与系统内「学习诊断 / 考试档案」MVP；存在标准答案时服务端确定性核对，无标准答案主观题严格标注为「AI 诊断建议」，不充当学校正式判分，也不承诺必然提分。",
    coursePathLabel: "自学 / 青少年诊断实践路径（M1 → M2 → M5 → M9 → M11）",
    moduleIds: ["m1", "m2", "m5", "m9", "m11"],
    starterTemplateSlug: "keymaster-diagnosis-lab",
    patternTags: ["Chain of Responsibility", "Repository / Consent Boundary", "State Machine"],
    publicUrl: "https://github.com/yuntaozhu/KeyMaster-",
    publicUrlLabel: "查看 KeyMaster 开源原型仓库",
    consentBoundary:
      "学生答题记录、原卷数据与诊断档案默认仅本人可见并支持永久删除；未获学生显式勾选授权前，带教老师后台无法读取。",
    isPrimaryPillar: true,
    template: {
      problem:
        "考后错题往往只剩一个冷冰冰的总分，直接把题目拍照扔给通用大模型又容易变成“抄一遍答案就以为会了”，缺少持续知识点追踪与复测闭环。",
      whatWasBuilt:
        "基于 KeyMaster 原型在系统中拆出独立的「学习诊断 / 考试档案」领域：录入题目与标准答案后由服务端确定性判分，对薄弱知识点给出带边界标注的 AI 诊断建议，映射到课程复习模块并跟踪复测是否通过。",
      learnerRoleAndContribution:
        "学员亲自录入作答依据与错因分类，核对 AI 诊断建议是否与原题条件相符，决定是否授权老师点评，并在完成补救练习后重新作答验证。",
      deliverables:
        "可独立管理的考试错题档案、知识点薄弱统计、补救练习清单与前后复测正确率记录。",
      verificationMethod:
        "标准答案客观题采用服务端确定性比对；主观诊断仅作辅助建议展示，并以复测通过率前后变化作为学习验证依据。",
      currentStageAndLimits:
        "当前已实现开源原型及学习系统内结构化档案与复测流（不替代学校官方阅卷）；OCR 自动切题与自适应题库属于后续规划演进。",
    },
    workflowSteps: [
      "录入考试或练习题目，填写本人作答与可选标准答案",
      "存在标准答案时由系统确定性判对错；缺标准答案则严格标为「AI 诊断建议」",
      "将错题知识点映射到补救练习清单并执行二次复测",
      "学生自主决定是否开启「授权老师查看」，或随时永久删除档案",
    ],
  },
  {
    id: "himcm",
    code: "CASE 02",
    title: "HiMCM #19243 · 国际数模计算建模工作流",
    subtitle: "研究问题拆解、物理基线内核锁死、敏感性分析与 25 页全英文论文交付",
    domain: "research-modeling",
    domainLabel: "研究与计算建模",
    audienceLane: "student_parent",
    maturityStatus: "implemented",
    maturityLabel: "已实现（真实参赛归档）",
    simulationVsRealNote:
      "源自教师指导下的 2026 HiMCM #19243 真实参赛代码仓与论文归档；明确禁止 AI 编造实验结论，所有数值由确定性物理计算内核跑出。",
    coursePathLabel: "研究建模实践路径（M1 → M2 → M5 → M8 → M11）",
    moduleIds: ["m1", "m2", "m5", "m8", "m11"],
    starterTemplateSlug: "himcm-modeling-lab",
    patternTags: ["Pipeline", "Strategy"],
    publicUrl: "https://github.com/Tommydjc/himcm.git",
    publicUrlLabel: "查看 HiMCM #19243 GitHub 仓库与 19243.pdf",
    consentBoundary:
      "已公开脱敏展示教学化仓库结构与《19243.pdf》论文归档，不承诺任何学科竞赛奖项或升学结果。",
    isPrimaryPillar: true,
    template: {
      problem:
        "72 小时高压建模赛中，常见误区是直接让 AI 写完整论文，导致数学公式、代码输出与图表数值互相矛盾，或出现模型无法解释的边界跳变。",
      whatWasBuilt:
        "建立“赛前 WIKI 沉淀 → .cursorrules 锁死物理计算内核 → 基线模型与参数敏感性分析脚本 → 图表与 19243.pdf 论文联动核查”的建模工程主线。",
      learnerRoleAndContribution:
        "学生团队提出物理假设、跨学科引入《洛书》九宫格结构框架、揪出湿度直角跳变与暴雨评分饱和两处关键缺陷，并在提交前人工核验结论是否被实验数据严格支撑。",
      deliverables:
        "可复跑 Python/数学建模仓库、敏感性分析实验曲线与 25 页全英文正式论文 19243.pdf。",
      verificationMethod:
        "代码参数复跑一致性检查、极端工况敏感性测试、教师针对“结论是否有实验证据支持”的逐项审查。",
      currentStageAndLimits:
        "已实现真实竞赛归档；用于训练学生从开放题目出发完成严谨工程建模，而非代写论文。",
    },
    workflowSteps: [
      "拆解开放题目约束并建立假设与公开数据来源清单",
      "用 .cursorrules 锁死独立物理/数学计算函数，禁止模型直接编造输出",
      "运行多组参数敏感性分析与极端工况回归验证",
      "教师核查论文结论与实验数据口径是否严格一致",
    ],
  },
  {
    id: "ece-brain",
    code: "CASE 03",
    title: "ECE-Brain · AI 会议系统与协作工程",
    subtitle: "议程状态机、AI 发言决策责任链、模型 Provider 适配器与 ACL 知识检索",
    domain: "enterprise-product",
    domainLabel: "企业 AI 产品项目",
    audienceLane: "both",
    maturityStatus: "implemented",
    maturityLabel: "已实现开源原型（课程含固定评测模拟）",
    simulationVsRealNote:
      "基于开源原型 -ECE-Brain-Meeting 拆解教学；产品源码原型已实现，学习系统内的多场景对话回归与 ACL 越权拦截测试采用固定评测基准集进行可重复验证。",
    coursePathLabel: "企业产品研发路径（M4 → M6 → M8 → M11 → M12 → M13-Eng）",
    moduleIds: ["m4", "m6", "m8", "m11", "m12", "m13-eng"],
    starterTemplateSlug: "ece-brain-meeting-lab",
    patternTags: ["State Machine", "Chain of Responsibility", "Strategy / Adapter", "Pub-Sub"],
    publicUrl: "https://github.com/yuntaozhu/-ECE-Brain-Meeting.git",
    publicUrlLabel: "参考开源原型 -ECE-Brain-Meeting",
    consentBoundary:
      "公开展示基于开源代码库的架构拆解与脱敏会议样例，真实科研组会或企业会议的未公开文档严格保留在 ACL Pre-filter 权限边界之后。",
    isPrimaryPillar: true,
    template: {
      problem:
        "团队/教研会议的讨论往往散落在即时消息中；若直接接入通用聊天机器人，AI 常在错误议程插话、越权引用保密附件，且更换模型后行为不可控。",
      whatWasBuilt:
        "围绕真实会议流转设计“议程状态机（未开始/讨论中/待表决/已归档） + AI 发言决策责任链 + 可插拔模型 Provider Adapter + 检索前权限过滤”架构，并配套对话失败场景回归集。",
      learnerRoleAndContribution:
        "学员观察真实会议痛点编写 SPEC.md 与架构决策记录（ADR），实现状态机转换与发言拦截规则，并用越权测试与降级日志完成验收。",
      deliverables:
        "会议系统 SPEC 与 ADR、核心状态机与 Adapter 代码、回归用例日志，以及区分“演示模拟 vs 生产部署”的能力边界说明书。",
      verificationMethod:
        "非法状态流转单元测试、AI 抢话与越权资料拒答率 Eval、多模型切换回退测试与教师架构边界 Review。",
      currentStageAndLimits:
        "已实现开源原型与课程实训沙盘；真实企业/实验室落地前需补齐独立音频转写部署、人员鉴权映射与审计日志归档。",
    },
    workflowSteps: [
      "观察会议流程并写清角色权限、议程阶段与“AI 不应插话”的禁忌清单",
      "记录 SPEC 与 ADR：说明为什么这里引入状态机、责任链与 Adapter",
      "在白名单目录内实现状态控制、发言门控与 ACL 知识检索边界",
      "运行对话回归与失败场景测试，标注演示边界后提交教师 Review",
    ],
  },
  {
    id: "geo",
    code: "CASE 04",
    title: "GEO 企业系统 · 真实事实库、合规审计与引用监测",
    subtitle: "公开业务事实结构化、缺证据待核验门禁、静态规则审计与跨模型引用追踪",
    domain: "enterprise-growth",
    domainLabel: "企业增长与营销技术",
    audienceLane: "enterprise",
    maturityStatus: "demo_simulated",
    maturityLabel: "原型已实现（跨模型趋势监测属演示/演进中）",
    simulationVsRealNote:
      "原型系统与静态结构/合规审计已可运行；跨模型监测趋势图在课程与演示阶段明确标注为「示例 / 预测口径」，静态审计分不等于“真实 GEO 营收或排名提升”，须以真实非品牌问题抽样引用与业务线索核验。",
    coursePathLabel: "企业增长与合规工作坊路径（M4 → M11 → M12 → M13-Gov / M13-Eng）",
    moduleIds: ["m4", "m11", "m12", "m13-gov", "m13-eng"],
    starterTemplateSlug: "geo-evidence-lab",
    patternTags: ["Repository / Facade", "Chain of Responsibility / Pipeline", "Strategy / Adapter"],
    publicUrl: "https://ai.studio/apps/b94766e3-1e16-44ed-8484-68712f7caf08",
    publicUrlLabel: "在线体验医疗 GEO 原型系统",
    consentBoundary:
      "仅采集企业书面授权或官网公开白皮书事实；未核实价格与医疗疗效宣传词一律留在人工核查队列，禁止公开未脱敏客户线索。",
    isPrimaryPillar: true,
    template: {
      problem:
        "外包开发不了解医疗等强监管行业的合规红线，模型直接生成宣传页面极易编造参数；同时企业难以分辨“页面 Schema 审计通过”与“真实模型引用和获客转化”。",
      whatWasBuilt:
        "搭建“企业真实事实访谈库 → 结构化 Schema（缺证据字段强制保持待核验）→ 静态规则与禁宣词门禁 → 人工复核放行 → 非品牌问题跨模型抽样追踪”企业工作台。",
      learnerRoleAndContribution:
        "数字创变者或企业团队成员亲自整理可公开业务事实表与禁用宣传清单，编写结构化校验规则，审核 AI 生成摘要的引用锚点并记录真实模型引用情况。",
      deliverables:
        "企业事实库 Schema、带 CITATION 锚点的 GEO 工作台原型、静态门禁报告与跨模型非品牌问题抽样表。",
      verificationMethod:
        "规则引擎零禁宣词与零过期公告召回校验 + 人工事实核查门禁 + 定期对多模型发起非品牌查询记录来源引用与网站真实线索对照。",
      currentStageAndLimits:
        "已完成原型与静态门禁体系；长期自然检索引用效果受行业竞争与外部权重影响，需持续监测并剔除非 GEO 归因因素。",
    },
    workflowSteps: [
      "访谈企业业务负责人，沉淀可公开事实清单、权威出处与禁用宣传红线",
      "定义品牌/门店/服务结构化数据，缺失证据的字段强制保持「待核验」",
      "运行规则审计拦截无出处或过期表述，并通过人工门禁（HITL）审批发布",
      "构建非品牌问题集定期抽样多模型引用，结合真实线索做业务归因复盘",
    ],
  },
  {
    id: "ai-novel-studio",
    code: "CASE 05",
    title: "AI Novel Studio · 本地优先长篇创作工作台",
    subtitle: "零编程基础创作者在 4 天内用分块锁死与 380+ 自动测试完成复杂工具开发",
    domain: "personal-learning",
    domainLabel: "个人学习与工具创造",
    audienceLane: "student_parent",
    maturityStatus: "implemented",
    maturityLabel: "已实现（45 份实录 · 380+ 自动测试）",
    simulationVsRealNote:
      "基于真实零编程基础学员开发过程与随仓保留的 45 份对话实录整理。",
    coursePathLabel: "零基础创作者进阶路径（M1 → M2 → M3 → M5 → M8 → M10）",
    moduleIds: ["m1", "m2", "m3", "m5", "m8", "m10"],
    starterTemplateSlug: null,
    patternTags: ["State Machine", "Repository / Facade"],
    publicUrl:
      "https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221EM8ZFpbPNHJ0jxL7fu3P79MsvnimnnmZ%22%5D,%22action%22:%22open%22,%22userId%22:%22115297251971795371362%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing",
    publicUrlLabel: "查看 AI Novel Studio 对话实录",
    consentBoundary:
      "公开展示工程方法、测试计数与拆解步骤，作者私有手稿与本地库保留在用户浏览器/本地目录。",
    isPrimaryPillar: false,
    template: {
      problem:
        "长篇小说设定动辄数十万字，AI 直接续写会不断改崩早期人物设定，且一次性改代码容易覆盖原有草稿。",
      whatWasBuilt:
        "把“基础保存 → 三层大纲 → 人物记忆库 → 续写引擎”拆成独立模块逐块锁死，并将“作者正式设定”与“AI 草稿建议”强隔离。",
      learnerRoleAndContribution:
        "非编程背景创作者主导功能边界拆解、只读体检与 380 多项防回归测试检查，亲自核验章节状态回滚一致性。",
      deliverables:
        "本地优先创作工作台、多章节状态机与 380+ 项自动化检查套件。",
      verificationMethod:
        "自动化测试套件全通过 + 创作者手动验证章节回滚与数据不丢失。",
      currentStageAndLimits:
        "已实现个人创作者真实项目归档；适用于展示非技术学习者如何驾驭 AI 工程化开发。",
    },
    workflowSteps: [
      "用自然语言定义每块最小交付与不可篡改的主设定隔离规则",
      "每完成一个状态切片即补齐防回退测试再推进下一块",
    ],
  },
  {
    id: "philosophy-platform",
    code: "CASE 06",
    title: "哲学研究平台 · 原典对照与防幻觉引文工作台",
    subtitle: "人文学科逻辑拆解力转化为“界定 → 论点 → 反驳 → 原典出处”严谨系统",
    domain: "research-modeling",
    domainLabel: "研究与学术文献整理",
    audienceLane: "both",
    maturityStatus: "implemented",
    maturityLabel: "已实现（学者公开研究原型）",
    simulationVsRealNote:
      "基于非工程背景研究者公开原典检索原型整理，重点验证防幻觉引用与无证据拒答机制。",
    coursePathLabel: "人文研究与治理路径（M2 → M10 → M12 → M13-Gov）",
    moduleIds: ["m2", "m10", "m12", "m13-gov"],
    starterTemplateSlug: "gov-hitl-audit-lab",
    patternTags: ["Repository / Facade", "Chain of Responsibility / Pipeline"],
    consentBoundary:
      "仅检索授权原典与公开哲学文献条目，缺少确切卷次或译文出处时强制触发拒答。",
    isPrimaryPillar: false,
    template: {
      problem:
        "AI 辅助哲学与人文研究时极易伪造原典页码或混淆不同学派概念边界。",
      whatWasBuilt:
        "按“概念界定 → 核心论点 → 常见反驳 → 权威出处”拆解检索上下文与引文锚点，强制要求缺出处时安全拒答。",
      learnerRoleAndContribution:
        "学者本人界定原典译名规范与检索边界规则，抽检无证据时的拒答与跨语种对照准确性。",
      deliverables:
        "结构化文献对照工作台与防编造引文校验准则。",
      verificationMethod:
        "原典卷次核查 + 负向“无出处必须拒答”用例验证。",
      currentStageAndLimits:
        "已实现研究工作台原型；持续扩充原典语料需经著作权与学术合规审查。",
    },
    workflowSteps: [
      "建立概念定义与原典出处白名单，剥离二创解读噪音",
      "测试未收录文献请求下的安全拒答与人工复核提示",
    ],
  },
];

export const MATURITY_BADGE_MAP: Record<
  CaseMaturityStatus,
  { label: string; textClass: string; shortTag: string }
> = {
  implemented: {
    label: "已实现",
    textClass: "text-emerald-300",
    shortTag: "状态 · 已实现",
  },
  demo_simulated: {
    label: "演示 / 模拟（部分演进中）",
    textClass: "text-amber-300",
    shortTag: "状态 · 演示/模拟",
  },
  planned: {
    label: "规划中",
    textClass: "text-slate-300",
    shortTag: "状态 · 规划中",
  },
};

export function getCaseStudyById(caseId: string): CaseStudyRecord | undefined {
  return CASE_STUDY_RECORDS.find((c) => c.id === caseId);
}
