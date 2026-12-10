import { z } from "zod";

export const TrackIdSchema = z.enum([
  "track_01_youth_stem",
  "track_02_expert_creator",
  "track_03_pro_enterprise",
]);

export type ProductTrackId = z.infer<typeof TrackIdSchema>;

export const DisplayModuleSchema = z.object({
  displayCode: z.string().min(1),
  title: z.string().min(2),
  summary: z.string().min(4),
  /** 映射到现有平台模块 ID，用于从工作台直接进入对应单元或沙盘 */
  mappedModuleIds: z.array(z.string()).min(1),
  /** 仅限内部教研与服务端路由关联使用；Track 01/02 对外序列化时必须剥离 */
  internalMotherUnits: z.array(z.string()).optional(),
  lockedFlagshipCases: z.array(z.string()).min(1).max(3),
  crutchDefinition: z.string().min(4),
});

export type DisplayModule = z.infer<typeof DisplayModuleSchema>;

export const TrackAssessmentRuleSchema = z.object({
  processArtifactTitle: z.string().min(2),
  processArtifactSummary: z.string().min(4),
  inClassGateTitle: z.string().min(2),
  inClassGateSummary: z.string().min(4),
  delayedGateTitle: z.string().min(2),
  delayedGateSummary: z.string().min(4),
});

export const TrackSyllabusContractSchema = z.object({
  trackId: TrackIdSchema,
  publicDisplayName: z.string().min(2),
  shortLabel: z.string().min(2),
  audienceSummary: z.string().min(4),
  tagline: z.string().min(4),
  deliveryCadence: z.string().min(2),
  crutchSummary: z.string().min(4),
  /** 构建期与 CI 术语泄漏校验黑名单 */
  forbiddenPublicTerms: z.array(z.string()),
  /** 公开前端允许展示的既有模块 ID 白名单 */
  allowedWorkspaceModuleIds: z.array(z.string()).min(1),
  assessment: TrackAssessmentRuleSchema,
  modules: z.array(DisplayModuleSchema).min(4),
});

export type TrackSyllabusContract = z.infer<typeof TrackSyllabusContractSchema>;

export const AssessmentGateStatusSchema = z.object({
  learnerId: z.string().min(1),
  trackId: TrackIdSchema,
  processArtifactSubmitted: z.boolean(),
  processArtifactUrl: z.string().url().optional(),
  inClassGatePassed: z.boolean(),
  delayedMasteryPassed: z.boolean(),
  certificationState: z.enum(["pending", "provisional_in_class", "steady_mastery"]),
});

export type AssessmentGateStatus = z.infer<typeof AssessmentGateStatusSchema>;

export const EIGHT_CONTROL_LEVERS = [
  {
    group: "single" as const,
    groupLabel: "单次调用三控",
    index: "01",
    code: "U01",
    title: "定义数据结构",
    target: "管住输出格式",
    detail: "规定字段类型、枚举与嵌套，让表格、程序或人眼每次都能拿到稳定结构。",
  },
  {
    group: "single" as const,
    groupLabel: "单次调用三控",
    index: "02",
    code: "U02",
    title: "编写校验脚本",
    target: "管住输出真假",
    detail: "运行数值边界、物理常识与出处核对。模型越强，错误越隐蔽，越需要硬标尺抓假。",
  },
  {
    group: "single" as const,
    groupLabel: "单次调用三控",
    index: "03",
    code: "U03",
    title: "管理上下文与状态",
    target: "管住信息信噪比",
    detail: "主动裁剪无关历史，把外部文件与读写分层。窗口再大，塞满杂讯也会稀释判断。",
  },
  {
    group: "continuous" as const,
    groupLabel: "持续协同五控",
    index: "04",
    code: "U04",
    title: "工具封装与权限隔离",
    target: "管住行动半径",
    detail: "读写接口分离、路径白名单、写前默认预演。模型能动手干活后，做错事比说错话更危险。",
  },
  {
    group: "continuous" as const,
    groupLabel: "持续协同五控",
    index: "05",
    code: "U05",
    title: "批量执行与对照实验",
    target: "对抗概率波动",
    detail: "用同批真实样本连跑或横切对比多模型，直接看通过率分布，告别单次抽卡错觉。",
  },
  {
    group: "continuous" as const,
    groupLabel: "持续协同五控",
    index: "06",
    code: "U06",
    title: "分级路由与硬熔断",
    target: "管住开销与失控",
    detail: "规则与轻模型处理八成确定性任务，强模型只守高难研判，写死重试、超时与费用上限。",
  },
  {
    group: "continuous" as const,
    groupLabel: "持续协同五控",
    index: "07",
    code: "U07",
    title: "留痕与版本锁定",
    target: "可溯源重放",
    detail: "自动记录输入快照、指令、模型版本与原始返回，云端模型暗自改动时可按原样重放排查。",
  },
  {
    group: "continuous" as const,
    groupLabel: "持续协同五控",
    index: "08",
    code: "U08",
    title: "人机介入断点",
    target: "守住最终拍板权",
    detail: "在发送、落盘或高风险决策前自动挂起展示差异，人审阅后点击确认，其余交机器完成。",
  },
] as const;

