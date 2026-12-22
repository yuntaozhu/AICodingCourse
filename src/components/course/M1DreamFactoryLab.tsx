import { useState } from "react";
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  FolderTree,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Terminal,
} from "lucide-react";

interface M1DreamFactoryLabProps {
  onSaveSnapshotToVault?: (summaryMarkdown: string, title: string) => void;
}

type LabTabId = "theater" | "self-heal" | "compare15";
type CaseId = "boardroom" | "interactive-lab" | "local-memory";
type CompareGroup = "all" | "hand" | "eye" | "brain" | "shield";

interface FutureCaseSpec {
  id: CaseId;
  badge: string;
  title: string;
  tagline: string;
  pastTeam: string;
  webLimit: string;
  futureMeaning: string;
  fileTree: string[];
  prompts: { step: string; text: string }[];
  healScenario: {
    newRequirement: string;
    redErrorLog: string[];
    aiFixAction: string;
    greenLog: string[];
  };
}

const FUTURE_CASES: FutureCaseSpec[] = [
  {
    id: "boardroom",
    badge: "案例 01 · 决策与博弈",
    title: "《会争辩的“私人虚拟董事会”》",
    tagline: "5 位立场相反的 AI 董事隔离状态多轮激辩，输出量化风险雷达并长期追踪决策胜率",
    pastTeam: "过去需 5 人跨学科团队 × 2 个月（多角色编排 + 检索 + 前端雷达图 + 数据库 + 测试）",
    webLimit:
      "网页聊天框是“单线程顺从式对话”，你说什么它顺着夸什么；多个角色混在一条对话里极易串台，也无法直读本地成套方案并存进 SQLite 复盘。",
    futureMeaning: "个人智囊软件化：每个人电脑里都能运行一套专挑硬伤的私人决策沙盘。",
    fileTree: [
      "virtual-boardroom/",
      "├── docs/               # 你的本地商业方案、预算表与合同",
      "├── agents/             # 5 位董事独立角色规则与记忆隔离",
      "├── server/             # 多轮辩论状态机与财务边界校验接口",
      "├── data/decisions.db   # 本地 SQLite 历史决策与胜率复盘库",
      "├── frontend/           # 辩论时间轴与 5 维风险雷达图",
      "└── tests/              # 防角色串台与风险评分越界自动化测试",
    ],
    prompts: [
      {
        step: "第 1 步 · 隔离角色并读本地资料",
        text: "读取 docs/ 里的方案和预算表，设 5 个彼此隔离的角色（投资人、法务、竞品 CEO、挑剔客户、财务审计）依次挑刺，绝不互相迎合。",
      },
      {
        step: "第 2 步 · 建多文件看板与本地库",
        text: "搭一个本地网页展示 5 位董事的争辩时间轴和风险雷达图，把每次结论与前提写进 data/decisions.db，重启电脑数据不能丢。",
      },
      {
        step: "第 3 步 · 加硬约束并跑测试修错",
        text: "加一条规则：任何董事发言必须引用 docs/ 里的原文依据，否则判定无效；同步写自动化测试跑通全绿再告诉我。",
      },
    ],
    healScenario: {
      newRequirement: "追加约束：禁止 5 位董事引用未在 docs/ 中出现过的虚构预算数字，且角色观点不能串台。",
      redErrorLog: [
        "FAIL tests/boardroom.test.ts",
        "× 检测到「财务审计」引用了未在 docs/budget.csv 出现的虚构金额 ¥850,000",
        "× 角色状态隔离校验失败：Round 2 上下文混入了 Round 1 投资人发言",
      ],
      aiFixAction:
        "Antigravity 读取终端报错 → 修改 agents/contextGuard.ts 为每位董事注入独立历史切片 → 在 server/citationCheck.ts 补充原文数字校验 → 重跑测试。",
      greenLog: [
        "PASS tests/boardroom.test.ts (6/6 passed)",
        "✓ 5 位董事上下文隔离通过 · 0 虚构数字",
        "✓ SQLite 决策记录持久化写入成功",
      ],
    },
  },
  {
    id: "interactive-lab",
    badge: "案例 02 · 学习与仿真",
    title: "《把枯燥资料变成“可玩的交互实验室”》",
    tagline: "把厚教材 PDF 或论文变成可拖动参数滑块、亲眼看规律动态变化的私人仿真实验台",
    pastTeam: "过去需 6 人互动科普团队 × 2.5 个月（图形动效 + 公式建模 + 多模态解析 + 数据库 + QA）",
    webLimit:
      "网页聊天框只能吐出静态文字总结，或者画一个公式算错、刷新就丢的一次性网页；它无法解析本地大体积课程视频，也没有单元测试拦截假公式。",
    futureMeaning: "按需生成软件（Software on Demand）：遇到任何难懂知识，现场造一座可把玩的实验室。",
    fileTree: [
      "concept-lab-studio/",
      "├── materials/          # 本地教材 PDF、论文与课程录屏切片",
      "├── engine/             # 确定性物理/数学公式计算模块",
      "├── frontend/           # 参数滑块、实时曲线与动态仿真画布",
      "├── data/mastery.db     # 本地 SQLite 学习掌握度与错题档案",
      "└── tests/              # 公式边界与物理合理性自动化测试",
    ],
    prompts: [
      {
        step: "第 1 步 · 提取资料里的可调模型",
        text: "扫描 materials/ 里的教材 PDF，提取核心公式和 3 个最关键的可调参数，把公式写成独立计算模块并附带单位说明。",
      },
      {
        step: "第 2 步 · 生成可拖拽交互实验台",
        text: "做一个本地交互网页，拖动滑块时实时重绘曲线变化，并把每次实验后的薄弱知识点存进 data/mastery.db。",
      },
      {
        step: "第 3 步 · 加边界防错测试并自修",
        text: "加上极限压力测试：输入极端参数时速度不能算成负数、概率总和必须等于 1，跑通全部测试后再交给我。",
      },
    ],
    healScenario: {
      newRequirement: "追加约束：阻力系数拉到最大值时，仿真速度不能出现负数，所有计算必须通过边界测试。",
      redErrorLog: [
        "FAIL tests/physicsBounds.test.ts",
        "× 当阻力系数 = 0.95 时，computeVelocity() 返回 -12.4 m/s（违反非负约束）",
        "× 图表渲染模块未处理速度归零后的停滞状态",
      ],
      aiFixAction:
        "Antigravity 读取报错位置 → 修改 engine/kinematics.ts 增加速度截断与状态判定 → 同步更新 frontend/SimCanvas.tsx → 重跑测试。",
      greenLog: [
        "PASS tests/physicsBounds.test.ts (8/8 passed)",
        "✓ 100 组极端参数扫描通过 · 速度严格 ≥ 0",
        "✓ 交互实验台渲染与学习档案写入正常",
      ],
    },
  },
  {
    id: "local-memory",
    badge: "案例 03 · 记忆与分身",
    title: "《真正懂你的“本地个人记忆与数字分身”》",
    tagline: "几千张截图、白板照片、语音备忘录与笔记不出本机，自动建起支持原图溯源的时空时间轴",
    pastTeam: "过去需 6 人多模态检索团队 × 2 个月（OCR/语音转写 + 混合检索 + 时空前端 + 隐私库 + 测试）",
    webLimit:
      "你不可能把几千张私人照片、语音和工作档案全上传到公共网页聊天框；网页端没有本地磁盘持续索引权限，聊完关掉窗口就会遗忘。",
    futureMeaning: "个人记忆主权（Local-First 数字分身）：数据 100% 留在自己硬盘，陪你积累十年。",
    fileTree: [
      "personal-memory-twin/",
      "├── raw_vault/          # 手机截图、白板照片、语音与 PDF 原件",
      "├── pipeline/           # 增量扫描、OCR 提取与语音转写脚本",
      "├── data/memory.db      # 本地 SQLite 全文与时空索引数据库",
      "├── frontend/           # 按时间轴/主题查看并直接定位原图",
      "└── tests/              # 隐私零外传与原文出处必达校验",
    ],
    prompts: [
      {
        step: "第 1 步 · 本机增量扫描建索引",
        text: "只读扫描 raw_vault/ 里的图片、PDF 和笔记，提取文字与拍摄时间写进 data/memory.db，绝不修改或上传原始文件。",
      },
      {
        step: "第 2 步 · 搭起时空时间轴检索台",
        text: "建一个本地网页，输入模糊记忆关键词就能按时间轴列出匹配记录，点开直接显示原始截图和笔记原文。",
      },
      {
        step: "第 3 步 · 加隐私与出处测试守卫",
        text: "加上两项测试：断网环境下检索必须正常返回结果，且每条回答都必须附带可点击的本地原文件路径。",
      },
    ],
    healScenario: {
      newRequirement: "追加约束：断网可查，且任何检索摘要必须附带本地原图或原文档路径，不允许无出处回答。",
      redErrorLog: [
        "FAIL tests/citationSource.test.ts",
        "× 搜索「杭州会议白板」返回了摘要，但 sourcePath 字段为空",
        "× 检测到未处理带中文空格的文件路径转义",
      ],
      aiFixAction:
        "Antigravity 读取测试堆栈 → 修复 pipeline/indexer.ts 路径编码与字段映射 → 补充空出处拦截逻辑 → 重跑全绿。",
      greenLog: [
        "PASS tests/citationSource.test.ts (5/5 passed)",
        "✓ 断网本地检索 100% 命中 · 每条结果附带原图路径",
        "✓ 原始文件 0 修改 · 数据完全保留在本地硬盘",
      ],
    },
  },
];

