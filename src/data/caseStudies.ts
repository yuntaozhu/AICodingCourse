export type CaseDomainKey =
  | "personal-learning"
  | "personal-coach"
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

export interface CasePaperReference {
  title: string;
  authors: string;
  url: string;
  keyFinding: string;
}

export interface CaseEvidenceSnapshot {
  step: string;
  stageLabel: string;
  title: string;
  imageUrl: string;
  observation: string;
  fixOrTakeaway: string;
}

export interface CaseCourseBranchStep {
  moduleId: string;
  moduleCode: string;
  branchFocus: string;
  artifactOrGate: string;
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
  paperReference?: CasePaperReference;
  evidenceSnapshots?: CaseEvidenceSnapshot[];
  courseBranchSteps?: CaseCourseBranchStep[];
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
  { step: "01", title: "业务 / 研究问题", detail: "从真实考后复盘、数模赛题、会议难题或企业业务事实出发" },
  { step: "02", title: "需求与证据", detail: "拆清数据来源、角色边界与禁止编造的字段清单" },
  { step: "03", title: "Spec / 架构决策", detail: "编写 SPEC.md、ADR 与仅在变化点引入的设计模式" },
  { step: "04", title: "AI Coding 实现", detail: "在 .cursorrules 与目录白名单约束下完成局部 Diff" },
  { step: "05", title: "测试与评审", detail: "确定性判核、静态审计、回归用例与教师 HITL 审校" },
  { step: "06", title: "演示交付", detail: "输出可演示原型、实证报告与交接 Handoff 文档" },
  { step: "07", title: "复盘归档", detail: "脱敏归档至双线 WIKI，经授权进入公开作品集" },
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
    caseChangePoint:
      "会议生命周期、作业提交状态（draft → submitted → changes_requested → approved）、二次复测流转与多目标跨帧 Track ID 状态锁定",
    relatedCaseIds: ["ece-brain", "keymaster", "ai-squash-coach"],
    relatedModuleIds: ["m3", "m8", "m11"],
    withoutPatternRisk:
      "散落的 boolean 开关或无约束跟踪编号导致“未审过直接发布”、会议已结束仍抢话或选手交叉瞬间 Track ID 1↔2 静默对调",
    abstractionCost: "需要维护显式状态转换表与非法流转拦截测试",
    simplerAlternative: "仅有 2 个固定阶段且无回退分支时，可直接用枚举字段 + 单函数校验",
  },
  {
    id: "strategy-adapter",
    name: "策略与适配器",
    englishName: "Strategy / Adapter",
    caseChangePoint:
      "多模型 Provider 边界切换、不同检索器、多渠道发布接口解耦，以及 CV 像素坐标系 → 单应性（Homography）真实米制场域标定适配器",
    relatedCaseIds: ["ece-brain", "geo", "himcm", "ai-squash-coach"],
    relatedModuleIds: ["m4", "m9", "m12"],
    withoutPatternRisk:
      "业务逻辑直接耦合单一模型 SDK 或裸像素坐标（跑出 9431 px/s 伪指标），换模型或换场地机位时全仓重写",
    abstractionCost: "需定义统一请求/响应与坐标标定契约，增加一层接口映射代码",
    simplerAlternative: "明确只调用单个固定内置客户端时，先用单个 service 函数封装即可",
  },
  {
    id: "chain-pipeline",
    name: "责任链 / 流水线",
    englishName: "Chain of Responsibility / Pipeline",
    caseChangePoint:
      "AI 发言决策门槛、GEO 内容规则审计+人工复核门禁、KeyMaster 确定性判核+诊断流，以及 AI 教练「Data Sanity Check → 物理上界过滤（≤ 9 m/s）→ LLM 建议」串行门控",
    relatedCaseIds: ["ece-brain", "geo", "keymaster", "himcm", "ai-squash-coach"],
    relatedModuleIds: ["m5", "m11", "m13-eng"],
    withoutPatternRisk:
      "权限检查、数据健康度断言与大模型总结揉成一团，SQLite <BLOB> 脏数据直接被模型编造成一本正经的教练分析",
    abstractionCost: "多步上下文传递变长，需清晰记录每一步中断原因与 Sanity 退出码",
    simplerAlternative: "只有 2 步固定校验（如先鉴权后查询）时，顺序调用两个纯函数更直观",
  },
  {
    id: "repository-facade",
    name: "仓储与门面边界",
    englishName: "Repository / Facade",
    caseChangePoint:
      "企业知识库 ACL Pre-filter 检索隔离、KeyMaster 考试档案隔离与 AI 教练 SQLite 显式标量落库（杜绝 NumPy 对象隐式写入 <BLOB>）",
    relatedCaseIds: ["geo", "keymaster", "ece-brain", "ai-squash-coach"],
    relatedModuleIds: ["m9", "m12", "m13-gov"],
    withoutPatternRisk:
      "前端或推理脚本直接操作原始数据库写入对象，导致跨租户隐私泄露或 SQLite 把 float64 存成不可聚合的 <BLOB>",
    abstractionCost: "多一层数据访问与 Schema 类型边界，要求所有查询和入库经由统一仓储入口",
    simplerAlternative: "公开静态只读字典表无需多租户或复杂序列化校验，可直接查询",
  },
  {
    id: "pub-sub",
    name: "事件发布订阅",
    englishName: "Event Pub-Sub",
    caseChangePoint: "实时会议纪要更新、评审通过通知与学员补救复测进度联动",
    relatedCaseIds: ["ece-brain", "keymaster"],
    relatedModuleIds: ["m6", "m8", "m13-eng"],
    withoutPatternRisk: "主流程同步等待通知、归档和日志写入，接口阻塞且高度耦合",
    abstractionCost: "异步事件排查路径变长，需幂等标识与失败重试记录",
    simplerAlternative: "低频单步同步场景直接在事务返回后执行轻量记录即可",
  },
];

