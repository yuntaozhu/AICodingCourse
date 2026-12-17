/**
 * Coding Everything 模块内容验收清单与 LoopStudio 文案模板。
 * 新建/加厚页对照此清单；不锁思考路径，只锁边界与验收。
 */

export const HANDOFF_GATES = [
  { id: "intent", label: "① 意图与权限", short: "结构化输入、权限与费用上限" },
  { id: "verify", label: "② 反馈与验真", short: "独立脚本查错，不靠肉眼兜底" },
  { id: "decide", label: "③ 决策与审批", short: "高风险动作前强制人拍板" },
  { id: "trace", label: "④ 追踪与理解", short: "输入/版本/中间结果可回放" },
] as const;

export type HandoffGateId = (typeof HANDOFF_GATES)[number]["id"];

export interface ModuleContentChecklist {
  /** 人必须拍板（判断主权） */
  humanMustDecide: string[];
  /** 可跑验真命令（禁止「功能正常」） */
  verifyCommands: string[];
  /** 本模块主攻交接闸 */
  primaryGates: HandoffGateId[];
  /** 写回第二外脑的文件名 */
  kbFilename: string;
  /** 明确不锁思考路径 */
  thinkingPathUnlocked: true;
  /** Capstone/治理诚实边界（可选） */
  honestyBoundary?: string;
}

export const CHECKLIST_NOTES_FOOTER =
  "Coding Everything：只锁边界与验收，不锁思考路径；人守判断主权，命令验真，产物写回外脑。";

/** 生成 notes 尾句，标明闸门与验真。 */
export function philosophyNotes(opts: {
  gates: HandoffGateId[];
  verifyHint: string;
  humanDecide?: string;
}): string {
  const gateLabels = opts.gates
    .map((g) => HANDOFF_GATES.find((x) => x.id === g)?.label ?? g)
    .join(" · ");
  const decide = opts.humanDecide ? ` 人拍板：${opts.humanDecide}。` : "";
  return `${CHECKLIST_NOTES_FOOTER} 本页闸门：${gateLabels}。验真：${opts.verifyHint}。${decide}`;
}

/** LoopStudio DoD 通用：冷却后脱 AI 口述 */
export const COOLDOWN_DOD = {
  id: "ce-cooldown-retest",
  label: "冷却后脱 AI：60 秒口述本模块边界与可跑验真命令",
  verifyHint: "合上提示词仍能说清人不可委派项与至少一条 exit-code 命令",
} as const;
