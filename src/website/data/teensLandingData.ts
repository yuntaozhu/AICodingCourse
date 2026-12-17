import { M13_GOV_SIMULATION_DISCLAIMER } from "@/data/courseWorkspaceStore";
import type { FaqItem } from "@/website/shared/ui/FaqAccordion";

export const CORE_TEEN_CAPABILITIES = [
  {
    index: "01.",
    title: "分步规划与长程接力力",
    detail:
      "学会把一个大想法分步写成清晰图纸规格。让 AI 按白名单步骤施工不乱跑，跨天长任务交接不失忆。",
  },
  {
    index: "02.",
    title: "双线 WIKI 知识复利力",
    detail:
      "严格区分两类知识库：一类是教 AI 写代码的工程笔记。另一类是让问答机器人查资料并屏蔽过期版本的运行时知识库。",
  },
  {
    index: "03.",
    title: "独立把关与验真力（拒绝认知拐杖）",
    detail:
      "先自己提出先验判断，再对照反例校准。看懂报错出在哪一层，守住隐私与密钥边界，揪出 AI 编造的假数据。",
  },
];

export const DELIVERY_RHYTHMS = [
  {
    name: "短讲精要",
    cadence: "约 35–45 分钟 / 模块",
    fit: "适合中学信息/科创社团课与选修课节拍",
  },
  {
    name: "周末工作坊",
    cadence: "90–120 分钟 / 专题",
    fit: "适合集中推进个人作品切片或数模实战演练",
  },
  {
    name: "自主学习模式",
    cadence: "个人随时闯关",
    fit: "内置先修门禁、活体沙盘实验与错题一键跳回重练",
  },
  {
    name: "双课时深度学习",
    cadence: "完整教研节奏",
    fit: "覆盖翻车案例侦探推理、对照实验与小班点评",
  },
];

export const STUDENT_CASES = [
  {
    id: "case-himcm",
    badge: "案例 01 · 国际数模竞赛实录",
    meta: "HiMCM #19243 · 真实学生团队参赛归档",
    title: "打破“全才”垄断：用 WIKI 知识库冲刺国际顶尖建模赛《HiMCM #19243》",
    summary:
      "团队备赛时把能量守恒求解、体感温度与绘图排版模块存进 WIKI 知识库。参赛用 .cursorrules 定下规矩：代码由工具加速，温度与耗电数值必须由物理计算内核算出。学生引入《洛书》九宫格结构并揪出湿度跳变与暴雨评分饱和缺陷，将 42 页初稿改写为 25 页英文论文 19243.pdf。",
    takeaway: "平时攒 WIKI 知识库，人主导创意立意、边界规则与真实数据验真。",
    sourceNote: "来源：老师代理指导参赛学生团队（2026 HiMCM Team #19243）真实 GitHub 仓与论文归档",
    linkLabel: "GitHub 仓库与 19243.pdf",
    linkUrl: "https://github.com/Tommydjc/himcm.git",
  },
  {
    id: "case-novel",
    badge: "案例 02 · 零编程基础个人创作",
    meta: "AI Novel Studio · 4 天 · 45 份对话实录 · 380+ 测试",
    title: "爱写故事的非程序员同学：4 天造出本地优先百万字级《AI 小说创作工作台》",
    summary:
      "第一天连 AI 工具怎么选都不知道的学生，把写长篇网文的难题拆成“基础保存 → 三层大纲 → 人物记忆库 → 续写引擎”逐块锁死。改代码前先只读体检，并划定文件白名单。“作者正式设定”与“AI 建议”隔离，发送前弹出确认清单，并带 AI 写出 380 多项自动检查测试。",
    takeaway: "兴趣热爱就是最好的题目，分块锁死与自动化测试让零基础同学也能管住复杂软件。",
    sourceNote: "来源：零基础学生真实开发与随仓保留的 45 份对话实录",
    linkLabel: "查看 AI Novel Studio 实录",
    linkUrl:
      "https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221EM8ZFpbPNHJ0jxL7fu3P79MsvnimnnmZ%22%5D,%22action%22:%22open%22,%22userId%22:%22115297251971795371362%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing",
  },
  {
    id: "case-geo",
    badge: "案例 03 · 真实家庭业务场景",
    meta: "医疗公司 GEO 系统 · 合规人工闸门",
    title: "帮自家生意解决真难题：学生独立开发《医疗公司 GEO 系统》",
    summary:
      "外包开发者既不熟悉医疗行业严谨表达，也难把握宣传合规红线。这位在校学生把家里积累的行业常识与需求拆分和人工审核闸门结合。最终他在 AI Studio 做出生成式引擎优化（GEO）可运行原型。",
    takeaway: "观察生活与父母工作里的真实难题，懂行业场景的学生比“套模板”更有创造力。",
    sourceNote: "来源：在校学生针对真实业务难题独立交付的可运行系统",
    linkLabel: "在线体验 GEO 系统原型",
    linkUrl: "https://ai.studio/apps/b94766e3-1e16-44ed-8484-68712f7caf08",
  },
  {
    id: "case-meeting",
    badge: "案例 04 · 校园协作教学化改编",
    meta: "校园 AI 会议系统 · 基于开源项目 -ECE-Brain-Meeting 改编",
    title: "帮学校搭建「校园 AI 会议系统」：让班委、社团与教研讨论不再乱成一锅粥",
    summary:
      "面向中学生会、社团招新、班委及教研场景，参考开源项目 -ECE-Brain-Meeting 做中学教学化改编。系统把聊天记录里的讨论归整为“议题结论 + 负责同学 + 截止时间”。配齐工程规范与交接文档后，下一届学弟学妹也能接手维护。",
    takeaway: "把个人零散用 AI，升级为可多人协同、可跨年级传承的规范校园软件。",
    sourceNote: "说明：基于真实开源项目 -ECE-Brain-Meeting 面向中学校园场景教学化呈现",
    linkLabel: "参考开源原型 -ECE-Brain-Meeting",
    linkUrl: "https://github.com/yuntaozhu/-ECE-Brain-Meeting.git",
  },
];

