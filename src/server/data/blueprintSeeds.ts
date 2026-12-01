import {
  COURSE_LABS,
  COURSE_MODULES,
  COURSE_RESOURCES,
  type CourseModule,
} from "../../data/courseCurriculum.ts";
import { getPilotGroupForModule } from "../../data/designPatternPilots.ts";
import {
  ARCHETYPE_BY_MODULE_ID,
  PEDAGOGICAL_ARCHETYPE_META,
  type BlueprintPhase,
  type BlueprintPredictionChallenge,
  type BlueprintSourceCitation,
  type LessonBlueprintPayload,
} from "../../data/lessonBlueprints.ts";

function buildCitationsForModule(mod: CourseModule): BlueprintSourceCitation[] {
  const mapped = mod.resourceIds
    .map((id) => COURSE_RESOURCES.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .slice(0, 3)
    .map((res, idx) => ({
      sourceId: res.id,
      title: res.title,
      sectionOrPage: `${mod.code} 对应参考章节 #${idx + 1}`,
      url: res.url,
      claimSummary: `${res.organization}（${res.license}）：支撑 ${mod.title} 核心工程约束与实证标准。`,
    }));

  if (mapped.length > 0) return mapped;

  return [
    {
      sourceId: `curriculum-${mod.id}`,
      title: "Coding Everything 课程工程大纲与实证规范",
      sectionOrPage: `${mod.code} · 教学包主线`,
      url: `/course/${mod.id}`,
      claimSummary: `定义 ${mod.title} 的学习目标、沙盘实践与 Rubric 验收底线。`,
    },
  ];
}

function buildModulePredictionChallenge(mod: CourseModule): BlueprintPredictionChallenge {
  if (mod.id === "m9") {
    return {
      prompt:
        "【M9 V4 先验错误预测】某 Vibe Coding 团队把商品单价和 Gemini API Key 直接写在前端下单组件里调用，上线后测试功能正常。哪项诊断准确指出了最致命的隐患？",
      codeOrScenarioSnippet: `// client/Checkout.tsx
const price = product.discountPrice; // 由前端状态传入
await fetch("/api/orders", { method: "POST", body: JSON.stringify({ sku: "pro", price }) });
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_KEY });`,
      options: [
        "浏览器 DevTools 可任意篡改 price 为 1 分钱，且 VITE_ 前缀密钥会打进公开 JS Bundle",
        "只需要把 fetch 改成 HTTPS 就能彻底防止用户篡改 price 字段",
        "只要用 React 19 状态管理存 price，前端用户就看不到源码和网络请求",
      ],
      answerIndex: 0,
      explanation:
        "客户端传输的一切数据皆可被篡改：金额必须由服务端查价校验，API Key 只能保存在服务端环境变量中经 /api/* 代理调用。",
    };
  }

  if (mod.id === "m11") {
    return {
      prompt:
        "【M11 状态机与责任链错误预测】在 ECE-Brain 会议助手里，团队用 5 个布尔标志（isEnded, isMuted, isGenerating...）控制 AI 是否插话，结果出现会议归档后仍延迟发言的故障。根本原因是什么？",
      codeOrScenarioSnippet: `if (!meeting.isMuted && meeting.hasTranscript) {
  await triggerAiReply(meeting.id); // 未检查 archived/paused 状态与并发幂等锁
}`,
      options: [
        "缺失显式状态迁移表与前置拦截链，异步回调无法识别已进入 archived 终态",
        "因为没有把代码拆成 12 个微服务和工厂类，布尔变量本身永远不能用在后端",
        "只需把提示词写得更礼貌，大模型就会自动判断会议是否已经结束",
      ],
      answerIndex: 0,
      explanation:
        "状态边界必须由显式 State Machine 守卫非法流转，并用责任链把状态校验放在 LLM 调用前；不要等模型自己猜状态。",
    };
  }

  if (mod.id === "m2") {
    return {
      prompt:
        "【M2 上下文降噪预测】学员把整个 4000 行旧仓库、无关日志和 8 张参考图一次性塞进 Cursor 对话，结果模型改坏了无关路由。最有效的一步修正是什么？",
      codeOrScenarioSnippet: `@codebase 帮我修一下登录报错，顺便看下这 15 个文件的所有逻辑。`,
      options: [
        "用上下文切片与白名单精确圈定 2-3 个相关文件，先让 AI 输出复现路径再局部 Diff",
        "继续追加更长的人设提示词，要求 AI 保证绝对不出错",
        "清空所有报错栈信息，只给 AI 一句“帮我修复登录问题”",
      ],
      answerIndex: 0,
      explanation:
        "高信噪比上下文胜过盲目全仓投喂；先定位最小可复现作用域再局部修改，才能降低注意力稀释与无关漂移。",
    };
  }

  if (mod.id === "m12") {
    return {
      prompt:
        "【M12 运行时 ACL 与过期文档预测】某企业知识库 RAG 系统先做向量 Top-K 召回，再在应用层过滤掉无权限或已失效（Tombstone）文档，结果在只召回 3 条时经常返回 0 条或漏出保密摘要。正确架构是什么？",
      codeOrScenarioSnippet: `const hits = await vectorSearch(query, { topK: 3 });
return hits.filter(doc => doc.dept === user.dept && !doc.archived);`,
      options: [
        "必须在检索前实施 ACL Pre-filter 与 Tombstone 过滤，不能事后裁剪 Top-K",
        "把 topK 改成 500 就能彻底解决越权泄露，不用改检索条件",
        "把部门名称写进系统提示词让大模型自己决定哪些资料不能说",
      ],
      answerIndex: 0,
      explanation:
        "权限与失效文档边界属于 Repository/Retrieval 层的硬不变量：先过滤（Pre-filter）再排序，绝不依赖事后裁剪或提示词口头约束。",
    };
  }

  if (mod.id === "m13-eng") {
    return {
      prompt:
        "【M13-Eng 生产交付与个人 AI 教练实证预测】某壁球 AI 教练系统在终端打印出胜方速度 6.46 m/s、峰值 8.88 m/s，数据库里也有表有行，但底层 SQLite 坐标列实际存储为 <BLOB> 且选手 ID 1↔2 交叉翻转。交付评审应如何裁决？",
      codeOrScenarioSnippet: `SELECT typeof(x), typeof(y), stable_track_id FROM keypoints LIMIT 2;
-- actual: ('blob', 'blob', 1)  # NumPy float64 未转 float() 且交叉遮挡 ID 互换`,
      options: [
        "必须阻断上线（No-Go）：先过 Data Sanity Check（0 BLOB + 单应性标定 + <= 9.0 m/s 物理边界）与 coach-sanity-eval 门禁",
        "Markdown 表格能正常打印数字就说明数据管线已经可用，微调 AI 教练提示词语气即可上线",
        "只要用更高参数的视觉模型重跑视频，SQLite 字段类型就会自动变成浮点数且不再串号",
      ],
      answerIndex: 0,
      explanation:
        "确定性数据契约与物理不变量检查优先于模型解说：不经过 typeof!='blob'、单应性标定与物理极限门禁，上游 AI 教练只会一本正经地基于脏数据编造建议。",
    };
  }

  const pilotGroup = getPilotGroupForModule(mod.id);
  if (pilotGroup) {
    const drill = pilotGroup.faultDrill;
    const primarySmell = drill.smellOptions.find((s) => s.isActualSmell);
    return {
      prompt: `【${mod.code} 变化点与坏味道预测】${drill.scenarioContext}`,
      codeOrScenarioSnippet: drill.buggyCode,
      options: [
        `识别真实变化点：${primarySmell?.label || "缺失显式边界与契约校验"}`,
        "问题不大，只要把函数体拆成十几个抽象接口和三层继承就能解决",
        "这是提示词不够长导致的，加一句“请写出企业级高质量代码”即可",
      ],
      answerIndex: 0,
      explanation: `${drill.antiOverAbstractionSample}（仅在真实变化点引入对应模式，避免过度设计。）`,
    };
  }

  return {
    prompt: `【${mod.code} 先验错误预测】在推进「${mod.title}」任务时，哪一种做法最容易导致隐蔽返工或不可验证交付？`,
    codeOrScenarioSnippet: `// 未先写 SPEC 与验收边界，直接要求 AI 一次生成完整模块与测试`,
    options: [
      "跳过需求边界与验收标准直接大段生成，且把“页面能打开/AI 说没问题”当作已验证",
      "先明确输入输出契约与失败用例，再逐步验证最小可运行改动",
      "先检查先修依赖与目录白名单，再让 AI 提出局部 Diff 方案",
    ],
    answerIndex: 0,
    explanation: `AI Coding 的常见陷阱是缺少可核验门禁：必须围绕「${mod.learningObjectives[0] || mod.title}」建立确定性验证与人工复核。`,
  };
}

function buildPhasesForModule(mod: CourseModule): BlueprintPhase[] {
  const archetype = ARCHETYPE_BY_MODULE_ID[mod.id] || "mindset_context";
  const moduleLabs = COURSE_LABS.filter((l) => l.moduleId === mod.id);
  const primaryLabId = moduleLabs[0]?.id ?? null;
  const challenge = buildModulePredictionChallenge(mod);
  const obj1 = mod.learningObjectives[0] || `掌握 ${mod.title} 核心工作流`;
  const obj2 = mod.learningObjectives[1] || mod.deliverables[0] || "产出可验收工程证据";
  const pilotGroup = getPilotGroupForModule(mod.id);

  const m9DiffSummary =
    mod.id === "m9"
      ? [
          "脆弱写法：前端传 price + VITE_ 密钥暴露",
          "加固 Diff：服务端 Drizzle 查价 + /api/* 代理 + Zod 校验",
          "诚实边界：Vibe Code 仅出 MVP v1，进生产须过安全清单",
        ]
      : [
          `核心机制：${obj1}`,
          `关键约束：${mod.boundaryNote}`,
          `教学主线：${PEDAGOGICAL_ARCHETYPE_META[archetype].slideStrategy}`,
        ];

  return [
    {
      id: `${mod.id}-phase-1-hook`,
      order: 1,
      phaseType: "hook",
      title: `问题引入：为什么 ${mod.code} 不能只靠背概念或裸提示词`,
      durationMinutes: 12,
      objectiveRef: obj1,
      studentAction: "阅读真实业务/研究故障场景，识别当前流程中最昂贵的返工点",
      expectedArtifact: "1 句话问题边界陈述",
      acceptanceCriteria: ["准确指出目标场景中的输入约束或隐蔽失败条件"],
      commonMistake: "只谈抽象工具功能，忽略项目真实约束与受众边界",
      mistakeExplanation: "一切工程方案必须从问题约束与验证边界出发，否则 AI 生成越多返工越重。",
      linkedSandboxId: null,
      revealAnchor: { hOffset: mod.order - 1, vOffset: 0, label: `${mod.code} 导言与问题冲突` },
      slideSummaryBullets: [
        `模块定位：${PEDAGOGICAL_ARCHETYPE_META[archetype].label}`,
        `核心目标：${obj1}`,
        `诚实边界：${mod.boundaryNote}`,
      ],
      instructorPrompt: `开场 5 分钟先抛真实翻车现场，不要直接念 PPT 定义；让学生先说出不加约束时会出什么事故。`,
      speakerNotes: `${mod.code} 开场切入：用具体反例激发认知冲突，引出本单元工程约束。`,
      lockedByHuman: false,
    },
    {
      id: `${mod.id}-phase-2-predict`,
      order: 2,
      phaseType: "error_prediction",
      title: "先验错误猜测挑战（课堂预测再揭晓）",
      durationMinutes: 15,
      objectiveRef: obj1,
      studentAction: "独立判断代码/流程片段中的首要风险并提交自己的猜测理由",
      expectedArtifact: "课堂先验预测提交记录",
      acceptanceCriteria: ["在揭晓答案前完成个人选择并写明判断依据"],
      commonMistake: "直接等待老师或 AI 公布答案，未建立反直觉漏洞的敏感度",
      mistakeExplanation: "先预测再对比真实运行结果，是把“听懂了”转化为“真会排查”的关键动作。",
      linkedSandboxId: null,
      revealAnchor: {
        hOffset: mod.order - 1,
        vOffset: mod.id === "m9" ? 3 : 1,
        label: `${mod.code} 先验猜错页`,
      },
      slideSummaryBullets: [
        challenge.prompt,
        "要求先选出首要隐患，再对比现场 Diff 与测试结果",
      ],
      predictionChallenge: challenge,
      instructorPrompt: `要求全班先在学习端提交预测，观察课堂中控台的选项分布后再点击揭晓真实 Diff。`,
      speakerNotes: `先预测后讲解：若超过 30% 学员选错，切回基础概念或现场跑一次反例再继续。`,
      lockedByHuman: false,
    },
    {
      id: `${mod.id}-phase-3-demo`,
      order: 3,
      phaseType: "live_demo",
      title: pilotGroup
        ? `现场演示与架构取舍：${pilotGroup.patterns[0]?.name || pilotGroup.title} 变化点与 Diff`
        : "现场演示：脆弱实现 vs 加固 Diff 对照",
      durationMinutes: 23,
      objectiveRef: obj2,
      studentAction: "对照教师现场展示的 Repo / Spec / Diff，记录关键不变量与反过度设计边界",
      expectedArtifact: "结构化观测笔记或四问思考记录",
      acceptanceCriteria: [
        "能解释改动前后哪些不变量被显式保护",
        pilotGroup
          ? "回答出“不加模式会出什么问题”与“是否存在更简单替代方案”"
          : "能区分演示/模拟输出与真实确定性检查结果",
      ],
      commonMistake: "把可运行 Demo 等同于可上线方案，或为炫技盲目套用复杂抽象",
      mistakeExplanation: "每次引入设计模式或规则都必须说明其维护成本与更简单替代方案，避免过度设计。",
      linkedSandboxId: primaryLabId,
      revealAnchor: {
        hOffset: mod.order - 1,
        vOffset: mod.id === "m9" ? 3 : 2,
        label: `${mod.code} 现场 Diff 与方案对比`,
      },
      slideSummaryBullets: m9DiffSummary,
      instructorPrompt: `从驾驶舱一键切出真实 Diff 或沙盘演示现场修改，逐行标出不可妥协的工程边界。`,
      speakerNotes: `演示重点：只改最小相关切片，展示未加护栏前后的行为差异。`,
      lockedByHuman: false,
    },
    {
      id: `${mod.id}-phase-4-practice`,
      order: 4,
      phaseType: "guided_practice",
      title: `动手实操与验证：${moduleLabs[0]?.title || mod.deliverables[0] || mod.code + " 核心实验"}`,
      durationMinutes: 25,
      objectiveRef: obj2,
      studentAction: "在交互沙盘或 Project Studio 中完成 Spec/规则/修复练习并跑通检查",
      expectedArtifact: mod.deliverables[0] || `${mod.code} 实操产物与验证日志`,
      acceptanceCriteria: moduleLabs[0]?.acceptanceCriteria?.slice(0, 2) || [
        "通过本单元静态结构与安全检查",
        "提交真实操作截图或 Diff 与自查说明",
      ],
      commonMistake: "未先填写本人排错尝试就直接向 AI 要完整答案",
      mistakeExplanation: "学习系统要求先提交个人尝试结论，再解锁带来源出处的分步自查提示。",
      linkedSandboxId: primaryLabId,
      revealAnchor: {
        hOffset: mod.order - 1,
        vOffset: 4,
        label: `${mod.code} 互动沙盘入口`,
      },
      slideSummaryBullets: [
        `关联实验：${moduleLabs[0]?.title || mod.code + " 实训任务"}`,
        `预期交付：${mod.deliverables.join(" / ") || "可验收工程产物"}`,
        "卡点提示机制：先写个人尝试 → 解锁带来源提示 → 复测验证",
      ],
      instructorPrompt: `巡场检查学员是否先跑确定性检查再向 AI 提问，对共性卡点在时间线面板点名复盘。`,
      speakerNotes: `实操计时 25 分钟：确保每位学员至少提交一次可核验产物或沙盘运行日志。`,
      lockedByHuman: false,
    },
    {
      id: `${mod.id}-phase-5-review`,
      order: 5,
      phaseType: "review_eval",
      title: "验收门禁、教师 Review 与真实项目迁移",
      durationMinutes: 15,
      objectiveRef: obj2,
      studentAction: "完成巩固测验与 Rubric 自检，并在个人/团队项目中标明后续迁移计划",
      expectedArtifact: "测验达标记录 + 迁移复盘清单",
      acceptanceCriteria: [
        "区分“已浏览”、“测验/审计实证达标”与“教师评审通过”三态进度",
        "记录至少一条将在真实项目中落地的改进动作",
      ],
      commonMistake: "把翻完幻灯片误认为已经学会，忽略真实测验与教师退回意见",
      mistakeExplanation: "只有经过确定性评测与教师评审认可的产物，才计入掌握度与技能认证。",
      linkedSandboxId: null,
      revealAnchor: { hOffset: mod.order - 1, vOffset: 5, label: `${mod.code} 总结与迁移` },
      slideSummaryBullets: [
        "三态进度对齐：参与浏览 ≠ 实证掌握 ≠ 教师签发",
        `课后迁移：结合 ${mod.deliverables[0] || "真实项目工作区"} 完成下一轮迭代`,
      ],
      instructorPrompt: `收尾时对照三态进度看板，明确指出哪些同学仅完成浏览、哪些已达标、哪些待重交。`,
      speakerNotes: `课后 5 分钟内确认所有学员已看到清晰的下一步修订或迁移任务。`,
      lockedByHuman: false,
    },
  ];
}

export function buildSeedBlueprintForModule(mod: CourseModule): LessonBlueprintPayload {
  const archetype = ARCHETYPE_BY_MODULE_ID[mod.id] || "mindset_context";
  const phases = buildPhasesForModule(mod);
  const pilotGroup = getPilotGroupForModule(mod.id);

  return {
    moduleId: mod.id,
    archetype,
    title: `${mod.code} · ${mod.title.replace(/^Module\s+\d+(?:-\w+)?:\s*/i, "")}`,
    targetAudience: mod.audience,
    prerequisiteModuleIds: mod.prerequisiteModuleIds,
    estimatedMinutes: phases.reduce((sum, p) => sum + p.durationMinutes, 0),
    learningObjectives: mod.learningObjectives,
    sourceCitations: buildCitationsForModule(mod),
    phases,
    rubric: [
      {
        id: "r-problem-boundary",
        dimension: "问题与约束拆解",
        passingStandard: "清楚界定输入来源、禁止事项与受众边界，不靠口头假设推进",
        weightPct: 30,
      },
      {
        id: "r-evidence-verification",
        dimension: "实证与确定性验证",
        passingStandard: pilotGroup
          ? "结合故障演练与反过度设计四问验证方案，并附上静态检查/测试输出"
          : "提供可复核的静态审计、沙盘运行结果或测验达标证据",
        weightPct: 40,
      },
      {
        id: "r-reflection-transfer",
        dimension: "诚实边界与复盘迁移",
        passingStandard: "如实区分演示/模拟与真实生产边界，明确下一步迁移计划",
        weightPct: 30,
      },
    ],
    verificationModeNote: mod.boundaryNote,
  };
}

export const SERVER_SEED_LESSON_BLUEPRINTS: LessonBlueprintPayload[] = COURSE_MODULES.map((m) =>
  buildSeedBlueprintForModule(m)
);

export function sanitizeBlueprintForRole(
  payload: LessonBlueprintPayload,
  isInstructorOrAdmin: boolean
): LessonBlueprintPayload {
  if (isInstructorOrAdmin) {
    return payload;
  }
  return {
    ...payload,
    phases: payload.phases.map((phase) => {
      const { instructorPrompt: _ip, speakerNotes: _sn, ...safePhase } = phase;
      void _ip;
      void _sn;
      return {
        ...safePhase,
        predictionChallenge: phase.predictionChallenge
          ? {
              prompt: phase.predictionChallenge.prompt,
              codeOrScenarioSnippet: phase.predictionChallenge.codeOrScenarioSnippet,
              options: phase.predictionChallenge.options,
              // Hide answerIndex & post-answer explanation until learner checks on server
              explanation: "",
            }
          : null,
      };
    }),
  };
}