// 通用学术词黑名单由构建期门禁 scripts/check-copy.mjs 独立校验，严禁将禁用原词打入前端产物
const COMMON_FORBIDDEN_TERMS: string[] = [];

const RAW_PRODUCT_TRACKS: Record<ProductTrackId, TrackSyllabusContract> = {
  track_01_youth_stem: {
    trackId: "track_01_youth_stem",
    publicDisplayName: "青少年数理探究线",
    shortLabel: "青少年数理线",
    audienceSummary: "初高中学生、数理建模与科创探索者",
    tagline: "先自己猜个底，再拿代码当镜子检验 AI",
    deliveryCadence: "5 次标准学期工作坊（60–75 分钟/次）或周末两天集中营",
    crutchSummary: "课堂上的解题提示线索、公式提醒卡与交互辅助线",
    forbiddenPublicTerms: [
      ...COMMON_FORBIDDEN_TERMS,
      "ACL",
      "分级路由",
      "沙箱回滚",
      "U06",
      "U07",
      "U08",
      "U09",
    ],
    allowedWorkspaceModuleIds: ["m1", "m2", "m3", "m5", "m10"],
    assessment: {
      processArtifactTitle: "《AI 学科幻觉抓包与原理验证本》",
      processArtifactSummary:
        "记录至少 3 次亲手抓出的 AI 物理或数学错解、原因分析，以及用脚本或调参完成的边界修复证据。",
      inClassGateTitle: "脱 AI 60 秒口述与纸笔临界验算",
      inClassGateSummary:
        "合上电脑与 AI 工具，60 秒内用大白话讲透核心学科原理，并在白纸上手算验证至少两组关键临界值。",
      delayedGateTitle: "3–7 天后撤去提示独立验真",
      delayedGateSummary:
        "冷却 3–7 天后撤掉课堂提示与辅助线，现场完成一道同构新情景题的建模与真假校验。",
    },
    modules: [
      {
        displayCode: "导学",
        title: "先猜后验，不当 AI 的抄写员",
        summary:
          "先凭直觉写出预测与信心分，再通过物理交互实验、斜面受力审图与角色反转反教 AI 破除轻信。",
        mappedModuleIds: ["m1"],
        internalMotherUnits: ["U00"],
        lockedFlagshipCases: ["keymaster"],
        crutchDefinition: "课堂上的解题提示线索、公式提醒卡与交互辅助线",
      },
      {
        displayCode: "模块 1",
        title: "立规矩：定结构与条件契约",
        summary:
          "把题目已知条件、物理单位与公式边界锁进 JSON 卡片，制作可跨学科切换的《赛博理科知识卡牌组》。",
        mappedModuleIds: ["m1", "m10"],
        internalMotherUnits: ["U01"],
        lockedFlagshipCases: ["keymaster"],
        crutchDefinition: "课堂上的解题提示线索、公式提醒卡与交互辅助线",
      },
      {
        displayCode: "模块 2",
        title: "硬验真：用代码抓出 AI 物理与数学错解",
        summary:
          "在汽车刹车截断、月球着陆器与三体引力沙盒中写出硬边界校验脚本，拦住倒车与超光速弹飞幻觉。",
        mappedModuleIds: ["m5", "m3"],
        internalMotherUnits: ["U02"],
        lockedFlagshipCases: ["ai-squash-coach"],
        crutchDefinition: "课堂上的解题提示线索、公式提醒卡与交互辅助线",
      },
      {
        displayCode: "模块 3",
        title: "理外脑：裁剪信息流与结构化知识本",
        summary:
          "按背景知识、核心定理与错题分区整理资料，立下无精确页码出处强制拒答规则，建个人学科图谱。",
        mappedModuleIds: ["m2"],
        internalMotherUnits: ["U03"],
        lockedFlagshipCases: ["himcm", "philosophy-platform"],
        crutchDefinition: "课堂上的解题提示线索、公式提醒卡与交互辅助线",
      },
      {
        displayCode: "模块 4",
        title: "控变量：HiMCM #19243 建模与对照实验",
        summary:
          "设计 4–5 组控制变量实验验证规律稳定性，揪出湿度直角跳变与指标提前饱和两处隐藏错误。",
        mappedModuleIds: ["m5"],
        internalMotherUnits: ["U05"],
        lockedFlagshipCases: ["himcm"],
        crutchDefinition: "课堂上的解题提示线索、公式提醒卡与交互辅助线",
      },
    ],
  },

  track_02_expert_creator: {
    trackId: "track_02_expert_creator",
    publicDisplayName: "非技术专家与创作者线",
    shortLabel: "零代码专家线",
    audienceSummary: "非技术产品经理、业务骨干、运营合规、人文社科研究者与长篇作者",
    tagline: "全程零代码，把行业红线立成 AI 越不过去的护栏",
    deliveryCadence: "5 节标准工作坊（60 分钟/节）或企业非技术团队半天内训",
    crutchSummary: "依赖人工反复试错的黑盒话术套路，以及没有边界约束的口头提示",
    forbiddenPublicTerms: [...COMMON_FORBIDDEN_TERMS, "U06", "U07", "U09"],
    allowedWorkspaceModuleIds: ["m1", "m2", "m11", "m13-gov"],
    assessment: {
      processArtifactTitle: "《业务红线契约与人工断点审查单》",
      processArtifactSummary:
        "基于真实业务或创作项目，划分只读定稿区与建议区，配置至少 2 处强制挂起闸门并附 1 次真实拦截记录。",
      inClassGateTitle: "脱 AI 60 秒业务边界口述与现场排雷",
      inClassGateSummary:
        "脱离 AI 工具，60 秒内讲清系统边界、出处硬锁与审批关口，并在预埋轨迹里人眼揪出 2 处隐蔽越权。",
      delayedGateTitle: "一周后新素材独立配置闸门通关",
      delayedGateSummary:
        "结业一周后面对未见过的新业务素材，独立在零代码工作流里配好边界规则、出处锁与人工确认断点。",
    },
    modules: [
      {
        displayCode: "导学",
        title: "告别求 AI 发挥，学会立住边界与规矩",
        summary:
          "明确人定规则、划禁区、看出处与最终拍板的分工，为手头真实业务画出 3 条绝不允许越过的红线。",
        mappedModuleIds: ["m1"],
        internalMotherUnits: ["U00"],
        lockedFlagshipCases: ["ai-novel-studio", "geo"],
        crutchDefinition: "依赖人工反复试错的黑盒话术套路，以及没有边界约束的口头提示",
      },
      {
        displayCode: "模块 1",
        title: "边界契约：只读定稿区与建议区物理隔离",
        summary:
          "实践 AI Novel Studio 的 Canon vs Proposal 隔离法，用清单表单锁死必填字段与合规禁词。",
        mappedModuleIds: ["m1", "m11"],
        internalMotherUnits: ["U01", "U04"],
        lockedFlagshipCases: ["ai-novel-studio", "geo"],
        crutchDefinition: "依赖人工反复试错的黑盒话术套路，以及没有边界约束的口头提示",
      },
      {
        displayCode: "模块 2",
        title: "高信噪比个人外脑：抽屉记忆与出处硬锁",
        summary:
          "按 INDIGO-MIND 结构剥离杂讯、标记废止旧规矩，立下无精确卷次与原始出处强制拒答的硬规则。",
        mappedModuleIds: ["m2"],
        internalMotherUnits: ["U03"],
        lockedFlagshipCases: ["indigo-mind", "philosophy-platform"],
        crutchDefinition: "依赖人工反复试错的黑盒话术套路，以及没有边界约束的口头提示",
      },
      {
        displayCode: "模块 3",
        title: "人工审批断点：预演清单与高风险挂起闸门",
        summary:
          "对外发送与正式落盘前开启默认预演，展示差异清单并挂起等待人工确认，在模拟轨迹台抓出隐蔽越权。",
        mappedModuleIds: ["m13-gov"],
        internalMotherUnits: ["U08", "U04"],
        lockedFlagshipCases: ["geo", "ai-novel-studio"],
        crutchDefinition: "依赖人工反复试错的黑盒话术套路，以及没有边界约束的口头提示",
      },
      {
        displayCode: "模块 4",
        title: "多方案选优：一键多模型横向对照盲测",
        summary:
          "将同一业务输入一键送给多个模型并排盲测，在开放创作与文案场景里做多路出样与人类专家选优。",
        mappedModuleIds: ["m13-gov", "m11"],
        internalMotherUnits: ["U05"],
        lockedFlagshipCases: ["ai-novel-studio", "geo"],
        crutchDefinition: "依赖人工反复试错的黑盒话术套路，以及没有边界约束的口头提示",
      },
    ],
  },

  track_03_pro_enterprise: {
    trackId: "track_03_pro_enterprise",
    publicDisplayName: "高阶创造者与企业研发线",
    shortLabel: "企业研发线",
    audienceSummary: "视频与数字内容工坊、数据分析与量化研究者、独立开发者及企业研发团队",
    tagline: "15 分钟极速破冰直入生产控制面与模型换代拆弹实战",
    deliveryCadence: "半天研发实战工作坊、4 周团队陪跑试点或企业专项内训",
    crutchSummary: "迁就旧弱模型的冗余拆步、恐吓指令与脆弱兜底正则",
    forbiddenPublicTerms: [...COMMON_FORBIDDEN_TERMS],
    allowedWorkspaceModuleIds: [
      "m1",
      "m2",
      "m3",
      "m4",
      "m5",
      "m6",
      "m7",
      "m8",
      "m9",
      "m11",
      "m12",
      "m13-eng",
    ],
    assessment: {
      processArtifactTitle: "《三层隔离仓库 + 换代拆弹对比报告》",
      processArtifactSummary:
        "交付符合底盘/拐杖/路由三层隔离的自选仓库，附删掉至少一半旧拐杖前后的通过率、P95 延迟与单次成本对比。",
      inClassGateTitle: "脱 AI 60 秒快慢变量切分与熔断手推",
      inClassGateSummary:
        "脱离 AI，60 秒内讲清底盘与拐杖边界，并在白板手推一套合理的重试次数与单次费用熔断阈值算式。",
      delayedGateTitle: "未见真实数据 / 跨模型零退化迁移",
      delayedGateSummary:
        "接入未见过的新业务样本或切换另一家底层大模型跑完测功机回归，核心指标零退化且无越权超预算报错。",
    },
    modules: [
      {
        displayCode: "破冰",
        title: "15 分钟跳过玩具，直定生产控制铁律",
        summary:
          "只锁输入上下文、输出契约、行动边界与验收结果，绝不把大模型的中间思考路径写死进业务代码。",
        mappedModuleIds: ["m1", "m9"],
        internalMotherUnits: ["U00"],
        lockedFlagshipCases: ["coding-video", "quant-control-lab"],
        crutchDefinition: "迁就旧弱模型的冗余拆步、恐吓指令与脆弱兜底正则",
      },
      {
        displayCode: "U01–U03",
        title: "单次调用三控：契约、防作弊校验与状态隔离",
        summary:
          "落地五层资产契约、画质纯度与音画漂移门禁、量化防未来函数核验，以及按需挂载与读写分离。",
        mappedModuleIds: ["m1", "m2", "m5", "m6"],
        internalMotherUnits: ["U01", "U02", "U03"],
        lockedFlagshipCases: ["coding-video", "quant-control-lab"],
        crutchDefinition: "迁就旧弱模型的冗余拆步、恐吓指令与脆弱兜底正则",
      },
      {
        displayCode: "U04–U06",
        title: "持续协同三控：权限沙箱、双半区测功机与分级熔断",
        summary:
          "实施读写接口隔离、30–100 条双半区回归测功机、轻重模型分层路由，以及重试/超时/费用硬熔断。",
        mappedModuleIds: ["m4", "m11", "m12"],
        internalMotherUnits: ["U04", "U05", "U06"],
        lockedFlagshipCases: ["coding-video", "ece-brain"],
        crutchDefinition: "迁就旧弱模型的冗余拆步、恐吓指令与脆弱兜底正则",
      },
      {
        displayCode: "U07–U08",
        title: "溯源留痕、哈希缓存与高风险异步审批",
        summary:
          "结构化留痕版本锁定、基于内容哈希的局部重拍与审片单绑定，及高风险发布前的异步审批状态机。",
        mappedModuleIds: ["m7", "m8", "m13-eng"],
        internalMotherUnits: ["U07", "U08"],
        lockedFlagshipCases: ["coding-video", "ece-brain"],
        crutchDefinition: "迁就旧弱模型的冗余拆步、恐吓指令与脆弱兜底正则",
      },
      {
        displayCode: "U09",
        title: "三层隔离、历史遗留拆弹包 A/B 与失效边界",
        summary:
          "在拆弹包 A（文档提取旧拐杖）与拆弹包 B（单模型一刀切路由）上现场跑通测功机，实测减法红利。",
        mappedModuleIds: ["m12", "m13-eng"],
        internalMotherUnits: ["U09"],
        lockedFlagshipCases: ["coding-video", "quant-control-lab"],
        crutchDefinition: "迁就旧弱模型的冗余拆步、恐吓指令与脆弱兜底正则",
      },
    ],
  },
};