export const AI_COACH_COURSE_BRANCH: CaseCourseBranchStep[] = [
  {
    moduleId: "m1",
    moduleCode: "M1",
    branchFocus: "领域论文先于代码：从《Quantifying Motion and 'T' Dominance》提炼真实有效指标与 SPEC 边界",
    artifactOrGate: "锁定“有效指标 = T 点控制率 / 动态速度 (>1.0 m/s)”，拒绝“像素总位移”等虚荣指标",
  },
  {
    moduleId: "m2",
    moduleCode: "M2",
    branchFocus: "上下文切片与领域知识输入：只喂给 AI 10 个球场标定角点、脚踝关键点契约与 SQLite 表结构",
    artifactOrGate: "排除长视频日志与无关实验目录，防止 Context Rot 导致标定矩阵被改乱",
  },
  {
    moduleId: "m5",
    moduleCode: "M5",
    branchFocus: "Data Sanity Check 与物理不变量测试：揪出 SQLite <BLOB> 静默损坏与 > 9.0 m/s 物理违和",
    artifactOrGate: "编写独立诊断脚手架（FPS/点数/独立帧/时长/非 BLOB 断言），禁止只看表格有数字就算通过",
  },
  {
    moduleId: "m8",
    moduleCode: "M8",
    branchFocus: "长程延续 Harness 与 Schema 演进：从 track_id 错位演进到 stable_track_id + feature_list 交接",
    artifactOrGate: "用最小迁移脚本与前后帧对照证据消除 Track ID 1↔2 翻转与 9/22/25 漂移",
  },
  {
    moduleId: "m11",
    moduleCode: "M11",
    branchFocus: "确定性算子 vs LLM 教练解耦：策略模式标定物理世界 + 责任链前置门控 + 教练角色诚实边界",
    artifactOrGate: "明确 Data PRD（视频帧隐私与原始轨迹隔离）与 Prompt PRD（仅解说已验证数据，不编造动作）",
  },
  {
    moduleId: "m12",
    moduleCode: "M12",
    branchFocus: "运动科学知识库引用溯源与 ACL 隔离：把专业论文条款、场域规则注入 AI 教练建议并附引用",
    artifactOrGate: "未命中有效论文依据或 Sanity 未过时强制拒答训练处方，严格隔离不同学员训练视频",
  },
  {
    moduleId: "m13-eng",
    moduleCode: "M13-Eng",
    branchFocus: "个人 AI 教练端到端工程 Capstone：跨项目迁移至网球/健身/口语/琴房等个人领域教练",
    artifactOrGate: "交付可运行分析管线 + coach-sanity-eval-v1 回归评测 + 明确的非医疗诊断免责声明",
  },
];

