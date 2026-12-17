import type { FaqItem } from "@/website/shared/ui/FaqAccordion";

export const PHILOSOPHY_PILLARS = [
  {
    index: "01",
    theme: "存在与媒介",
    diagram: "triangle" as const,
    title: "代码不是写软件的手艺，而是人机交互的深层语言",
    lead: "软件工程七十年降低了编程门槛，常规代码写作最先被 AI 取代。划清边界、定好接口、自动测试与权限隔离，反而成了管住大模型的最好工具。",
    highlight: "用代码深层传达意图、控住执行、看清过程，而不是跟 AI 比手速。",
    bullets: [],
  },
  {
    index: "02",
    theme: "边界与秩序",
    diagram: "gates" as const,
    title: "放弃微操黑盒内部，在四个交接面上立住秩序",
    lead: "拆步话术会随模型升级作废，用轻量代码把外部四道交接面固定下来：",
    highlight: "",
    bullets: [
      { label: "① 意图与权限", text: "结构化输入、文件权限与费用上限，代替口头叮嘱。" },
      { label: "② 反馈与验真", text: "独立脚本自动查错并回传精准报错，不靠肉眼逐字挑。" },
      { label: "③ 决策与审批", text: "付款、发送与改定稿前强制挂起，给人看清单拍板。" },
      { label: "④ 追踪与理解", text: "输入、版本与中间结果全留痕，出事直接定位回滚。" },
    ],
  },
  {
    index: "03",
    theme: "透明与主权",
    diagram: "direct" as const,
    title: "拒绝黑盒套黑盒，借 AI Coding 直面大模型",
    lead: "层层封装的第三方工具（如 WorkBuddy）会掩盖出错位置，让人盲猜并攒下“思维欠账”。用 AI Coding 写轻量代码直连模型，全过程清晰可控。",
    highlight: "守住三条底线：动手前先自己猜、用反例戳穿流畅错漏、能亲手改对规则。",
    bullets: [],
  },
  {
    index: "04",
    theme: "时间与复利",
    diagram: "curve" as const,
    title: "工具会褪色，唯有编码后的认知资产穿越周期",
    lead: "提示词套路半年换代，真正留得下的只有个人外脑和验真测试集。模型变强时，还要有敢删旧限制的减法能力。",
    highlight: "按青少年、零代码专家、研发三条线分流。结业看脱 AI 讲清原理与延迟复测过关。",
    bullets: [],
  },
] as const;

export const PERSONA_JOURNEYS = [
  {
    id: "teens",
    accent: "sky" as const,
    badge: "画像 01 · 青少年数理探究",
    who: "中学生与家长",
    pain: "问 AI 看着全懂，一上考场或换新题就卡壳。",
    method: "先纸笔猜临界值，再用轻量脚本亲手抓出 AI 错解。",
    proof: "合上电脑 60 秒讲透原理并手算，冷却后独立做对新题。",
    ctaLabel: "查看青少年路线 (/teens)",
    targetPage: "teens" as const,
  },
  {
    id: "expert",
    accent: "emerald" as const,
    badge: "画像 02 · 零代码边界与外脑",
    who: "非技术专家、业务骨干与创作者",
    pain: "懂业务质感，却总被 AI 偷改定稿或编造出处。",
    method: "全程零代码，定稿物理只读 + 抽屉外脑 + 发送前确认。",
    proof: "脱离 AI 说清红线，揪出隐藏越权并配好审批断点。",
    ctaLabel: "查看零代码专场 (/teams)",
    targetPage: "teams" as const,
  },
  {
    id: "pro",
    accent: "indigo" as const,
    badge: "画像 03 · 生产控制面与换代拆弹",
    who: "内容工坊、数据分析与研发团队",
    pain: "节点图画成蜘蛛网，模型一换代旧提示词反拖后腿。",
    method: "轻量代码直调模型，搭三层隔离并用 30 条测功机做减法。",
    proof: "手推重试与熔断阈值，切换模型或新数据零退化通过。",
    ctaLabel: "查看研发与创作者专场 (/teams)",
    targetPage: "teams" as const,
  },
] as const;

export const CORE_HOME_FAQS: readonly FaqItem[] = [
  {
    q: "非技术背景或零基础也能用 Coding Everything 驾驭 AI 吗？",
    a: "可以。学 Coding 不是转行写软件，而是把业务红线、只读定稿区和审批断点固化成护栏。非技术背景可直接走「非技术专家与创作者线」，全程零代码上手。",
  },
  {
    q: "提交想做的项目后，系统分析和老师确认有什么区别？",
    a: "未登录仅在本地预览，登录后生成的 AI 草案也只对你自己可见。只有你在工作台送审并经老师核定路径与起始规格后，方案才会进入实操区。",
  },
  {
    q: "老师会覆盖我原来的代码或笔记吗？一期支持哪些指导？",
    a: "不会覆盖。老师知识包仅在立项时写入初始规格，后续更新只提示差异。一期开放单轮异步文字点评（每个项目最多保留 2 个待处理请求），按老师时间排期审校。",
  },
  {
    q: "付费会员到期后，我的知识库和项目草案还能带走吗？",
    a: "可以。到期后仅停止未付费模块的更新。你在「我的知识库」里存下的笔记、原文快照和 Markdown/JSON 导出均可随时查看并带走。",
  },
];