export const CASE_COMPARISON_ROWS = [
  {
    name: "案例 0 · KeyMaster 考试诊断",
    origin: "个人学习与考后错题复盘工具（开源原型 + 学习诊断档案）",
    deliverable: "标准答案确定性判核 + AI 诊断建议 + 二次复测流程与隐私授权开关",
    growth: "不把 AI 建议当学校正式评分，通过二次复测验证知识点是否真正补齐",
  },
  {
    name: "案例 1 · HiMCM #19243",
    origin: "备战国际数模竞赛的学生团队（真实参赛归档）",
    deliverable: "开源仿真仓库 + 25 页全英文参赛论文 19243.pdf",
    growth: "平时攒 WIKI 知识库，人主导《洛书》立意、物理内核与验真",
  },
  {
    name: "案例 2 · AI Novel Studio",
    origin: "零编程基础、热爱写长篇小说的学生（45 份实录）",
    deliverable: "本地优先百万字级长篇创作工作台（380+ 自动测试）",
    growth: "拆成小步积木并锁死白名单，作者永远是主编、守住本地隐私",
  },
  {
    name: "案例 3 · 医疗公司 GEO 系统",
    origin: "观察自家公司真实业务难题的在校学生（真实交付）",
    deliverable: "贴合医疗合规边界的生成式引擎优化系统原型",
    growth: "从真实生活与行业需求出发，设计带人工审核闸门的实用系统",
  },
  {
    name: "案例 4 · 校园 AI 会议系统",
    origin: "基于开源原型 -ECE-Brain-Meeting 面向中学教学化改编",
    deliverable: "服务学生会、社团与教研的统一格式会议协同工具",
    growth: "遵守交接文档与工程约束，做出可跨年级传承维护的校园系统",
  },
  {
    name: "案例 5 · 哲学思辨分析系统",
    origin: "基于在线原型 哲学研究平台 面向文科思辨教学化改编",
    deliverable: "按“界定 → 论点 → 反驳 → 出处”定制的概念分析平台",
    growth: "证明文科与人文爱好者的逻辑梳理力，正是驾驭 AI 造软件的强项",
  },
  {
    name: "案例 6 · AI 壁球教练（体育 + 论文 + CV）",
    origin: "基于真实 AI Studio 训练分析对话与 Buote et al. (2016) 壁球运动学论文",
    deliverable: "YOLO/ByteTrack + 单应性标定 + SQLite + AI 教练归因流水线",
    growth: "自己写 Data Sanity Check 揪出像素/BLOB/超速假象，用领域论文定义个人 AI 教练",
  },
];