export const CASE_STUDY_RECORDS: CaseStudyRecord[] = [
  {
    id: "keymaster",
    code: "CASE 01",
    title: "KeyMaster · AI 个性化学习与考试诊断",
    subtitle: "个人学习档案隔离、客观题确定性判核、AI 诊断建议与复测验证原型",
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
        "考后错题往往只剩一个冷冰冰的总分，直接把题目拍照扔给通用大模型又容易变成“抄一遍答案就以为会了”，缺少持续知识点追踪与复测机制。",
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
    subtitle: "研究问题分解、物理基线内核锁死、敏感性分析与 25 页全英文论文交付",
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
        "建立“赛前 WIKI 积累 → .cursorrules 锁死物理计算内核 → 基线模型与参数敏感性分析脚本 → 图表与 19243.pdf 论文联动核查”的建模工程主线。",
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
      "梳理开放题目约束并建立假设与公开数据来源清单",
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
      "基于开源原型 -ECE-Brain-Meeting 组织教学；产品源码原型已实现，学习系统内的多场景对话回归与 ACL 越权拦截测试采用固定评测基准集进行可重复验证。",
    coursePathLabel: "企业产品研发路径（M4 → M6 → M8 → M11 → M12 → M13-Eng）",
    moduleIds: ["m4", "m6", "m8", "m11", "m12", "m13-eng"],
    starterTemplateSlug: "ece-brain-meeting-lab",
    patternTags: ["State Machine", "Chain of Responsibility", "Strategy / Adapter", "Pub-Sub"],
    publicUrl: "https://github.com/yuntaozhu/-ECE-Brain-Meeting.git",
    publicUrlLabel: "参考开源原型 -ECE-Brain-Meeting",
    consentBoundary:
      "公开展示基于开源代码库的架构解析与脱敏会议样例，真实科研组会或企业会议的未公开文档严格保留在 ACL Pre-filter 权限边界之后。",
    isPrimaryPillar: true,
    template: {
      problem:
        "团队/教研会议的讨论往往散落在即时消息中；若直接接入通用聊天机器人，AI 常在错误议程插话、越权引用保密附件，且更换模型后行为不可控。",
      whatWasBuilt:
        "围绕真实会议流转设计“议程状态机（未开始/讨论中/待表决/已归档） + AI 发言决策责任链 + 可插拔模型 Provider Adapter + 检索前权限过滤”架构，并配套对话失败场景回归集。",
      learnerRoleAndContribution:
        "学员观察真实会议难题编写 SPEC.md 与架构决策记录（ADR），实现状态机转换与发言拦截规则，并用越权测试与降级日志完成验收。",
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
      "访谈企业业务负责人，整理可公开事实清单、权威出处与禁用宣传红线",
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
      "公开展示工程方法、测试计数与分步过程，作者私有手稿与本地库保留在用户浏览器/本地目录。",
    isPrimaryPillar: false,
    template: {
      problem:
        "长篇小说设定动辄数十万字，AI 直接续写会不断改崩早期人物设定，且一次性改代码容易覆盖原有草稿。",
      whatWasBuilt:
        "把“基础保存 → 三层大纲 → 人物记忆库 → 续写引擎”拆成独立模块逐块锁死，并将“作者正式设定”与“AI 草稿建议”强隔离。",
      learnerRoleAndContribution:
        "非编程背景创作者主导功能边界划分、只读体检与 380 多项防回归测试检查，亲自核验章节状态回滚一致性。",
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
    subtitle: "人文学科逻辑梳理力转化为“界定 → 论点 → 反驳 → 原典出处”严谨系统",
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
        "按“概念界定 → 核心论点 → 常见反驳 → 权威出处”组织检索上下文与引文锚点，强制要求缺出处时安全拒答。",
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
  {
    id: "ai-squash-coach",
    code: "CASE 07",
    title: "AI Squash Coach · 参照论文基线的个人 AI 壁球教练与分支模板",
    subtitle:
      "从 CV 跟踪 ID 翻转、SQLite <BLOB> 静默类型损坏与像素伪指标排障，到依据运动生物力学论文打造可信个人 AI 教练",
    domain: "personal-coach",
    domainLabel: "AI 教练与个人日常工具",
    audienceLane: "both",
    maturityStatus: "implemented",
    maturityLabel: "已实现（AI Studio 真实排障实录 · 含论文实证）",
    simulationVsRealNote:
      "基于真实 Google AI Studio 开发对话实录与 12 份工程调试截图构建；视频跟踪片段（24.95 FPS / 18 独立帧 / 0.72 秒测试窗）与论文《Quantifying Motion and 'T' Dominance》（Buote et al., 2016）数值基线真实可核查。课程中确定性计算器严守 ≤ 9.0 m/s 物理上界，AI 教练仅依据通过 Sanity Check 的表格给出训练建议，不替代专业教练现场指导或运动医学损伤评估。",
    coursePathLabel: "AI 教练共创分支（M1 → M2 → M5 → M8 → M11 → M12 → M13-Eng）",
    moduleIds: ["m1", "m2", "m5", "m8", "m11", "m12", "m13-eng"],
    starterTemplateSlug: "ai-coach-biomechanics-lab",
    patternTags: [
      "Chain of Responsibility / Pipeline",
      "Strategy / Adapter",
      "State Machine",
      "Repository / Facade",
    ],
    publicUrl:
      "https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221bqMQrjJfc6fas6RjfL_2nx3nLYAEThJq%22%5D,%22action%22:%22open%22,%22userId%22:%22115297251971795371362%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing",
    publicUrlLabel: "打开 Google AI Studio 真实开发实录",
    consentBoundary:
      "训练视频、关键点轨迹数据库与个人复盘档案默认按学员租户严格隔离并支持删除；论文 PDF 仅作运动科学方法论对照引用。",
    isPrimaryPillar: true,
    paperReference: {
      title: "Quantifying Motion and 'T' Dominance of Elite Squash Players",
      authors: "Buote K, Jomha N & Adeeb S (2016) · Journal of Sport and Human Performance",
      url: "/assets/aistudio/QUANTIFYING_MOTION_AND_T_DOMINANCE_2902a567.pdf",
      keyFinding:
        "研究利用球场 10 个标定角点计算单应性矩阵（Homography），结合脚踝平面质心与 >9 m/s 异常速度过滤验证：单纯总移动距离（537±182 m）与平均速度（1.88 m/s）并不显著区分胜负，真正显著相关的是控制前场 'T' 点并将对手压向后场的 T Dominance（r = 0.64, p < 0.001）。",
    },
    template: {
      problem:
        "业余或进阶训练者用 AI 辅助写运动视频分析教练时，AI 极易写出表面能运行却物理失真的代码：跟踪 ID 交叉翻转（1↔2）、直接算像素距离（13390 px / 9431 px/s）、NumPy 对象静默写进 SQLite <BLOB>，以及初版米制跑到 6.46 m/s（违背壁球 ~1.88–2.52 m/s 常规均值）仍被直接用来生成似是而非的教练点评。",
      whatWasBuilt:
        "建立“论文基线提炼（M1）→ 脚踝关键点与球场 Homography 标定（M9/Strategy）→ Data Sanity Check 健康度诊断脚手架与 SQLite 非 BLOB 强类型入库（M5/Repository）→ 跨帧 stable_track_id 状态锁定（M8/State Machine）→ 先确定性物理校验（≤ 9.0 m/s）再交由 Grounded AI 教练生成训练建议（M11–M13-Eng）”完整分支体系。",
      learnerRoleAndContribution:
        "学习者先读懂目标领域的权威资料或论文（提炼真正有效的 KPI，如 T 点控制而非虚荣总跑动距离），亲自观察原始视频与数据库表、编写 Data Sanity Check 拆穿 AI 的伪指标与 <BLOB> 静默损坏，再用工程约束管住 AI 教练只说有实证依据的话。",
      deliverables:
        "可验证的领域指标 Spec、SQLite Schema 强类型持久化与 Sanity Check 诊断脚本、前后排障证据截图集，以及可迁移至个人兴趣（球类/健身/钢琴/口语）的 AI 教练工作台原型。",
      verificationMethod:
        "1) 数据库非 <BLOB> 与 stable_track_id 断言；2) Data Sanity Check（FPS / 总点数 / 独立帧 / 分析时长）对照；3) 核对论文速度区间（均值 ~1.8–2.6 m/s、过滤 >9 m/s 噪点）；4) coach-sanity-eval-v1 确定性门禁评测。",
      currentStageAndLimits:
        "已完成壁球 CV+SQLite 排障全流程实录并抽象为全课标准「AI 教练共创分支」与 Starter Kit；生产级实时 60fps 相机标定与多角度 3D 动作捕捉不在课程零门槛沙盘范围，且严禁将输出当作医学诊断依据。",
    },
    workflowSteps: [
      "读透领域论文/专业基准，拒绝直接让 AI 自由发挥定义“像素距离”等无效虚荣指标",
      "先跑 Data Sanity Check 与 SQLite 裸表抽查，拦截 <BLOB> 静默写入与帧数/时长异常",
      "用脚踝关键点 + 单应性标定（Homography）与 stable_track_id 消除 ID 翻转与飘移",
      "校准物理指标落入人体运动合理区间（如 1.58 m / 2.47 m/s）后，再启用 AI 教练引用解读",
    ],
    evidenceSnapshots: [
      {
        step: "01",
        stageLabel: "初始追踪看似可用",
        title: "双人检测框初始分配（Player ID: 1 / ID: 2）",
        imageUrl: "/assets/aistudio/image_c6791953.png",
        observation: "静止或分开站位时，黑衣选手标为 Player ID: 1，白衣选手标为 Player ID: 2，一切看似正常。",
        fixOrTakeaway: "教学警示：绝对不能仅凭首帧几张“能框出人”的截图就宣布追踪模块验收通过。",
      },
      {
        step: "02",
        stageLabel: "故障 1 · 交叉遮挡 ID 翻转与漂移",
        title: "选手交错时重叠混淆，随后黑衣变成 ID: 2 / 9 / 25",
        imageUrl: "/assets/aistudio/image_4337bff9.png",
        observation: "当两名选手在球场中路交叉后，黑衣选手瞬间被标成 Player ID: 2，白衣变为 ID: 1；继续运行还出现 ID 漂移成 9、22、25。",
        fixOrTakeaway: "若不锁死状态机，败者的失误和跑位统计会悄悄累加到胜者名下，导致整份 AI 教练战报南辕北辙。",
      },
      {
        step: "03",
        stageLabel: "参照论文 · 脚踝接地质心模型",
        title: "引入 left_ankle / right_ankle 足底关键点抑制边界框晃动",
        imageUrl: "/assets/aistudio/image_e1d6a7f6.png",
        observation: "挥拍大幅度后仰会让全身检测框中心乱跳；对照 Buote 等人（2016）论文，改以双脚脚踝接地平面估计真实场地坐标。",
        fixOrTakeaway: "用专业领域论文替换拍脑袋的几何启发式，是 AI 教练开发中最值钱的一步架构决策。",
      },
      {
        step: "04",
        stageLabel: "故障 2 · 像素虚荣指标幻觉",
        title: "未做场域标定，输出「13390.55 px / 峰值 9431.89 px/s」",
        imageUrl: "/assets/aistudio/image_deecacf2.png",
        observation: "初版报告把像素欧氏距离直接包装成运动表现对比表，甚至标出 9431.89 像素/秒这种无法与任何真实运动科学对话的数字。",
        fixOrTakeaway: "对应 M7 & M11：单位不具有物理可读性的指标都是虚荣指标，严禁喂给大模型编故事。",
      },
      {
        step: "05",
        stageLabel: "故障 3 · 初版米制物理失真",
        title: "平均速度 6.46 m/s、动态均速 8.88 m/s 严重违背人体常识",
        imageUrl: "/assets/aistudio/image_b2fc962c.png",
        observation: "虽然表头换成了“米”和“米/秒”，但 8.88 m/s 接近世界短跑百米速度，远超论文实测精英壁球均值 1.88 m/s。",
        fixOrTakeaway: "即使格式精致像专业报告，也要拿物理上界（论文过滤 >9 m/s 噪点）反手校验 AI 的输出。",
      },
      {
        step: "06",
        stageLabel: "转折点 · Data Sanity Check",
        title: "构建数据健康度诊断脚本查出 FPS 24.95 / 34 点 / 0.72 秒",
        imageUrl: "/assets/aistudio/image_e4541804.png",
        observation: "强制先输出视频帧率、数据库总行数、独立视频帧数（18 帧）与总分析时长（0.72 秒），瞬间定位异常源头并非算法微调问题。",
        fixOrTakeaway: "对应 M5 DoD 流程：先让确定性脚本打印输入/中间态健康检查，再排查下游业务公式。",
      },
      {
        step: "07",
        stageLabel: "根因 · SQLite <BLOB> 静默损坏与 Schema 演进",
        title: "x / y（及早期 track_id）竟存成 NumPy 原生 <BLOB> 字节流",
        imageUrl: "/assets/aistudio/image_c5bc92da.png",
        observation: "开库直查发现 `x`、`y`、`track_id` 全部显示为 `<BLOB>` 而非浮点数/整数，且存在 `frame_id` 跳帧；随后显式转 float/int 并引入 `stable_track_id`。",
        fixOrTakeaway: "对应 M5/M9：NumPy float64 直接进 SQLite 会静默存成 BLOB；必须有 Schema 强类型断言测试。",
      },
      {
        step: "08",
        stageLabel: "验收 · 校准回归人类真实运动区间",
        title: "校准后输出：1.58 m vs 1.74 m，均速 2.47 m/s（动态 3.36 m/s）",
        imageUrl: "/assets/aistudio/image_aa6e6919.png",
        observation: "修复 `<BLOB>` 反序列化、脚踝点坐标转换与单应性标定后，0.72 秒窗口移动 1.58–1.74 m、均速 ~2.47 m/s，完全符合精英壁球物理量级。",
        fixOrTakeaway: "确定性物理表格通过全部门禁后，才交给 AI 教练按论文 T-Dominance 框架生成有出处的训练建议。",
      },
    ],
    courseBranchSteps: AI_COACH_COURSE_BRANCH,
  },
  {
    id: "coding-video",
    code: "Case 07",
    title: "Coding_video：可复用 AI 视频工程流水线",
    subtitle: "五层品牌配置 + 代码直调视频模型 + 确定性引擎合成字幕 + 哈希缓存局部重拍",
    domain: "enterprise-product",
    domainLabel: "企业 AI 产品项目",
    audienceLane: "enterprise",
    maturityStatus: "implemented",
    maturityLabel: "已实现（开源真实仓库）",
    simulationVsRealNote:
      "真实开源仓库（yuntaozhu/Coding_video），由课程主理人创建并带领学生落地；包含品牌配置、哈希缓存与画质音画门禁。",
    coursePathLabel: "产品线三 · U01–U09 生产控制面标杆",
    moduleIds: ["m1", "m4", "m5", "m7", "m11", "m13-eng"],
    starterTemplateSlug: null,
    patternTags: ["状态机", "五层契约", "哈希缓存", "画质音画门禁"],
    publicUrl: "https://github.com/yuntaozhu/Coding_video.git",
    publicUrlLabel: "查看 Coding_video 开源仓库",
    consentBoundary: "公开开源项目，可直接用于企业研发与创作者工作坊实战对照。",
    isPrimaryPillar: true,
    template: {
      problem:
        "做系列 AI 视频时每条片子重新抽卡，品牌配色与文案合规禁词留不住；在节点画布里连几十条线形成蜘蛛网，换个视频模型就全盘重画。",
      whatWasBuilt:
        "五层资产配置仓库 + Python 状态机直调视频大模型（仅生成 3–8 秒无字动态画面）+ Remotion/FFmpeg 确定性渲染字幕与图表 + sha256 哈希缓存与音画漂移门禁。",
      learnerRoleAndContribution:
        "主理人与学生共同把品牌配色、文案禁词、镜头脚本与审核清单写成稳定配置，做到改一镜不重渲全片。",
      deliverables: "可继承的品牌配置仓库、局部重拍脚本与绑定成片数字指纹的审片单。",
      verificationMethod: "画质纯度检查（禁止非确定随机函数）+ 1.5 秒音画漂移上限门禁 + 文案禁词拦截。",
      currentStageAndLimits:
        "已在多条真实系列视频中跑通；高算力视频模型生成耗时与成本仍需通过预算熔断与哈希缓存控制。",
    },
    workflowSteps: [
      "把品牌主色、样式与文案合规禁词抽离为五层配置文件",
      "代码直调视频模型只生成 3–8 秒无字动态画面，禁用巨型节点图",
      "字幕、标题与数据图表统一交由确定性渲染引擎合成",
      "按提示词与参数哈希缓存分镜，改一镜不重渲全片",
      "运行画质纯度与音画漂移门禁，输出带数字指纹的审片单",
    ],
  },
  {
    id: "quant-control-lab",
    code: "Case 08",
    title: "数据分析与量化风控：模型提线索，代码管风控",
    subtitle: "确定性二阶差分清洗与防未来函数回测核 + 大模型非结构化研报线索提取",
    domain: "research-modeling",
    domainLabel: "研究与计算建模",
    audienceLane: "enterprise",
    maturityStatus: "demo_simulated",
    maturityLabel: "演示 / 教学沙盒（严格风控边界）",
    simulationVsRealNote:
      "课程教学标准范式与防欺骗校验实验，不构成任何投资建议，也不承诺交易收益。",
    coursePathLabel: "产品线三 · U02/U05/U06 校验与熔断标杆",
    moduleIds: ["m5", "m6", "m11", "m12", "m13-eng"],
    starterTemplateSlug: null,
    patternTags: ["防未来函数", "野点清洗", "风控熔断", "对抗样本校验"],
    consentBoundary: "仅用于数据处理与风控边界工程训练，严禁将模型输出直接接入无人值守实盘下单。",
    isPrimaryPillar: true,
    template: {
      problem:
        "把原始脏数据表直接喂给大模型边看边算，极易编造趋势、漏掉异常野点，或在策略回测中暗藏未来函数与漏算滑点手续费。",
      whatWasBuilt:
        "确定性数据清洗脚本（二阶差分野点剔除）+ 防未来函数历史回测核 + 结构化研报因子抽取器 + 仓位与费用硬熔断闸门。",
      learnerRoleAndContribution:
        "学习者把“信息提取”与“算术风控”物理分开：大模型只负责读研报吐结构化信号，所有回测、滑点扣减与熔断全由确定性代码守住。",
      deliverables: "防欺骗校验脚本、双半区回归测试集与风控审批断点配置。",
      verificationMethod: "独立对抗样本集校验 + 防未来函数断言 + 仓位与费用硬熔断测试。",
      currentStageAndLimits:
        "用于教学验证与策略工程规范演练；真实生产交易须由持牌或合规风控体系独立审核。",
    },
    workflowSteps: [
      "确定性脚本先做二阶差分清洗、野点剔除与统计边界检验",
      "大模型批量读取研报与舆情，仅输出强类型结构化因子信号",
      "防未来函数回测核独立扣减滑点与手续费并验证指标",
      "任何高风险决策或仓位变动必须经过硬熔断与人工审批断点",
    ],
  },
  {
    id: "indigo-mind",
    code: "Case 09",
    title: "INDIGO-MIND：高信噪比个人外脑与知识循环原型",
    subtitle: "本地主权知识内核 + 剥离生活杂讯 + 权限裁剪视图一核多用",
    domain: "personal-learning",
    domainLabel: "个人学习与考试诊断",
    audienceLane: "both",
    maturityStatus: "demo_simulated",
    maturityLabel: "架构原型（个人主权知识循环）",
    simulationVsRealNote:
      "真实个人外脑三层架构原型，用于课程讲解“高信噪比抽屉记忆、旧规矩废止淘汰与权限裁剪视图”。",
    coursePathLabel: "产品线二 模块 2 / 产品线三 U03 标杆",
    moduleIds: ["m2", "m8", "m12"],
    starterTemplateSlug: null,
    patternTags: ["高信噪比外脑", "按需挂载", "废止淘汰", "权限裁剪视图"],
    consentBoundary: "个人主权设备本地运行思路，对外发布与社群视图必须经过显式权限裁剪。",
    isPrimaryPillar: true,
    template: {
      problem:
        "把日常闲聊、临时草稿与过时规范一股脑塞进对话历史或知识库，导致模型越聊越乱、拿废止旧规则答复新问题。",
      whatWasBuilt:
        "三层个人外脑原型：本地主权内核仅保留判断、信念与核心想法；新课题按需挂载，公开作品与收藏定期回流校准，并按权限裁剪输出投研、社群与长篇写作视图。",
      learnerRoleAndContribution:
        "学习者把自己的专业资料按“我是谁、服务谁、核心原则、权威依据、当前任务”分层建抽屉，并给过时文件打废止标记。",
      deliverables: "个人外脑抽屉目录规范、废止标记规则与无出处拒答清单。",
      verificationMethod: "新旧规则冲突抽检 + 无精确出处强制拒答测试。",
      currentStageAndLimits:
        "原型架构与目录方法可直接用于个人日常工作；多智能体定时批处理需按个人设备与预算逐步启用。",
    },
    workflowSteps: [
      "把生活琐事与临时草稿剥离出核心知识内核",
      "按抽屉结构分层存放核心原则、权威依据与当前任务资料",
      "旧规范更新时显式标记废止，防止新旧口径混答",
      "公开文章、视频与优质问答定期回流校准内核，并按权限裁剪对外视图",
    ],
  },
];

export const MATURITY_BADGE_MAP: Record<
  CaseMaturityStatus,
  { label: string; textClass: string; shortTag: string }
> = {
  implemented: {
    label: "已实现",
    textClass: "text-emerald-700",
    shortTag: "状态 · 已实现",
  },
  demo_simulated: {
    label: "演示 / 模拟（部分演进中）",
    textClass: "text-amber-700",
    shortTag: "状态 · 演示/模拟",
  },
  planned: {
    label: "规划中",
    textClass: "text-slate-600",
    shortTag: "状态 · 规划中",
  },
};

export function getCaseStudyById(caseId: string): CaseStudyRecord | undefined {
  return CASE_STUDY_RECORDS.find((c) => c.id === caseId);
}
