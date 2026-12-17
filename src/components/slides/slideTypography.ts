/**
 * Reveal 课件语义字号与版面常量。
 *
 * 设计基准：
 * - M10 审美与效能：单屏核心视觉层级 ≤ 3；数据墨水比；对比度可读
 * - Lab 08 High-Signal Visual：统一 Token = 高信噪比输入，禁止每页自造 text-5xl
 * - Reveal CSS：覆盖 --r-*；密信息栅格用本仓 slide-*，简单横竖排可用官方 r-*
 *
 * 官方 r-* 可用 / 禁用：
 * - 可用：r-hstack / r-vstack + items-* / justify-*；r-stack（叠层+fragment）；
 *         r-stretch（媒体吃剩余高度）；r-frame（轻量强调）
 * - 禁用（内容页）：r-fit-text —— 会撑到最大字号，与密课件冲突
 */

export const slideType = {
  /** 眉题 / 模块标签（~12px） */
  eyebrow: "slide-eyebrow",
  /** 页标题（层级 1，~26px） */
  title: "slide-title",
  /** 区块标题（层级 2，~21px） */
  section: "slide-section",
  /** 卡片标题（层级 2，弱于页标题，~17px） */
  cardTitle: "slide-card-title",
  /** 正文 / 列表（层级 3，16px） */
  body: "slide-body",
  /** 脚注 / 次要信息（~13px） */
  meta: "slide-meta",
  /** 行内或块级代码字阶 */
  code: "slide-code",
} as const;

export const slideLayout = {
  /** 满高内容壳（内部用；section 安全区已由 globals 统一） */
  shell: "slide-shell",
  /** 垂直节奏：标题 → 正文 → 内容 */
  stack: "slide-stack",
  /** 统一卡片容器 */
  card: "slide-card",
  /** 提示块（左边框） */
  callout: "slide-callout",
  calloutWarn: "slide-callout slide-callout-warn",
  calloutGood: "slide-callout slide-callout-good",
  calloutDanger: "slide-callout slide-callout-danger",
  /** 两栏 / 三栏栅格 */
  grid2: "slide-grid-2",
  grid3: "slide-grid-3",
  wideLeft: "slide-grid-2 slide-wide-left",
  wideRight: "slide-grid-2 slide-wide-right",
  col40: "slide-grid-2 slide-col-40",
  col60: "slide-grid-2 slide-col-60",
  /** 正反对比双栏（高度随内容；不抢 flex 剩余空间） */
  compare: "slide-compare",
  /** 正反对比双栏并吃满剩余高度（案例主舞台用） */
  compareFill: "slide-compare slide-compare-fill",
  /** 开篇 / 分节 */
  hero: "slide-hero",
  sectionBreak: "slide-section-break",
} as const;

export type SlideTypeKey = keyof typeof slideType;
export type SlideLayoutKey = keyof typeof slideLayout;