const COMPARE_15_ROWS: {
  id: number;
  group: Exclude<CompareGroup, "all">;
  groupLabel: string;
  dimension: string;
  webChat: string;
  antigravity: string;
}[] = [
  { id: 1, group: "hand", groupLabel: "手：操控本机", dimension: "工作现场与分工", webChat: "一次性云端问答窗，人当复制粘贴工和人工测试员", antigravity: "AI 住进本地项目目录，自主看树、改码、跑命令" },
  { id: 2, group: "hand", groupLabel: "手：操控本机", dimension: "本地磁盘读写", webChat: "碰不到真实硬盘目录，只能单文件上传临时沙盒", antigravity: "直接读写本地视频、资料库与项目目录，支持预览撤销" },
  { id: 3, group: "hand", groupLabel: "手：操控本机", dimension: "本机工具与算力", webChat: "云端沙盒库受限，调不动本机视觉、音视频与编译工具", antigravity: "直接调用本机命令行、计算库、渲染管线与软硬件" },
  { id: 4, group: "hand", groupLabel: "手：操控本机", dimension: "后台长任务执行", webChat: "关闭网页即断线，跑不了长耗时解析或定时巡检", antigravity: "支持后台批处理、工作流与本地定时任务，跑完主动通知" },
  { id: 5, group: "eye", groupLabel: "眼：真实感知", dimension: "真实浏览器接管", webChat: "Deep Research 仅搜公开网页，进不去登录态与动态页", antigravity: "驱动真实 Chrome 登录态浏览、翻页提取并截图核验" },
  { id: 6, group: "eye", groupLabel: "眼：真实感知", dimension: "私有系统直连（MCP）", webChat: "仅限少量网页内置插件，接不上本地笔记或私有库", antigravity: "标准 MCP 与本地脚本直连个人知识库、数据库与接口" },
  { id: 7, group: "brain", groupLabel: "脑：复杂工程", dimension: "软件结构与规模", webChat: "Canvas 是单文件孤岛，超过几百行混在一起极易失控", antigravity: "多文件分层工程（前端、后端、算法、配置、测试各司其职）" },
  { id: 8, group: "brain", groupLabel: "脑：复杂工程", dimension: "数据持久化能力", webChat: "网页预览刷新或换会话，录入的数据就归零", antigravity: "连接本地 SQLite / 文件库持久化存储，重启电脑数据仍在" },
  { id: 9, group: "brain", groupLabel: "脑：复杂工程", dimension: "长期规矩防失忆", webChat: "换个窗口约定清零，每轮都要重复口头叮嘱", antigravity: "规则文件与技能说明书长期生效，换天换模型依然遵守" },
  { id: 10, group: "brain", groupLabel: "脑：复杂工程", dimension: "多智能体分工", webChat: "所有角色挤在单线程对话里，越聊越迎合、越糊涂", antigravity: "派生独立子智能体分角色辩论、编码与验收，上下文干净" },
  { id: 11, group: "shield", groupLabel: "盾：工程验收", dimension: "连续改需求防崩", webChat: "连续加两三个功能就把旧页面改坏，顾此失彼", antigravity: "跨文件同步修改，并用自动化测试兜底保护旧功能不崩" },
  { id: 12, group: "shield", groupLabel: "盾：工程验收", dimension: "报错自愈机制", webChat: "运行报错要人截图或贴日志回去让 AI 猜原因", antigravity: "自己读终端报错堆栈，定位源码修改并重跑直到绿灯" },
  { id: 13, group: "shield", groupLabel: "盾：工程验收", dimension: "真假检验标准", webChat: "靠 AI 嘴上说“没问题”（公式算错、乱找出处照样放行）", antigravity: "靠编译器、边界测试、原文出处核验与真实运行结果说话" },
  { id: 14, group: "shield", groupLabel: "盾：工程验收", dimension: "版本控制与回退", webChat: "改乱后只能翻聊天记录人工找旧代码", antigravity: "Git 版本快照与逐行差异对比，改坏一秒回退到正常版本" },
  { id: 15, group: "shield", groupLabel: "盾：工程验收", dimension: "隐私与资产归属", webChat: "私有文档与资料必须上云，产出留在零散聊天记录里", antigravity: "数据留本机，每次开发都积累成可运行、可打包的私有软件" },
];