export const GRADE_STAGES = [
  {
    stage: "初中阶段（初一 – 初三）",
    goal: "兴趣激发 + 养成“先想后做 + 建知识库 + 查风险”好习惯",
    howToLearn:
      "从 Track 1（M1 / M2 / M9 / M3 / M10）与互动小沙盘（含 Lab 17 预算切片）入手。用周末工作坊或自主学习模式做错题本或班级小助手，再体验 M11 与 M13-Gov（Lab 20 轨迹评审）练习给 AI 挑错。",
    outcomes: [
      "改掉向 AI“瞎许愿”的毛病，看懂前端、接口与数据层常见报错",
      "养成每学一课就存一条经验进个人 WIKI 知识库的复利习惯",
      "攒下 1–2 个能演示的个人真实小作品与可导出过程档案",
    ],
  },
  {
    stage: "高中阶段（高一 – 高三）",
    goal: "学科融合 + 国际赛事 / 研究性学习 / 规范 Agent 作品集",
    howToLearn:
      "完成 14 模块进阶路径并直达 M13-Eng 工程实战结业。把数理化或人文课题写成严谨规格，练熟长程接力（M8）和自动检验。同时掌握带权限与过期剔除的运行时问答（M12 · Lab 18/19）以及受控英文写作。",
    outcomes: [
      "一套可复用于 HiMCM 等数学建模与科创竞赛的双线 WIKI 知识库",
      "具备自动测试、权限隔离与安全护栏的完整软件或 Agent 作品",
      "可直接用于综合评价与课题答辩的规范 Markdown 过程成果档案",
    ],
  },
];

export const PARENT_TRUST_PRINCIPLES = [
  {
    title: "01. 真实记录，不吹虚假成绩",
    detail:
      "HiMCM #19243、AI Novel Studio 与医疗公司 GEO 系统均源自真实参赛仓与交付实录。校园 AI 会议系统与哲学思辨分析系统均由对应原型（-ECE-Brain-Meeting 与哲学研究平台）改编而来，绝不虚构获奖名次。",
  },
  {
    title: "02. 培养“控制 AI 的人”，绝不是教抄作业",
    detail: `坚持“先独立思考排查、再看参考解析”、“禁止 AI 编造实验数据”、“高敏感内容必须人工核验”。同时明确 M13-Gov 边界：${M13_GOV_SIMULATION_DISCLAIMER}`,
  },
  {
    title: "03. 重视数字安全与隐私意识",
    detail:
      "未登录仅开放第 1 站（M1）试学并暂存于本地浏览器。登录后进度与笔记同步至服务端数据库（Cloud SQL PostgreSQL），密钥与评分严格留在服务端。沙盘专练不写死密码，也不泄露他人隐私与过期文档。",
  },
  {
    title: "04. 合规使用软件工具",
    detail:
      "课程只教授科学、合规的工程方法与公开工具规则。绝不涉及绕过官方账号、校园制度或平台限制的违规做法。",
  },
];

export const TEEN_FAQ_ITEMS: readonly FaqItem[] = [
  {
    q: "这门课会教孩子用 AI 代写作业或代替思考吗？",
    a: "不会。M1 第一关就要求先写结构化需求边界与验收标准。翻车案例采用先自己排查再看解析对比，并禁止让模型编造实验数值或用假测试敷衍。",
  },
  {
    q: "没有编程基础、或者偏爱文史哲的初中/高中生能学会吗？",
    a: "可以。案例二的 AI Novel Studio 由零编程基础学生完成，案例五展示文科思辨逻辑如何直接转化为软件规格。工作台内置先修门禁，偏重产品与人文策划的同学可走通 M13-Gov 无代码产品与治理结业路线。",
  },
  {
    q: "HiMCM 等数模或科创案例能保证获奖或升学加分吗？",
    a: "不作竞赛获奖或升学结果承诺。展示 HiMCM #19243 是为了说明学生如何积累 WIKI 知识库、限定 .cursorrules 并由人把关物理计算内核。",
  },
  {
    q: "支持学校社团课或家庭先免费体验吗？隐私怎么保障？",
    a: "支持。无需登录即可体验 M1 全套 10 个单元及交互沙盘，社团课可选 35–45 分钟/模块的“短讲精要”。登录后数据仅存于服务端数据库，结课后可一键导出 WIKI 与复盘笔记 Markdown 档案供家长和老师查阅。",
  },
];
