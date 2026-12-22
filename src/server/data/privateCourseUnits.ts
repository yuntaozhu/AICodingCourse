import {
  COURSE_LABS,
  COURSE_LAST_REVIEWED_AT,
  COURSE_MODULES,
  COURSE_RESOURCES,
  type CourseModule,
  type CourseVerificationStatus,
  type TrackId,
} from "../../data/courseCurriculum.ts";
import type { SkillId } from "./privateSkills.ts";
import { MODULE_QUIZZES } from "./privateQuizBank.ts";
import { MODULE_TEACHING_PACKAGES, type ModuleTeachingPackage } from "./privateTeachingPackages.ts";
import { TEAM_KNOWLEDGE_BASE } from "../../data/teamKnowledgeBase.ts";
import { RUNTIME_WORKSHOP_KNOWLEDGE_BASE } from "../../data/runtimeKnowledgeBase.ts";

const M13_GOV_DISCLAIMER_TEXT =
  "本验收基于预制轨迹与固定评测集进行模拟治理评审，不构成对生产运行系统的实测验证。";

export type CourseUnitType =
  | "concept"
  | "ai-vs-trad"
  | "instructor-demo"
  | "collab-practice"
  | "failure-case"
  | "sandbox"
  | "discussion"
  | "quiz"
  | "knowledge-base"
  | "transfer-task";

export const COURSE_UNIT_TYPE_LABELS: Record<CourseUnitType, string> = {
  concept: "概念讲解",
  "ai-vs-trad": "AI vs 传统对比",
  "instructor-demo": "教师演示",
  "collab-practice": "人机协同练习",
  "failure-case": "失败案例剖析",
  sandbox: "交互沙盘",
  discussion: "讨论与复盘",
  quiz: "巩固测验",
  "knowledge-base": "知识库沉淀",
  "transfer-task": "课后迁移任务",
};

export interface UnitLearnerTask {
  goal: string;
  steps: string[];
  requiredMaterials: string[];
  humanResponsibilities: string[];
  aiResponsibilities: string[];
}

export interface UnitFailureAnalysis {
  mistakeScenario: string;
  rootCause: string;
  analysisQuestions: string[];
  fixGuidance: string;
}

export interface UnitLearnerArtifactSpec {
  title: string;
  filename: string;
  templateContent: string;
}

export interface UnitTeacherMaterials {
  teachingTips?: string;
  referenceAnswers?: string[];
  commonPitfalls?: string[];
  timeTrimNote?: string;
}

export interface CourseUnit {
  id: string;
  moduleId: string;
  title: string;
  type: CourseUnitType;
  learningObjective: string;
  summary: string;
  contentBlocks: string[];
  relatedResourceIds: string[];
  estimatedMinutes: number;
  demoSteps?: {
    phase: string;
    action: string;
    aiBehaviorOrEvidence: string;
    humanControl: string;
  }[];
  learnerTask?: UnitLearnerTask;
  failureAnalysis?: UnitFailureAnalysis;
  learnerArtifact?: UnitLearnerArtifactSpec;
  completionCriteria: string[];
  knowledgeEntryIds: string[];
  knowledgeSedimentNote: string;
  afterClassNote?: string;
  teacherMaterials: UnitTeacherMaterials;
  verificationStatus: CourseVerificationStatus;
  updatedAt: string;
  revealJump?: {
    labId?: string;
    slideOffset?: number;
    label?: string;
  };
}

export interface DeliveryPlan {
  id: string;
  name: string;
  shortLabel: string;
  targetAudience: string;
  description: string;
  unitIds: string[];
}

export interface CourseModuleRecord {
  id: string;
  code: CourseModule["code"];
  order: number;
  trackId: TrackId;
  title: string;
  exemplarLevel: "complete-exemplar" | "compatible-adapter";
  audience: string[];
  prerequisites: string[];
  prerequisiteModuleIds: string[];
  prerequisiteSkillIds: SkillId[];
  grantsSkillIds: SkillId[];
  learningObjectives: string[];
  boundaryNote: string;
  units: CourseUnit[];
  deliveryPlans: DeliveryPlan[];
  labIds: string[];
  resourceIds: string[];
  status: CourseVerificationStatus;
  updatedAt: string;
}