export default function M1DreamFactoryLab({
  onSaveSnapshotToVault,
}: M1DreamFactoryLabProps) {
  const [activeTab, setActiveTab] = useState<LabTabId>("theater");
  const [selectedCaseId, setSelectedCaseId] = useState<CaseId>("boardroom");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [healStage, setHealStage] = useState<"idle" | "red" | "green">("idle");
  const [compareGroup, setCompareGroup] = useState<CompareGroup>("all");

  const activeCase =
    FUTURE_CASES.find((item) => item.id === selectedCaseId) ?? FUTURE_CASES[0];

  const filteredRows =
    compareGroup === "all"
      ? COMPARE_15_ROWS
      : COMPARE_15_ROWS.filter((row) => row.group === compareGroup);

  const handleCopyPrompt = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleSaveToVault = () => {
    if (!onSaveSnapshotToVault) return;
    const markdown = [
      `## ${activeCase.title} 启动包`,
      `- 过去成本：${activeCase.pastTeam}`,
      `- 网页版边界：${activeCase.webLimit}`,
      "",
      "### 3 句启动指令",
      ...activeCase.prompts.map((p, idx) => `${idx + 1}. **${p.step}**：${p.text}`),
    ].join("\n");
    onSaveSnapshotToVault(markdown, `M1 未来软件启动包 · ${activeCase.title}`);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>M1 个人软件梦工厂体验台 · 一个人就是一支软件团队</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold mt-1">
            挑一个过去需要 5–6 人团队才能做的软件，看 Antigravity 怎么一人跑通
          </h3>
        </div>
        {onSaveSnapshotToVault && (
          <button
            type="button"
            onClick={handleSaveToVault}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>保存当前启动包到知识库</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="px-4 sm:px-5 pt-3 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-2">
        {[
          { id: "theater" as const, label: "1. 3 大未来软件剧场" },
          { id: "self-heal" as const, label: "2. 现场自愈高光模拟" },
          { id: "compare15" as const, label: "3. 手眼脑盾 15 项对比" },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-t-lg border-b-2 transition-colors cursor-pointer ${
                active
                  ? "border-sky-600 text-sky-700 bg-white"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5">
        {/* Case selector shared by Tab 1 & Tab 2 */}
        {activeTab !== "compare15" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
            {FUTURE_CASES.map((item) => {
              const selected = item.id === selectedCaseId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedCaseId(item.id);
                    setHealStage("idle");
                  }}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? "border-sky-500 bg-sky-50/70 ring-1 ring-sky-200"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-[11px] font-mono text-sky-700">{item.badge}</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{item.title}</div>
                  <div className="text-xs text-slate-600 mt-1 line-clamp-2">{item.tagline}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* Tab 1: Theater */}
        {activeTab === "theater" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3">
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200">
                <div className="text-[11px] font-semibold text-amber-800">过去需要团队</div>
                <p className="text-xs text-amber-950 mt-1 leading-relaxed">
                  {activeCase.pastTeam}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200">
                <div className="text-[11px] font-semibold text-rose-800">
                  为什么 gemini.google.com/app / 豆包做不到
                </div>
                <p className="text-xs text-rose-950 mt-1 leading-relaxed">
                  {activeCase.webLimit}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 text-slate-100">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-cyan-300 mb-2">
                  <FolderTree className="w-3.5 h-3.5" />
                  <span>Antigravity 产出多文件工程结构</span>
                </div>
                <pre className="text-[11px] font-mono leading-relaxed text-slate-200 overflow-x-auto">
                  {activeCase.fileTree.join("\n")}
                </pre>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <div className="text-[11px] font-semibold text-emerald-800">
                  代表的未来个人软件形态
                </div>
                <p className="text-xs text-emerald-950 mt-1">{activeCase.futureMeaning}</p>
              </div>
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-800">
                  3 句大白话启动指令（复制到 Antigravity 直接开工）
                </div>
                {activeCase.prompts.map((prompt, idx) => {
                  const key = `${activeCase.id}-${idx}`;
                  const copied = copiedKey === key;
                  return (
                    <div
                      key={key}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-[11px] font-semibold text-sky-700">
                          {prompt.step}
                        </div>
                        <p className="text-xs text-slate-800 leading-relaxed">{prompt.text}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(key, prompt.text)}
                        className="shrink-0 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>复制</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Self-Heal Simulation */}
        {activeTab === "self-heal" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  高光演示：{activeCase.title}
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {activeCase.healScenario.newRequirement}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {healStage === "idle" && (
                  <button
                    type="button"
                    onClick={() => setHealStage("red")}
                    className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>1. 追加新需求并跑测试</span>
                  </button>
                )}
                {healStage === "red" && (
                  <button
                    type="button"
                    onClick={() => setHealStage("green")}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>2. 看 Antigravity 自己读日志修绿</span>
                  </button>
                )}
                {healStage !== "idle" && (
                  <button
                    type="button"
                    onClick={() => setHealStage("idle")}
                    className="px-3 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重置</span>
                  </button>
                )}
              </div>
            </div>

            {healStage === "idle" && (
              <div className="p-4 rounded-xl border border-dashed border-slate-300 text-xs text-slate-600 text-center">
                点击右上角「1. 追加新需求并跑测试」，故意触发一次边界报错，体验为什么不再需要人肉截图贴报错。
              </div>
            )}

            {healStage !== "idle" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-rose-500/40 text-slate-100 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                    <ShieldAlert className="w-4 h-4" />
                    <span>第 1 轮终端输出：自动化测试拦截异常（红灯）</span>
                  </div>
                  <pre className="text-[11px] font-mono text-rose-200 whitespace-pre-wrap leading-relaxed">
                    {activeCase.healScenario.redErrorLog.join("\n")}
                  </pre>
                </div>

                {healStage === "green" ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/40 text-slate-100 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>第 2 轮自愈完成：跨文件修复并重跑全绿（绿灯）</span>
                    </div>
                    <p className="text-[11px] text-cyan-300 leading-relaxed">
                      {activeCase.healScenario.aiFixAction}
                    </p>
                    <pre className="text-[11px] font-mono text-emerald-200 whitespace-pre-wrap leading-relaxed">
                      {activeCase.healScenario.greenLog.join("\n")}
                    </pre>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-xs text-amber-900 flex items-center">
                    如果是网页聊天框，现在你要截图或复制左边红字贴回对话框；点击上方绿色按钮，看 Antigravity 自己读日志修复。
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: 15-Dimension Comparison */}
        {activeTab === "compare15" && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all" as const, label: "全部 15 项" },
                { id: "hand" as const, label: "手：操控本机 (4)" },
                { id: "eye" as const, label: "眼：真实感知 (2)" },
                { id: "brain" as const, label: "脑：复杂工程 (4)" },
                { id: "shield" as const, label: "盾：工程验收 (5)" },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setCompareGroup(btn.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                    compareGroup === btn.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold w-10">#</th>
                    <th className="py-2.5 px-3 font-semibold w-36">能力维度</th>
                    <th className="py-2.5 px-3 font-semibold">gemini.google.com/app / 豆包</th>
                    <th className="py-2.5 px-3 font-semibold text-sky-800">Antigravity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono text-slate-400">{row.id}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        <div>{row.dimension}</div>
                        <div className="text-[10px] font-normal text-slate-500">
                          {row.groupLabel}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{row.webChat}</td>
                      <td className="py-2.5 px-3 text-slate-900 font-medium">{row.antigravity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
