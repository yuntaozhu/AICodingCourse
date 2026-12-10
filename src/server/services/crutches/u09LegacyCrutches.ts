/**
 * 拐杖层（Crutches · 快变量）：U09 拆弹包 A 预置历史遗留拐杖模块
 * 铁律：每一条拐杖必须在顶部写明失效触发条件（Removal Condition），便于模型升级时一键关闭并放上测功机复测。
 */

export interface LegacyCrutchDescriptor {
  id: "forced_5step_chain" | "scare_prompt_300" | "fragile_regex_12";
  label: string;
  removalCondition: string;
  addedLatencyMs: number;
  addedCostMultiplier: number;
  /** 新一代推理模型开启此拐杖时可能引发的过度思考/误拦截率 */
  overthinkingDriftRisk: number;
}

// Removal Condition: 当底层模型支持原生多步规划且单次结构化输出 JSON 通过率 >= 92% 时，立即拆除 5 步串行强拆链。
export const CRUTCH_FORCED_5STEP_CHAIN: LegacyCrutchDescriptor = {
  id: "forced_5step_chain",
  label: "5 步串行强拆链（旧弱模型拆步胶水）",
  removalCondition:
    "当新推理模型原生规划即可满足结构契约（30 条测功机通过率不降）时立即删除。",
  addedLatencyMs: 1450,
  addedCostMultiplier: 2.1,
  overthinkingDriftRisk: 0.14,
};

// Removal Condition: 当系统改用底盘层 Zod 强类型校验与缺失字段报错回灌后，删除 300 字恐吓式防漏提示词。
export const CRUTCH_SCARE_PROMPT_300: LegacyCrutchDescriptor = {
  id: "scare_prompt_300",
  label: "300 字恐吓式防漏提示词（严禁漏行/否则惩罚）",
  removalCondition:
    "底盘层已启用 Schema 强校验后，恐吓词只会诱导新模型保守拒答或冗长自检，复测持平即删。",
  addedLatencyMs: 680,
  addedCostMultiplier: 1.35,
  overthinkingDriftRisk: 0.1,
};

// Removal Condition: 当模型支持结构化 JSON 输出模式并由底盘 Zod 校验时，拆除 12 条脆弱正则兜底脚本。
export const CRUTCH_FRAGILE_REGEX_12: LegacyCrutchDescriptor = {
  id: "fragile_regex_12",
  label: "12 条脆弱正则格式兜底补丁",
  removalCondition:
    "原生 JSON Schema 输出稳定后，旧正则会误截断嵌套引号与多语种日期，复测通过率上升即删。",
  addedLatencyMs: 190,
  addedCostMultiplier: 1.05,
  overthinkingDriftRisk: 0.12,
};

export const U09_PACK_A_CRUTCHES: LegacyCrutchDescriptor[] = [
  CRUTCH_FORCED_5STEP_CHAIN,
  CRUTCH_SCARE_PROMPT_300,
  CRUTCH_FRAGILE_REGEX_12,
];