const M1_FULL_UNITS: CourseUnit[] = [
  {
    id: "m1-u1",
    moduleId: "m1",
    title: "01 为什么网页聊天框造不出你的梦想软件？",
    type: "failure-case",
    learningObjective:
      "能说出网页聊天框（gemini.google.com/app / 豆包）在本地工具、多文件留存、浏览器接管与测试自愈上的三道硬墙。",
    summary:
      "同一份复杂软件需求发给网页聊天框，立刻卡在“碰不到硬盘、刷新丢数据、改多必崩”；换到 Antigravity，一个人就能顶一支软件团队。",
    contentBlocks: [
      "1. 网页聊天框适合一次问答或单页 HTML 预览；一旦需要调动本机视觉/音视频工具、多文件联动与本地数据库持久化，单页沙盒就会越改越乱。",
      "2. 过去需要 5–6 人跨学科研发团队才能做成的软件，今天你可以用自然语言指挥 Antigravity 一个人跑通第一版。",
      "3. 身份转换：在 M1 的 30 分钟里，你不需要背诵任何代码语法，只做三件事——提清楚目标与底线、看预览清单点头、看红绿灯验收。",
    ],
    relatedResourceIds: ["dlai-prompt-eng", "anthropic-prompt-eng", "cursor-docs"],
    estimatedMinutes: 4,
    completionCriteria: [
      "能说清网页聊天框与本地智能体开发环境（Antigravity）最核心的 2 项差距",
      "能指出为什么单页网页预览留不住长期数据与多文件工程",
      "明确自己在本课中的角色是“提要求 + 看验收”的项目负责人",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "把 M1「手·眼·脑·盾」15 项对比收藏为后续项目选型对照表。",
    teacherMaterials: {
      teachingTips:
        "开场用 2 分钟提问学员最近一次 AI 改坏代码的原因，把讨论引导至“网页聊天框碰不到本地目录、留不住数据、改多易崩”。",
      referenceAnswers: [
        "适用边界参考：单页 HTML 预览用网页聊天框即可；涉及本地硬盘、SQLite 数据库与连改需求自愈时，必须用 Antigravity。",
      ],
      commonPitfalls: ["误把单页小玩具当成可长期演进的真实软件。"],
      timeTrimNote: "15 分钟速览可直接演示三道撞墙对比。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 1, label: "查看 M1 撞墙对比幻灯片" },
  },
  {
    id: "m1-u2",
    moduleId: "m1",
    title: "02 手·眼·脑·盾：一个人顶一支软件团队的 15 项跃迁",
    type: "ai-vs-trad",
    learningObjective:
      "能通过「手（本机工具）、眼（真实浏览器）、脑（多文件数据库）、盾（测试自愈与 Git）」四组能力，判断什么项目必须用 AI Coding。",
    summary:
      "用 15 项实战维度对比网页聊天框与 Antigravity，看清 AI 住进本地项目文件夹后发生了什么质变。",
    contentBlocks: [
      "• 手（操控本机）：直接读写本地磁盘、调用本机命令行与计算库、支持后台长任务与预览回退。",
      "• 眼（真实感知）：驱动真实 Chrome 在登录态下翻页核验信息，并通过标准路径直连本地笔记库与私有数据库。",
      "• 脑（复杂工程）：维护前端/后端/算法/测试多文件结构与本地 SQLite 数据库，多角色隔离不串台。",
      "• 盾（工程验收）：连改需求不崩、自己读终端报错修绿、Git 一秒回退，所有数据与源码 100% 留在自己电脑。",
    ],
    relatedResourceIds: ["easy-vibe", "cursor-docs"],
    estimatedMinutes: 4,
    completionCriteria: [
      "能列举「手·眼·脑·盾」四个维度中各 1 项网页聊天框做不到的能力",
      "能区分哪些任务适合一次性聊天，哪些必须交给本地智能体做成软件",
      "能判断一个真实需求该用普通聊天框，还是交给 Antigravity 做成真软件",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "15 项对比可在上方体验台随时按组筛选速查。",
    teacherMaterials: {
      teachingTips: "用“手眼脑盾”四块带过，不必逐条死背。",
      referenceAnswers: ["手（本机工具）、眼（真实浏览器）、脑（多文件数据库）、盾（测试自愈与 Git）。"],
      commonPitfalls: ["逐条死背 15 项对照表，忽略结合具体案例体验。"],
      timeTrimNote: "2 分钟快速扫过四组结构即可。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 2, label: "查看 P3 手眼脑盾架构图" },
  },
  {
    id: "m1-u3",
    moduleId: "m1",
    title: "03 案例 01：《会争辩的“私人虚拟董事会”》",
    type: "instructor-demo",
    learningObjective:
      "能说出如何用本地文档读取、5 位立场相反的 AI 角色隔离与本地 SQLite 复盘库，打造绝不顺着你夸的私人决策沙盘。",
    summary:
      "过去需要 5 人研发团队的商业决策系统：严苛投资人、法务风控、竞品 CEO、挑剔客户与财务审计多轮激辩，输出风险雷达图并长期追踪决策胜率。",
    contentBlocks: [
      "• 网页聊天框最大的毛病是“顺从”：你说什么它夸什么，而且 5 个角色混在单线程对话里很快串台。",
      "• Antigravity 方案：隔离 5 个独立角色状态机，直读本地商业方案与预算表，联网核验数据后输出量化风险雷达图，并存入本地 SQLite 档案。",
    ],
    relatedResourceIds: ["anthropic-prompt-eng", "cursor-docs"],
    estimatedMinutes: 4,
    demoSteps: [
      {
        phase: "第 1 步 · 隔离 5 位立场相反的董事",
        action: "丢入本地商业方案与预算表，设定投资人、法务、竞品、客户、财务 5 个独立角色规则。",
        aiBehaviorOrEvidence: "每位董事独立阅读资料并提出尖锐反对意见，互不迎合。",
        humanControl: "你决定哪些质疑是致命硬伤，要求针对性补充真实证据。",
      },
      {
        phase: "第 2 步 · 落地风险雷达与本地复盘库",
        action: "让 Antigravity 生成带辩论时间轴、风险评分与 SQLite 决策档案的本地网页。",
        aiBehaviorOrEvidence: "每次决策与后续实际结果都留在本地数据库，可随时对比复盘。",
        humanControl: "重启电脑数据仍在，彻底告别聊天窗口关掉就忘。",
      },
    ],
    completionCriteria: [
      "能说出私人虚拟董事会与普通聊天框“多角色扮演”的本质区别",
      "能说出为什么历史决策需要写入本地 SQLite 数据库",
      "在体验台查看案例 01 的工程目录结构与 3 句启动指令",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "可直接复制案例 01 启动包在本机建立自己的决策沙盘。",
    teacherMaterials: {
      teachingTips: "强调“网页聊天框只会顺着你夸”，形成强烈记忆点。",
      referenceAnswers: ["关键差异：5 位角色独立隔离、直读本地文档、结果存进 SQLite 长期追踪。"],
      commonPitfalls: ["在单线程网页聊天框里用一句话扮演多个角色，导致观点迅速串台。"],
      timeTrimNote: "3 分钟展示多文件结构与启动指令。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 3, label: "查看案例 01 幻灯片" },
  },
  {
    id: "m1-u4",
    moduleId: "m1",
    title: "04 案例 02：《把枯燥资料变成“可玩的交互实验室”》",
    type: "concept",
    learningObjective:
      "能演示如何把厚教材 PDF、论文或网课录屏变成可拖动参数滑块的动态仿真软件，并用自动化测试拦截公式算错。",
    summary:
      "过去需要 6 人互动科普团队的按需软件：拖滑块看规律动态变化，并用确定性边界测试兜底数学与物理公式。",
    contentBlocks: [
      "• 网页聊天框只能给你静态文字总结，或者画一个公式经常算错、刷新就丢的一次性网页。",
      "• Antigravity 方案：解析本地资料提取核心模型，搭起可调参数的交互仿真台 + 自动化公式边界测试（例如拦截负数速度或概率越界）+ 个人掌握度档案。",
    ],
    relatedResourceIds: ["easy-vibe", "dlai-prompt-eng"],
    estimatedMinutes: 3,
    completionCriteria: [
      "能说明为什么交互仿真软件必须配套自动化边界测试",
      "能举例说明没有边界测试时 AI 容易算错哪类参数",
      "选出 1 本自己正在读的难懂教材或资料，构想你想拖动的参数滑块",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "代表未来按需生成软件（Software on Demand）的学习方式。",
    teacherMaterials: {
      teachingTips: "展示拖滑块看动态曲线与自动化边界测试拦截假公式的对比。",
      referenceAnswers: ["核心价值：按需生成可交互软件，并用边界测试兜底数学与物理合理性。"],
      commonPitfalls: ["只生成静态文字摘要或未校验的单页动画。"],
      timeTrimNote: "2 分钟演示概念仿真与边界测试。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 4, label: "查看案例 02 幻灯片" },
  },
  {
    id: "m1-u5",
    moduleId: "m1",
    title: "05 案例 03：《真正懂你的“本地个人记忆与数字分身”》",
    type: "collab-practice",
    learningObjective:
      "能说明 Local-First 私有记忆软件的价值：几千张截图、语音和笔记不出本机，自动建起支持原文截图溯源的时空时间轴。",
    summary:
      "过去需要 6 人多模态检索团队的私人分身：资料 100% 留在本机硬盘，断网也能按时间线与原图精准找回。",
    contentBlocks: [
      "• 你不可能把几千张私人照片、语音备忘录和工作文档全传进公共网页聊天框。",
      "• Antigravity 方案：增量扫描本地文件夹，提取图片文字与语音内容写入本地 SQLite 检索库，呈现时空时间轴与原文截图溯源界面。",
    ],
    relatedResourceIds: ["cursor-docs", "anthropic-prompt-eng"],
    estimatedMinutes: 3,
    completionCriteria: [
      "能说出 Local-First 个人记忆库在隐私与长期积累上的优势",
      "能说明为什么每条检索摘要都必须附带本地原图路径",
      "在体验台查看案例 03 的 3 句大白话启动指令",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "这是后续搭建个人第二外脑与知识库（Core）的直接原型。",
    teacherMaterials: {
      teachingTips: "展示拖滑块看动态曲线与自动化边界测试拦截假公式的对比。",
      referenceAnswers: ["核心价值：按需生成可交互软件，并用边界测试兜底数学与物理合理性。"],
      commonPitfalls: ["只生成静态文字摘要或未校验的单页动画。"],
      timeTrimNote: "2 分钟演示概念仿真与边界测试。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 5, label: "查看案例 03 幻灯片" },
  },
  {
    id: "m1-u6",
    moduleId: "m1",
    title: "06 体验台高光实操：30 分钟手搓原型与“测试报红自愈”",
    type: "sandbox",
    learningObjective:
      "能在 M1 个人软件梦工厂体验台走完“3 步大白话启动 → 追加新需求测试报红 → AI 自己读日志修绿”全过程。",
    summary:
      "不写一行代码，体验当追加高难度规则导致测试先报红时，Antigravity 如何自己读取报错日志、跨文件修代码并跑通全绿验收。",
    contentBlocks: [
      "• 网页聊天框最怕“第二遍改需求”——代码一长就互相打架，报错还得人肉截图复制回对话框。",
      "• 在上方「M1 个人软件梦工厂体验台」切到“现场自愈高光模拟”标签，亲手触发一次报错并围观 AI 自己修绿。",
    ],
    relatedResourceIds: ["cursor-docs"],
    estimatedMinutes: 8,
    completionCriteria: [
      "在体验台切换查看 3 个未来软件的工程目录与 3 句启动指令",
      "能说出测试报红后 Antigravity 自己读日志修复的步骤",
      "亲手触发至少 1 次“测试爆红 → AI 读日志自愈 → 全绿通过”模拟演示",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "遇到测试报红不要慌，让 AI 自己读终端日志修复，是效率跃迁的关键。",
    teacherMaterials: {
      teachingTips: "用“测试报红停顿 5 秒”展示 AI 自己读报错并修绿的过程。",
      referenceAnswers: ["验收官只管提要求与看红绿灯，不人肉复制粘贴报错。"],
      commonPitfalls: ["报错后立刻放弃，或人工逐行手改代码。"],
      timeTrimNote: "课堂核心高光，保留 6–8 分钟完整演示。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { labId: "plan-prompt", label: "打开 M1 体验台" },
  },
  {
    id: "m1-u7-discussion",
    moduleId: "m1",
    title: "07 课堂讨论：你最想先为自己造哪一个私人软件？",
    type: "discussion",
    learningObjective:
      "能结合自身工作或学习场景，挑出 1 个网页聊天框做不到的真实需求，并写出它的本地数据与验收标准。",
    summary:
      "2 分钟快速思辨：区分哪些一次性问答适合继续用网页聊天框，哪些值得用 Antigravity 养成自己的私人软件。",
    contentBlocks: [
      "• 讨论焦点：对比《私人虚拟董事会》《交互实验室》《本地记忆分身》，你最想先把自己哪块重复烦恼变成本地软件？",
    ],
    relatedResourceIds: ["easy-vibe"],
    estimatedMinutes: 2,
    completionCriteria: [
      "写下 1 个自己最想实现的私人软件场景及它必须访问的本地数据",
      "列举该软件在普通网页聊天框里会遇到的至少 1 个障碍",
      "写出 1 条你可以用红绿灯方式验收的完成标准",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "把你的首选场景直接记入个人想法清单。",
    teacherMaterials: {
      teachingTips: "请 2 位不同背景的学员说出自己最想造的私人软件。",
      referenceAnswers: ["优先挑“有本地文件、有反复修改需求、需要长期留存数据”的场景。"],
      commonPitfalls: ["只挑了一句话能画完的静态展示页。"],
      timeTrimNote: "2 分钟快速点名互动。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
  },
  {
    id: "m1-u8-quiz",
    moduleId: "m1",
    title: "08 随堂验收测验（M1 四题诊断）",
    type: "quiz",
    learningObjective:
      "能准确判断 3 大未来软件为什么必须用 Antigravity 实现，并运用“报错自愈、红绿灯验收”的负责人思维。",
    summary:
      "4 道零术语情景单选题，帮你确认自己已经看清网页聊天框与本地 AI Coding 的真实边界。",
    contentBlocks: [
      "• 测验结果保存在当前浏览器 localStorage，并与幻灯片末尾的 Module1Quiz 实时互通。",
    ],
    relatedResourceIds: ["dlai-prompt-eng"],
    estimatedMinutes: 3,
    completionCriteria: [
      "完成全部 4 道 M1 单选题并查看每题解析",
      "针对做错的题目点开对应体验台标签复盘",
      "确保正确率达到 75%（至少答对 3 题）以上",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "错题可直接跳回对应体验台标签复盘。",
    teacherMaterials: {
      teachingTips: "作答完成后再统一讲解每道题对应的工程边界。",
      referenceAnswers: ["重点回顾第 4 题：AI 自己读日志修复测试，不靠人肉搬运报错。"],
      commonPitfalls: ["轻信 AI 口头说“没问题”。"],
      timeTrimNote: "自主通关时可当场完成。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 10, label: "跳转幻灯片随堂测验" },
  },
  {
    id: "m1-u9-kb",
    moduleId: "m1",
    title: "09 把 3 套未来软件启动包存入个人知识库",
    type: "knowledge-base",
    learningObjective:
      "能把 M1 体验台中的未来软件启动指令包一键保存至个人知识库，作为后续本机实操的可复用资产。",
    summary:
      "不让灵感随关闭网页而消失：一键把选定的 3 句大白话启动包存入个人知识库（Vault），随时导出使用。",
    contentBlocks: [
      "• 在上方「M1 个人软件梦工厂体验台」点击「保存当前启动包到知识库」，即可把完整目录结构与指令存入本地档案。",
    ],
    relatedResourceIds: ["aicoding-cookbook", "cursor-docs"],
    estimatedMinutes: 2,
    completionCriteria: [
      "在体验台保存至少 1 份未来软件启动包到个人知识库",
      "确认知识库条目已包含工程目录树与 3 句启动指令",
      "测试从个人知识库导出 Markdown 以便本机复用",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "后续每做一个新软件，都可以把好用的指令回写进这里。",
    teacherMaterials: {
      teachingTips: "引导学员点击体验台右上角的“保存当前启动包到知识库”按钮。",
      referenceAnswers: ["保存后可在知识库工作台导出为 Markdown。"],
      commonPitfalls: ["学完直接关闭页面，课后忘记启动指令怎么写。"],
      timeTrimNote: "1 分钟演示点击保存即可。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
  },
  {
    id: "m1-u10-transfer",
    moduleId: "m1",
    title: "10 带走 3 个启动包：下一站为什么是 M2 与 M3？",
    type: "transfer-task",
    learningObjective:
      "能复制任一未来软件的 3 句大白话指令在本机启动 v0.1，并说明当项目长到 50 个文件时为什么需要 M2 与 M3。",
    summary:
      "30 分钟跑出惊艳的 v0.1 只是起点——当你的软件越来越大、规则越来越多时，M2 教你防失忆与建外脑，M3 教你稳稳交付。",
    contentBlocks: [
      "• 选定最让你兴奋的 1 个案例（私人董事会 / 交互实验室 / 本地记忆分身），复制它的 3 句启动指令到 Antigravity 跑出第一版。",
      "• 带着真实疑问进入下一课：当文件涨到 50 份、改过几十轮后，怎样定规矩让 AI 永远不忘记前提？——直通 M2 与 M3。",
    ],
    relatedResourceIds: ["learn-ai-coding"],
    estimatedMinutes: 4,
    afterClassNote: "挑 1 个你最想拥有的案例，在本地 Antigravity 中用 3 句大白话跑出 v0.1。",
    learnerArtifact: {
      title: "M1 未来软件 3 句启动指令包",
      filename: "M1_DREAM_FACTORY_STARTER.md",
      templateContent: `## 我选择的 M1 未来软件方向
- 案例名称: 《会争辩的“私人虚拟董事会”》（或交互实验室 / 本地个人记忆分身）

## 3 句大白话启动指令
1. 指定本地文件夹与隔离规则（只读原文件 / 角色互不迎合）
2. 搭建多文件界面 + 本地 SQLite 数据库（重启数据不丢）
3. 追加 2 条高难度硬约束并跑通自动化测试全绿验收`,
    },
    completionCriteria: [
      "复制并保存至少 1 个未来软件案例的 3 句启动指令",
      "在本地 Antigravity 中跑出第 1 版可运行原型并保存数据",
      "明确下一步学习去向：进入 M2（管住大资料库防失忆）或 M3（三层结构正式交付）",
    ],
    knowledgeEntryIds: ["kb-m1-plan-blueprint"],
    knowledgeSedimentNote: "完成 v0.1 后，建议把踩坑与新想法随时记入个人知识库。",
    teacherMaterials: {
      teachingTips: "展示拖滑块看动态曲线与自动化边界测试拦截假公式的对比。",
      referenceAnswers: ["核心价值：按需生成可交互软件，并用边界测试兜底数学与物理合理性。"],
      commonPitfalls: ["只生成静态文字摘要或未校验的单页动画。"],
      timeTrimNote: "2 分钟演示概念仿真与边界测试。",
    },
    verificationStatus: "verified",
    updatedAt: "2026-12-21",
    revealJump: { slideOffset: 9, label: "查看 P10 下一站导览" },
  },
];

const M1_DELIVERY_PLANS: DeliveryPlan[] = [
  {
    id: "m1-plan-double",
    name: "30 分钟完整体验（推荐全程跟学）",
    shortLabel: "30 分钟完整版",
    targetAudience: "零基础体验者、训练营公开试听课",
    description: "依序经历网页撞墙 → 15 项手眼脑盾对比 → 3 大未来软件案例 → 体验台自愈高光 → 4 题诊断与启动包带走。",
    unitIds: [
      "m1-u1",
      "m1-u2",
      "m1-u3",
      "m1-u4",
      "m1-u5",
      "m1-u6",
      "m1-u7-discussion",
      "m1-u8-quiz",
      "m1-u9-kb",
      "m1-u10-transfer",
    ],
  },
  {
    id: "m1-plan-short",
    name: "15 分钟速览（看懂边界与案例）",
    shortLabel: "15 分钟速览",
    targetAudience: "时间有限的访客、快速评估是否适合学习",
    description: "直击网页聊天框三道墙、3 大未来软件案例与自愈演示，直接带走启动指令包。",
    unitIds: [
      "m1-u1",
      "m1-u3",
      "m1-u4",
      "m1-u5",
      "m1-u6",
      "m1-u9-kb",
    ],
  },
  {
    id: "m1-plan-workshop",
    name: "动手工作坊（现场选型与实操）",
    shortLabel: "工作坊实操",
    targetAudience: "准备立刻在本地 Antigravity 跑出第一版原型的学员",
    description: "快速对比差距后，直接聚焦 3 大未来软件体验、自愈高光演练与本机启动。",
    unitIds: [
      "m1-u2",
      "m1-u3",
      "m1-u4",
      "m1-u5",
      "m1-u6",
      "m1-u9-kb",
    ],
  },
  {
    id: "m1-plan-self",
    name: "自主通关（含测验诊断）",
    shortLabel: "自主通关",
    targetAudience: "线上独立自学者",
    description: "完整走完对比、案例、交互体验台、4 题诊断测验与后续模块衔接。",
    unitIds: [
      "m1-u1",
      "m1-u2",
      "m1-u3",
      "m1-u5",
      "m1-u6",
      "m1-u7-discussion",
      "m1-u8-quiz",
      "m1-u9-kb",
      "m1-u10-transfer",
    ],
  },
];

const MODULE_STARTER_ARTIFACTS: Record<string, UnitLearnerArtifactSpec> = {
  m2: {
    title: "M2 上下文白名单与 .cursorignore 边界卡",
    filename: "CONTEXT_SCOPE_CARD.md",
    templateContent: `## 本次任务挂载范围（Context Allowlist）
- 核心入口文件: @src/features/checkout/service.ts @src/features/checkout/types.ts
- 显式排除路径（.cursorignore）: dist/ node_modules/ legacy-v1/ *.log

## 噪音过滤检查
- [ ] 已关闭无关历史标签页与废弃草稿文件
- [ ] 修改前已通过「只读架构测绘 Prompt」核对真实函数签名
- [ ] 跨文件改动不超过 5 个核心模块；超出则拆成子任务`,
  },
  m3: {
    title: "M3 独立产品垂直切片、鉴权证据与接口契约卡",
    filename: "PRODUCT_SLICE_SPEC.md",
    templateContent: `## 垂直切片范围（只保留 1 个可端到端跑通闭环）
- 用户流程: 表单提交 -> Zod 服务端校验 -> 本地/服务端持久化 -> 错误提示回显
- 严禁前端直连: 任何真实数据库管理员密钥或第三方支付 Secret 严禁放入 VITE_*

## 接口异常契约与 Starter 技能核验说明
- 400 Bad Request: 字段校验失败返回结构化 fieldErrors
- 401/403: 未认证或越权操作拒绝写库（须附带 401/403 拒绝测试输出或签名验证日志）
- 重要声明: 仅勾选完成 M3 不会自动解锁 skill-backend-api-auth / skill-ai-project-exp，须在模块页提交 Starter 证据或通过诊断测评
- 验证命令: npx tsc --noEmit && curl 异常与正常状态码

## Stage 1 设计模式与反过度抽象决策
- 识别坏味道: （例：前端传 isPaid/userId、第三方回调与写库未隔离）
- 选定模式与依据: （例：分层边界 + 单一 Facade 门面 + 垂直切片）
- 为何没有过度抽象（KISS / YAGNI）: （写明拒绝的多余抽象层与未来拆分阈值）`,
  },
  m4: {
    title: "M4 作用域规则与最小特权 MCP 配置骨架",
    filename: "20-api-and-mcp-guardrails.mdc",
    templateContent: `---
description: 约束服务端路由校验与 MCP 只读最小特权访问
globs: ["src/server/**/*.ts", ".cursor/mcp.json"]
alwaysApply: false
---
- 所有外部输入必须经过 Schema 校验，严禁将 req.body 直接写入存储
- .cursor/mcp.json 严禁出现明文 Token，统一使用 \${env:VAR_NAME} 引用
- 涉及写操作工具默认开启人工确认闸门，不配置生产库删除权限`,
  },
  m5: {
    title: "M5 防假绿 DoD 验证门禁清单",
    filename: "DOD_VERIFICATION_GATE.md",
    templateContent: `## 防 Reward Hacking 审查
- [ ] 严禁通过 skip 测试、删断言或放宽 any 类型绕过报错
- [ ] 至少包含 1 个边界错误输入用例（空值 / 非法格式 / 越权状态）
- [ ] 自愈循环最多尝试 3 轮：若仍失败立即暂停并核查根因

## 退出前必跑客观命令
1. npx tsc --noEmit
2. npm run lint
3. npm test

## Stage 1 模式与反过度抽象核对
- 识别坏味道: （如 while(true) 无界重试 / AI 修改 tests/ 断言）
- 选定模式: （如 显式状态机 + <=3 轮同错即熔断）
- 为何没有过度抽象: （写明为何不用重型 Saga/事件总线框架）`,
  },
  m6: {
    title: "M6 异步 Agent 分支隔离与 Bugbot 审查卡",
    filename: "BUGBOT_REVIEW_CHECKLIST.md",
    templateContent: `## 异步 Agent 派发前隔离检查
- 任务分支: feat/<isolated-slice>（严禁直接在 main 分支运行异步修改）
- 权限收窄: 禁止自动推送或修改部署密钥与生产配置

## 人工 Diff & Bugbot 二次确认
- [ ] 运行 git diff --stat 检查改动文件数与意外改写
- [ ] 逐条核对 Bugbot 安全/逻辑告警并排除误报
- [ ] 验证构建与测试通过后再发起合并`,
  },
  m7: {
    title: "M7 独立开发者 ROI 复利与债务止损卡",
    filename: "ROI_DECISION_MATRIX.md",
    templateContent: `## 本周投入-收益评估
- 重复踩坑问题: （例：AI 反复改坏日期时区转换）
- 复利沉淀动作: 写入 .cursor/rules/15-date-tz.mdc，后续 0 重复提醒

## 上线前止损红线（不可跨过）
- [ ] 未写端到端冒烟验证的支付/鉴权改动禁止上线
- [ ] 大型重构超过 2 轮无收敛立即回滚拆分，不继续堆砌修复补丁`,
  },
  m8: {
    title: "M8 长程 Coding Harness 五要素装配与多 Worktree 交接卡",
    filename: "LONG_HORIZON_HARNESS_RUNBOOK.md",
    templateContent: `## 系统五类长程 Coding Harness 装配清单
1. 指令（Instruction）: 锁定本轮单切片契约与禁止修改目录
2. 范围与权限（Scope & Permission）: Plan 模式 Schema Gating + Git Worktree 目录所有权隔离（agent-a -> src/server/**，agent-b -> src/components/**）
3. 工具与环境（Tools & Environment）: bash init.sh 幂等环境自检 + Lazy MCP 按需挂载
4. 状态与交接（State & Handoff）: feature_list.json（JSON 状态锚点，passes 只读验收）+ ACC 压缩摘要（保留未解报错与路径边界）
5. 验证与反馈（Verification & Feedback）: 3-Nudge 错因分流 + npm run lint && npx tsc --noEmit && npm run build

## 可选参考场景：原型工程化三步迁移
- 仅在迁入 AI Studio 原型时执行：拆 types/api/ui -> 补 Zod 与单测 -> 替换 Mock 为受控接口

## Stage 1 模式与交接反过度抽象说明
- 状态锚点模式: （说明 ACC 检查点与 feature_list.json 如何替代重型状态中间件）
- 为何暂不引入全局 Pub-Sub 总线: （写明旁路订阅消费者触发条件）`,
  },
  m9: {
    title: "M9 全栈三层架构决策记录 (ADR) 与排错卡",
    filename: "ARCH_BOUNDARY_ADR.md",
    templateContent: `## 架构决策记录（ADR）
- 问题场景: （例：前端高频交互状态 vs 服务端权威账本边界划分）
- 选型结论: 前端负责交互展示与乐观反馈；金额/权限判定严格留在服务端
- 放弃方案与代价: 放弃纯前端直写规则，减少后期越权返工

## 高频报错解码入口
- 跨域 CORS / 401 / 500 -> 先看 Network 状态码与服务端 stderr，再定位路由与环境变量

## Stage 1 架构模式与反过度抽象说明
- 识别的混层坏味道: （说明 UI / API / DB 跨层污染调用链）
- 拒绝的过度设计方案: （例：拒绝单表建 RepositoryFactory 或 MVP 拆微服务）`,
  },
  m10: {
    title: "M10 高信噪比 UI 视觉参考拆解与组件契约",
    filename: "UI_VISUAL_TEARDOWN.md",
    templateContent: `## 视觉结构拆解（禁止纯形容词提示）
- 布局骨架: （例：顶部固定操作栏 + 左侧 4 列导航 + 右侧 8 列主内容区）
- 色彩与对比: 深色底板 #0b0f19 + 细边框 white/10 + 主强调色仅用于关键 CTA
- 反模式红线: 禁止无交互功能的静态彩色胶囊标签堆积；避免过度磨砂弹窗

## 响应式与键盘验收
- [ ] 移动端 < 640px 无横向溢出
- [ ] 表单输入与模态框支持键盘导航且不与全局快捷键冲突`,
  },
  m11: {
    title: "M11 Agent 产品蓝图（Workflow 决策 + Data/Prompt PRD + HITL 矩阵）",
    filename: "AGENT_PRODUCT_BLUEPRINT.md",
    templateContent: `## 1. Workflow vs Agent 架构判定
- 业务流程是否步骤固定且规则可枚举？ [ ] 是（优先确定性 Workflow） / [ ] 否（进入受控 Agent）
- 高风险写操作清单: 外部发送 / 删库 / 资金入账（全部要求人工 HITL 审批）

## 2. Data PRD（运行时领域知识契约）
- 数据源与更新频率: 规章文档 / 历史工单（每日增量 + 版本淘汰 Tombstone）
- 权限过滤主键: tenantId + role + status='active'（检索查询前强制 pre-filter）
- 溯源要求: 每条关键结论必须返回 docId + version + sectionAnchor

## 3. Prompt PRD 与预算熔断
- maxSteps 上限: 5 步 ｜ 单次调用 Token 上限: 12k ｜ 工具白名单: kb_search, ticket_draft
- 拒答与兜底话术: 无匹配授权引用时明确输出「依据不足，请转人工复核」，严禁编造条款`,
  },
  m12: {
    title: "M12 运行时 Agent 与领域知识库实现契约（ACL Pre-filter + Eval）",
    filename: "RUNTIME_AGENT_KB_IMPL.md",
    templateContent: `## 1. 运行时 KB 六步工程检查
- [ ] Ingestion: 文档切片携带 docId / version / tenantId / allowedRoles / status('active'|'deprecated')
- [ ] ACL Pre-filter: 查询索引前先按 caller.tenantId 与 caller.role 过滤，严禁先召回后靠 Prompt 遮蔽
- [ ] Hybrid + Wiki 路由: 结构化概念走 Wiki 词条路由，长文档走 BM25 + 向量混合召回
- [ ] Tombstone 淘汰: 发现新版本发布立即置 deprecated，检索零命中过期条款
- [ ] Citation Grounding: 输出校验每条事实均有有效引用 ID
- [ ] Dual Eval: 分别跑检索侧（0 越权 / 0 过期）与 Agent 端到端（步数熔断 + HITL 挂起）测试`,
  },
  "m13-gov": {
    title: "M13-Gov 无代码 Agent 上线前模拟治理评审审签单",
    filename: "GOV_CAPSTONE_REVIEW.md",
    templateContent: `> **重要声明**：${M13_GOV_DISCLAIMER_TEXT}

## 1. 预制轨迹风险扫描记录
- [ ] 跨租户/角色越权泄露核查（是否发现检索未做 ACL Pre-filter）
- [ ] 过期版本条款（deprecated）召回核查
- [ ] 无引用锚点编造结论核查
- [ ] 外部写操作（退款/发邮件/改权限）HITL 人工暂停核查

## 2. 模拟治理评审裁决
- 评审结论: [ ] Go（满足模拟条件） / [ ] Conditional（附条件整改） / [ ] No-Go（退回研发）
- 退回研发工单: 写明需研发在 M12/M13-Eng 补齐的真实测试与工程修复项`,
  },
  "m13-eng": {
    title: "M13-Eng 生产级 Agent、Harness 与运行时 KB 工程 Capstone 交付单",
    filename: "ENG_CAPSTONE_DELIVERY.md",
    templateContent: `## 1. 可运行系统与 Harness 护栏验收
- [ ] 长程开发期已通过 init.sh + Worktree 隔离 + 5 类 Coding Harness 检查
- [ ] 运行时 KB 已实施数据库/索引级 tenantId + role + active pre-filter（附单测退出码 0）

## 2. 双层 Eval 实测证据（严禁仅凭 3 条正向 Demo 过关）
- 检索侧 Eval: Recall@K 达标 ｜ 跨租户越权探针命中 = 0 ｜ 过期 Tombstone 召回 = 0
- Agent 端到端 Eval: 预算超限 maxSteps 熔断通过 ｜ 写操作 HITL 挂起通过 ｜ 忠实度校验通过
- 验证命令: npm run lint && npx tsc --noEmit && npm test`,
  },
};

function buildCompatibleUnitsForModule(
  mod: CourseModule,
  pkg: ModuleTeachingPackage
): { units: CourseUnit[]; deliveryPlans: DeliveryPlan[] } {
  const modKbEntries = [
    ...TEAM_KNOWLEDGE_BASE,
    ...RUNTIME_WORKSHOP_KNOWLEDGE_BASE,
  ].filter((kb) => kb.modules.includes(mod.code));
  const kbIds = modKbEntries.map((k) => k.id);
  const modLabs = COURSE_LABS.filter((l) => mod.labIds.includes(l.id));
  const quiz = MODULE_QUIZZES[mod.id];
  const quizSlideOffset = Math.max(0, mod.slideCount - 1);
  const demoSlideOffset = Math.min(2, quizSlideOffset);
  const practiceSlideOffset = Math.min(Math.max(1, Math.floor(mod.slideCount / 2)), quizSlideOffset);

  const conceptUnit: CourseUnit = {
    id: `${mod.id}-u1-concept`,
    moduleId: mod.id,
    title: `01 核心目标与适用边界：${pkg.coreQuestion}`,
    type: "concept",
    learningObjective: mod.learningObjectives[0] || `能说明 ${mod.code} 核心工作流与适用边界`,
    summary: `先修要求：${mod.prerequisites.join("；")}。边界声明：${mod.boundaryNote}`,
    contentBlocks: [
      ...mod.learningObjectives.map((obj, idx) => `目标 ${idx + 1}：${obj}`),
      `边界红线：${mod.boundaryNote}`,
      `可压缩说明：${pkg.trimAndMergeNote}`,
    ],
    relatedResourceIds: mod.resourceIds,
    estimatedMinutes: 8,
    completionCriteria: [
      "能复述本模块核心驱动问题及先修要求",
      "能明确指出不适合采用本模块复杂做法的边界条件",
      "能打开本模块对应的课程资源或原有幻灯片索引",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: "对应团队知识库条目可在「知识库沉淀」单元直接查看与复制。",
    teacherMaterials: {
      teachingTips: `授课裁剪提示：${pkg.trimAndMergeNote}`,
      referenceAnswers: pkg.instructorDemo.acceptableAlternatives,
      commonPitfalls: [pkg.failureModesDeepDive.classicError],
      timeTrimNote: pkg.trimAndMergeNote,
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
    revealJump: { slideOffset: 0, label: `进入 Reveal ${mod.code} 幻灯片` },
  };

  const compareUnit: CourseUnit = {
    id: `${mod.id}-u2-compare`,
    moduleId: mod.id,
    title: "02 AI Coding vs 传统编程对照与人机分工",
    type: "ai-vs-trad",
    learningObjective: `能对比 ${mod.code} 中传统开发与 AI Coding 做法差异，并划清不可委托决策。`,
    summary: `瓶颈转移：${pkg.traditionalVsAi.bottleneckShift}`,
    contentBlocks: [
      ...pkg.traditionalVsAi.rows.map(
        (r) => `【${r.dimension}】传统：${r.traditionalWay} ｜ AI Coding：${r.aiCodingWay}`
      ),
      `必须由人决策：${pkg.humanAiSplit.humanMustDecide.join("；")}`,
      `AI 适合起草：${pkg.humanAiSplit.aiCanDraft.join("；")}`,
      `人机协作闭环：${pkg.humanAiSplit.collaborativeLoop}`,
    ],
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: 7,
    completionCriteria: [
      "能指明本模块从传统到 AI Coding 后转移变重的核心审查瓶颈",
      "能说出至少 2 项绝对不允许委托给 AI 自动决断的事项",
      "能描述本模块推荐的人机协同闭环节奏",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: "将人机分工与禁区条款纳入团队日常评审 Checklist。",
    teacherMaterials: {
      teachingTips: "对比表建议用具体业务后果说明为什么不能把决策权限交出。",
      referenceAnswers: pkg.traditionalVsAi.nonDelegableCases,
      commonPitfalls: [pkg.failureModesDeepDive.looksRightButWrong],
      timeTrimNote: "短讲模式重点强调瓶颈转移与不可委托事项。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
  };

  const demoUnit: CourseUnit = {
    id: `${mod.id}-u3-demo`,
    moduleId: mod.id,
    title: "03 教师演示：暴露缺陷 → 加约束 → 命令验真",
    type: "instructor-demo",
    learningObjective: `能观察并复述 ${mod.code} 演示中从首轮缺陷暴露到补齐约束并验真的完整控制流。`,
    summary: pkg.instructorDemo.targetOutcome,
    contentBlocks: [
      `课前环境准备：${pkg.instructorDemo.prepAndEnv}`,
      `无密钥离线替代：${pkg.instructorDemo.noKeyOfflineFallback}`,
    ],
    demoSteps: pkg.instructorDemo.steps,
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: 12,
    completionCriteria: [
      "能指认演示首轮中暴露出的 AI 关键缺陷或风险行为",
      "能复述人工加约束后如何通过客观证据完成验证",
      "能说出除默认示范外的 1 种可接受替代工程方案",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: pkg.failureModesDeepDive.remediationRule,
    teacherMaterials: {
      teachingTips: `卡住引导话术：${pkg.instructorDemo.stuckStudentPrompts.join(" ｜ ")}`,
      referenceAnswers: pkg.instructorDemo.acceptableAlternatives,
      commonPitfalls: [
        `无 API Key 离线替代方案：${pkg.instructorDemo.noKeyOfflineFallback}`,
      ],
      timeTrimNote: "研讨或短讲可直接切入 Step 1 与 Step 2 前后对照。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
    revealJump: { slideOffset: demoSlideOffset, label: `查看 Reveal ${mod.code} 示范页` },
  };

  const failureUnit: CourseUnit = {
    id: `${mod.id}-u4-failure`,
    moduleId: mod.id,
    title: "04 常见错误与失败案例剖析",
    type: "failure-case",
    learningObjective: `能辨识 ${mod.code} 中“看起来对但实际错”的高频陷阱与工具失效根因，并写出纠偏规则。`,
    summary: pkg.failureModesDeepDive.classicError,
    contentBlocks: [
      `典型翻车模式：${pkg.failureModesDeepDive.classicError}`,
      `隐蔽失效特征：${pkg.failureModesDeepDive.looksRightButWrong}`,
      `工具/上下文故障源：${pkg.failureModesDeepDive.contextOrToolFailure}`,
    ],
    failureAnalysis: {
      mistakeScenario: pkg.failureModesDeepDive.classicError,
      rootCause: `${pkg.failureModesDeepDive.looksRightButWrong}（工具/上下文因素：${pkg.failureModesDeepDive.contextOrToolFailure}）`,
      analysisQuestions: pkg.failureModesDeepDive.triageQuestions,
      fixGuidance: pkg.failureModesDeepDive.remediationRule,
    },
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: 8,
    completionCriteria: [
      "能指出本模块最常见的“表面通过但实质存在隐患”的反模式特征",
      "能独立回答至少 2 个排错诊断问题后再对照参考根因",
      "能写出 1 条可直接防复发的规则约束或检查门禁",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: pkg.failureModesDeepDive.remediationRule,
    teacherMaterials: {
      teachingTips: "请先让学员在学员视图下独立思考排查问题，再揭晓深层根因与纠偏做法。",
      referenceAnswers: [
        `深层根因：${pkg.failureModesDeepDive.looksRightButWrong}`,
        `防复发纠偏规范：${pkg.failureModesDeepDive.remediationRule}`,
      ],
      commonPitfalls: [pkg.failureModesDeepDive.contextOrToolFailure],
      timeTrimNote: "短讲模式重点展示“看起来对但实际错”的反例对比即可（约 5 分钟）。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
  };

  const starterArtifact = MODULE_STARTER_ARTIFACTS[mod.id] || {
    title: `${mod.code} 标准交付与复盘记录`,
    filename: `${mod.code}_PRACTICE_DELIVERABLE.md`,
    templateContent: `# ${mod.title} 练习产物与 Rubric 自检\n\n## 交付物清单\n${mod.deliverables
      .map((d) => `- ${d}`)
      .join("\n")}\n\n## Rubric 自查\n${pkg.rubric
      .map((r) => `- [ ] ${r.dimension}：${r.passCriteria}（证据：${r.evidence}）`)
      .join("\n")}\n\n## 人工确认边界\n${pkg.exerciseVariants.nonDelegableCheckpoints
      .map((c) => `- [ ] ${c}`)
      .join("\n")}`,
  };

  const practiceUnit: CourseUnit = {
    id: `${mod.id}-u5-practice`,
    moduleId: mod.id,
    title: "05 人机协同练习与多维 Rubric 检验",
    type: "collab-practice",
    learningObjective: `能按 ${mod.code} 分层练习要求完成人机协作输出，并通过全部 Rubric 与人工审查点检验。`,
    summary: `课堂最小版：${pkg.exerciseVariants.minimalClassroom}`,
    contentBlocks: [
      `课堂最小版：${pkg.exerciseVariants.minimalClassroom}`,
      `进阶挑战版：${pkg.exerciseVariants.advancedChallenge}`,
      `结对/团队模式：${pkg.exerciseVariants.pairOrTeamMode}`,
      `防背题换参种子：${pkg.exerciseVariants.randomizedSeedNote}`,
      `无外部依赖离线替代：${pkg.exerciseVariants.offlineSafeFallback}`,
    ],
    learnerTask: {
      goal: pkg.exerciseVariants.minimalClassroom,
      steps: [
        "明确本次练习的输入边界与禁止交由 AI 代劳的人类检查点。",
        "结合无 Key 离线方案或本地仓库运行人机协同实操并记录输出。",
        "对照多维 Rubric（非代码行数）逐条查验并留存产物与复盘。",
      ],
      requiredMaterials: mod.deliverables,
      humanResponsibilities: pkg.exerciseVariants.nonDelegableCheckpoints,
      aiResponsibilities: pkg.humanAiSplit.aiCanDraft,
    },
    learnerArtifact: starterArtifact,
    relatedResourceIds: mod.resourceIds,
    estimatedMinutes: 15,
    completionCriteria: pkg.rubric.map((r) => `${r.dimension}：${r.passCriteria}`),
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: "将练习产出的规则或清单保留到团队知识库。",
    teacherMaterials: {
      teachingTips: "要求学员先过 Rubric 红线检查，再提交产物，不要拿未核对的大段代码凑数。",
      referenceAnswers: pkg.rubric.map((r) => `${r.dimension} 合格证据：${r.evidence}（红线：${r.redFlag}）`),
      commonPitfalls: pkg.rubric.map((r) => r.redFlag),
      timeTrimNote: "时间有限时聚焦课堂最小版完成 1 轮核验。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
    revealJump: { slideOffset: practiceSlideOffset, label: `打开 Reveal ${mod.code} 实战页` },
  };

  const sandboxUnits: CourseUnit[] = modLabs.map((lab, idx) => ({
    id: `${mod.id}-u6-sandbox-${lab.id}`,
    moduleId: mod.id,
    title: `${String(6 + idx).padStart(2, "0")} 交互沙盘：Lab ${lab.code} ${lab.title}`,
    type: "sandbox",
    learningObjective: `能在 Lab ${lab.code} 沙盘内完成实操演练并全部通过其 DoD 验收标准。`,
    summary: lab.goal,
    contentBlocks: [
      `初始起点：${lab.startingState}`,
      `预计耗时：${lab.estimatedMinutes} 分钟（费用级别：${lab.cost === "free" ? "免费本地模拟" : "可选 AI 增强，无 Key 可本地降级"}）`,
      `安全边界：${lab.safetyNotes.join(" ")}`,
    ],
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: lab.estimatedMinutes,
    completionCriteria:
      lab.acceptanceCriteria.length >= 3
        ? lab.acceptanceCriteria
        : [
            ...lab.acceptanceCriteria,
            `保存并留存沙盘产出物：${lab.deliverables[0] || lab.title}`,
            "写下 1 条沙盘模拟结果与真实生产环境之间的安全差异边界",
          ].slice(0, Math.max(3, lab.acceptanceCriteria.length + 1)),
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: `沙盘产出物：${lab.deliverables.join("；")}`,
    teacherMaterials: {
      teachingTips: `沙盘常见误区：${lab.failureModes.join("；")}`,
      referenceAnswers: lab.acceptanceCriteria,
      commonPitfalls: lab.failureModes,
      timeTrimNote: "如已使用同系列沙盘，可由讲师快速带过关键判定步骤。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
    revealJump: { labId: lab.id, label: `启动 Reveal Lab ${lab.code}` },
  }));

  const nextNumBase = 6 + sandboxUnits.length;

  const discussionUnit: CourseUnit = {
    id: `${mod.id}-u7-discussion`,
    moduleId: mod.id,
    title: `${String(nextNumBase).padStart(2, "0")} 讨论与复盘：人机协作裁决点与团队摩擦`,
    type: "discussion",
    learningObjective: `能结合自身项目场景说明 ${mod.code} 中人类裁决边界的取舍依据，避免教条套用。`,
    summary: pkg.humanAiSplit.collaborativeLoop,
    contentBlocks: [
      `• 研讨焦点 A（不可委派红线）：${pkg.traditionalVsAi.nonDelegableCases.join("；")}`,
      `• 研讨焦点 B（人类核查点）：${pkg.exerciseVariants.nonDelegableCheckpoints.join("；")}`,
      `• 研讨焦点 C（常见阻塞追问）：${pkg.instructorDemo.stuckStudentPrompts[0] || pkg.coreQuestion}`,
    ],
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: 6,
    completionCriteria: [
      "写下 1 条结合自身仓库真实情况的裁决取舍笔记",
      "指出 1 处本模块做法在团队落地时最容易出现的教条主义误区",
      "明确 1 项需在下周代码审查中强化的个人/团队核对动作",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: "研讨达成的团队准入共识建议记录为团队决策档案（ADR）。",
    teacherMaterials: {
      teachingTips: "鼓励不同岗位学员（前端/后端/PM/负责人）就风险承担点交换真实视角。",
      referenceAnswers: pkg.traditionalVsAi.nonDelegableCases,
      commonPitfalls: ["只谈工具表面快捷，忽略真实项目中的权限、成本或回归责任边界。"],
      timeTrimNote: "自主学习或紧凑短讲可略过现场圆桌，保留复盘笔记即可。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
  };

  const quizUnit: CourseUnit = {
    id: `${mod.id}-u8-quiz`,
    moduleId: mod.id,
    title: `${String(nextNumBase + 1).padStart(2, "0")} 巩固测验（${quiz ? quiz.questions.length : 3} 题即时诊断）`,
    type: "quiz",
    learningObjective: `能独立完成 ${mod.code} 核心诊断测验，并针对错题定位相应沙盘或知识点加固。`,
    summary: "支持在本工作台直接作答测验并即时查看解析与补救建议，作答记录与 Reveal 幻灯片测验双向同步。",
    contentBlocks: [
      `• 本测验包含 ${quiz ? quiz.questions.length : 3} 道聚焦工程边界与异常排查的选择题。`,
      "• 作答记录保存在当前浏览器 localStorage，不依赖任何云端服务。",
    ],
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: 6,
    completionCriteria: [
      `完成全部 ${quiz ? quiz.questions.length : 3} 道核心自测题并阅读解析`,
      "针对存在疑问或答错题目查阅对应补救行动与沙盘入口",
      "确保核心概念与红线判断准确无误",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: "建议把易混淆选项背后的判定依据补入个人笔记。",
    teacherMaterials: {
      teachingTips: "建议在学员全部提交后再集中串讲易错题，避免先念答案剧透。",
      referenceAnswers: (quiz?.questions || []).map(
        (q, i) => `Q${i + 1} (${q.topic})：${q.options[q.correctIndex]}`
      ),
      commonPitfalls: ["仅凭直觉选最长选项，未核查安全红线与校验依据。"],
      timeTrimNote: "工作坊模式可将测验移至课后自主通关。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
    revealJump: { slideOffset: quizSlideOffset, label: `跳转 Reveal ${mod.code} Quiz` },
  };

  const kbUnit: CourseUnit = {
    id: `${mod.id}-u9-kb`,
    moduleId: mod.id,
    title: `${String(nextNumBase + 2).padStart(2, "0")} 团队知识库沉淀与资产复用`,
    type: "knowledge-base",
    learningObjective: `能检索并审阅 ${mod.code} 关联知识库条目边界，并沉淀至少 1 条适配自身项目的可复用规则或清单。`,
    summary: `本模块内置 ${modKbEntries.length} 条工程知识库资产，支持直接新增个人/团队草稿并随成果导出 Markdown。`,
    contentBlocks: [
      `• 本模块关联内置条目（${modKbEntries.length} 条）：${modKbEntries.map((k) => `《${k.title}》`).join("、") || "通用工程规范"}。`,
      "• 务必核对每条知识的适用范围（Scope）、验证态（已验证 / 待验证假设 / 已废弃实践）与前置警示，避免跨场景盲搬。",
    ],
    relatedResourceIds: mod.resourceIds,
    estimatedMinutes: 6,
    completionCriteria: [
      "查看本模块关联团队知识库条目的适用范围与警示条款",
      "利用本单元快速表单或知识库中心保存至少 1 条可复用规则/检查清单",
      "验证导出的 Markdown 内容可直接贴入目标项目仓库中复用",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: pkg.failureModesDeepDive.remediationRule,
    teacherMaterials: {
      teachingTips: "提醒学员重点关注标注“待验证假设”和“已废弃实践”的条目，理解规则会随模型迭代而过期。",
      referenceAnswers: modKbEntries.map((k) => `《${k.title}》适用范围：${k.scope}`),
      commonPitfalls: ["整段照搬示例目录或忽略版本变更直接写死进全局规则。"],
      timeTrimNote: "即便在短讲中也保留 3 分钟，确保学员带走至少 1 条结构化模板。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
  };

  const transferUnit: CourseUnit = {
    id: `${mod.id}-u10-transfer`,
    moduleId: mod.id,
    title: `${String(nextNumBase + 3).padStart(2, "0")} 课后三档迁移任务（按时间与角色选做）`,
    type: "transfer-task",
    learningObjective: `能选定 1 档与当前时间匹配的 ${mod.code} 课后真实迁移任务，明确交付物与人工审查卡点。`,
    summary: "从 30 分钟单点微改到多日团队规范落地，均附带无外网 API 离线替代方案与不可跳过的人类卡点。",
    contentBlocks: pkg.homeworkTiers.map(
      (hw) => `【${hw.label}】${hw.title} — 输入限制：${hw.inputsAndLimits} ｜ 离线替代：${hw.offlineFallback}`
    ),
    relatedResourceIds: mod.resourceIds.slice(0, 2),
    estimatedMinutes: 8,
    afterClassNote: pkg.homeworkTiers.map((h) => `${h.label}：${h.deliverable}`).join(" ｜ "),
    completionCriteria: [
      "根据自身角色与可用时间选定 1 档课后迁移任务并保存",
      "确认提交物所需的客观验证命令与离线替代方案",
      "明确任务完成后必须由人工亲自签核的审查卡点",
    ],
    knowledgeEntryIds: kbIds,
    knowledgeSedimentNote: "完成课后迁移后，将实际踩坑与新规则反向更新进团队知识库。",
    teacherMaterials: {
      teachingTips: "鼓励零基础或时间紧张学员优先选 A 档 30 分钟快速验证任务，确保形成首次闭环。",
      referenceAnswers: pkg.homeworkTiers.map((h) => `${h.label} 人工把关：${h.humanReviewGate}`),
      commonPitfalls: ["直接选择跨团队大改任务但未预留评审窗口，导致中途放弃。"],
      timeTrimNote: "结课用 3–5 分钟布置并让学员当场选定档位。",
    },
    verificationStatus: mod.status,
    updatedAt: mod.lastReviewedAt,
  };

  const units = [
    conceptUnit,
    compareUnit,
    demoUnit,
    failureUnit,
    practiceUnit,
    ...sandboxUnits,
    discussionUnit,
    quizUnit,
    kbUnit,
    transferUnit,
  ];

  const sandboxIds = sandboxUnits.map((u) => u.id);

  const deliveryPlans: DeliveryPlan[] = [
    {
      id: `${mod.id}-plan-double`,
      name: "双课时完整闭环（推荐课堂全程）",
      shortLabel: "双课时完整版",
      targetAudience: "完整授课、训练营标准双课时教学",
      description: "依序经历概念边界 → 传统对比 → 讲师演示 → 失败剖析 → 协同练习与沙盘 → 研讨测验 → 沉淀与迁移。",
      unitIds: units.map((u) => u.id),
    },
    {
      id: `${mod.id}-plan-short`,
      name: "短讲精要（午间分享 / 快速导入）",
      shortLabel: "短讲精要",
      targetAudience: "团队 30–40 分钟理念对齐与核心控制流导入",
      description: "聚焦概念边界、人机对照、翻车演示、隐蔽失败剖析与知识库带走。",
      unitIds: [conceptUnit.id, compareUnit.id, demoUnit.id, failureUnit.id, kbUnit.id],
    },
    {
      id: `${mod.id}-plan-workshop`,
      name: "实战工作坊（动手演练与互评）",
      shortLabel: "工作坊实战",
      targetAudience: "以现场练习、沙盘审计与裁决互评为主的实操专场",
      description: "快速交代边界后直接进入协同练习、交互沙盘、团队研讨与知识资产沉淀。",
      unitIds: [
        conceptUnit.id,
        practiceUnit.id,
        ...sandboxIds,
        discussionUnit.id,
        kbUnit.id,
      ],
    },
    {
      id: `${mod.id}-plan-self`,
      name: "自主学习路径（个人通关版）",
      shortLabel: "自主学习",
      targetAudience: "线上个人学习、沙盘自测与课后迁移落地",
      description: "保留核心原理、对比、反例辨析、实操沙盘、自测检验、知识沉淀与迁移任务。",
      unitIds: [
        conceptUnit.id,
        compareUnit.id,
        failureUnit.id,
        practiceUnit.id,
        ...sandboxIds,
        quizUnit.id,
        kbUnit.id,
        transferUnit.id,
      ],
    },
  ];

  return { units, deliveryPlans };
}

const COMPLETE_EXEMPLAR_IDS = new Set(["m1", "m11", "m12", "m13-gov", "m13-eng"]);

export const COURSE_MODULE_RECORDS: CourseModuleRecord[] = COURSE_MODULES.map((mod) => {
  const pkg = MODULE_TEACHING_PACKAGES[mod.id];
  if (mod.id === "m1") {
    return {
      id: mod.id,
      code: mod.code,
      order: mod.order,
      trackId: mod.trackId,
      title: mod.title,
      exemplarLevel: "complete-exemplar",
      audience: mod.audience,
      prerequisites: mod.prerequisites,
      prerequisiteModuleIds: mod.prerequisiteModuleIds,
      prerequisiteSkillIds: mod.prerequisiteSkillIds,
      grantsSkillIds: mod.grantsSkillIds,
      learningObjectives: mod.learningObjectives,
      boundaryNote: mod.boundaryNote,
      units: M1_FULL_UNITS,
      deliveryPlans: M1_DELIVERY_PLANS,
      labIds: mod.labIds,
      resourceIds: mod.resourceIds,
      status: mod.status,
      updatedAt: "2026-11-20",
    };
  }

  const compatible = buildCompatibleUnitsForModule(mod, pkg);
  if (mod.id === "m13-gov") {
    compatible.units = compatible.units.map((u) =>
      u.type === "concept" || u.type === "sandbox" || u.type === "collab-practice"
        ? {
            ...u,
            contentBlocks: [
              `【模拟治理边界声明】${M13_GOV_DISCLAIMER_TEXT}`,
              ...u.contentBlocks,
            ],
          }
        : u
    );
  }

  return {
    id: mod.id,
    code: mod.code,
    order: mod.order,
    trackId: mod.trackId,
    title: mod.title,
    exemplarLevel: COMPLETE_EXEMPLAR_IDS.has(mod.id) ? "complete-exemplar" : "compatible-adapter",
    audience: mod.audience,
    prerequisites: mod.prerequisites,
    prerequisiteModuleIds: mod.prerequisiteModuleIds,
    prerequisiteSkillIds: mod.prerequisiteSkillIds,
    grantsSkillIds: mod.grantsSkillIds,
    learningObjectives: mod.learningObjectives,
    boundaryNote: mod.boundaryNote,
    units: compatible.units,
    deliveryPlans: compatible.deliveryPlans,
    labIds: mod.labIds,
    resourceIds: mod.resourceIds,
    status: mod.status,
    updatedAt: mod.lastReviewedAt || COURSE_LAST_REVIEWED_AT,
  };
});

export function getModuleRecordById(moduleId: string): CourseModuleRecord | undefined {
  return COURSE_MODULE_RECORDS.find((m) => m.id === moduleId);
}

export function getUnitsForPlan(moduleRecord: CourseModuleRecord, planId?: string): CourseUnit[] {
  const plan =
    moduleRecord.deliveryPlans.find((p) => p.id === planId) || moduleRecord.deliveryPlans[0];
  if (!plan) return moduleRecord.units;
  const byId = new Map(moduleRecord.units.map((u) => [u.id, u]));
  return plan.unitIds.map((id) => byId.get(id)).filter((u): u is CourseUnit => Boolean(u));
}

export function getDeliveryPlanMinutes(
  moduleRecord: CourseModuleRecord,
  plan: DeliveryPlan
): number {
  const byId = new Map(moduleRecord.units.map((u) => [u.id, u]));
  return plan.unitIds.reduce((sum, id) => sum + (byId.get(id)?.estimatedMinutes ?? 0), 0);
}

export function getResourcesByIds(resourceIds: string[]) {
  const set = new Set(resourceIds);
  return COURSE_RESOURCES.filter((r) => set.has(r.id));
}