export const PRODUCT_TRACK_LIST: TrackSyllabusContract[] = [
  RAW_PRODUCT_TRACKS.track_01_youth_stem,
  RAW_PRODUCT_TRACKS.track_02_expert_creator,
  RAW_PRODUCT_TRACKS.track_03_pro_enterprise,
].map((track) => TrackSyllabusContractSchema.parse(track));

export function getProductTrackById(trackId: ProductTrackId): TrackSyllabusContract {
  return TrackSyllabusContractSchema.parse(RAW_PRODUCT_TRACKS[trackId]);
}

/**
 * 序列化供公开前端或学员端消费的产品线契约：
 * - Track 01 / Track 02 强制剥离 internalMotherUnits，防止内部跳号与母库代号外泄；
 * - Track 03 保留 U01-U09 编号。
 */
export function serializePublicTrackSyllabus(
  trackId: ProductTrackId,
  options?: { includeInternalMotherUnits?: boolean }
): TrackSyllabusContract {
  const source = getProductTrackById(trackId);
  const keepInternal =
    Boolean(options?.includeInternalMotherUnits) || trackId === "track_03_pro_enterprise";

  return TrackSyllabusContractSchema.parse({
    ...source,
    modules: source.modules.map((mod) => {
      if (keepInternal) return { ...mod };
      const rest = { ...mod };
      delete rest.internalMotherUnits;
      return rest;
    }),
  });
}

export function getAllPublicTrackSyllabi(): TrackSyllabusContract[] {
  return (
    ["track_01_youth_stem", "track_02_expert_creator", "track_03_pro_enterprise"] as const
  ).map((id) => serializePublicTrackSyllabus(id));
}

export function resolveCertificationState(input: {
  processArtifactSubmitted: boolean;
  inClassGatePassed: boolean;
  delayedMasteryPassed: boolean;
}): AssessmentGateStatus["certificationState"] {
  if (
    input.processArtifactSubmitted &&
    input.inClassGatePassed &&
    input.delayedMasteryPassed
  ) {
    return "steady_mastery";
  }
  if (input.inClassGatePassed) {
    return "provisional_in_class";
  }
  return "pending";
}
