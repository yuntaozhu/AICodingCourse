import { createRequire } from "node:module";
import type PptxGenJS from "pptxgenjs";
import { SLIDE_ID_REGISTRY } from "../../data/lectureTypes.ts";
import {
  BLUEPRINT_PHASE_LABELS,
  PEDAGOGICAL_ARCHETYPE_META,
  type LessonBlueprintPayload,
} from "../../data/lessonBlueprints.ts";

export interface ExportBlueprintPptxParams {
  payload: LessonBlueprintPayload;
  versionLabel: string;
  auditSummary?: { passed: boolean; scorePct: number } | null;
  includeInstructorNotes: boolean;
}

const COLORS = {
  bg: "070B14",
  card: "111827",
  cardBorder: "273549",
  cyan: "38BDF8",
  emerald: "34D399",
  amber: "FBBF24",
  rose: "FB7185",
  textPrimary: "F8FAFC",
  textSecondary: "CBD5E1",
  textMuted: "94A3B8",
  codeBg: "020617",
};

export function sanitizePptxFilename(moduleId: string, versionLabel: string): string {
  const safeMod = moduleId.replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase() || "module";
  const safeVer = versionLabel.replace(/[^a-zA-Z0-9._-]/g, "").toLowerCase() || "v1";
  return `coding-everything-${safeMod}-${safeVer}.pptx`;
}

export async function generateBlueprintPptxBuffer({
  payload,
  versionLabel,
  auditSummary,
  includeInstructorNotes,
}: ExportBlueprintPptxParams): Promise<Buffer> {
  const require = createRequire(import.meta.url);
  let PptxMod: unknown;
  try {
    PptxMod = require("pptxgenjs/dist/pptxgen.cjs.js");
  } catch {
    PptxMod = require("pptxgenjs");
  }
  const PptxCtor =
    typeof PptxMod === "function"
      ? (PptxMod as typeof PptxGenJS)
      : ((PptxMod as { default?: typeof PptxGenJS }).default ?? (PptxMod as typeof PptxGenJS));
  const pptx = new PptxCtor();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = `${payload.moduleId.toUpperCase()} · ${payload.title}`;
  pptx.subject = `Coding Everything 项目学院课程蓝图 (${versionLabel})`;
  pptx.author = "Coding Everything Curriculum Engine";
  pptx.company = "Coding Everything 项目学院";

  const archetypeMeta = PEDAGOGICAL_ARCHETYPE_META[payload.archetype];

  // Slide 1: Cover & Blueprint Spec Lock
  const cover = pptx.addSlide();
  cover.background = { color: COLORS.bg };

  cover.addText(
    `CODING EVERYTHING · ${payload.moduleId.toUpperCase()} · ${versionLabel} · ${archetypeMeta.label}`,
    {
      x: 0.6,
      y: 0.5,
      w: 12.1,
      h: 0.35,
      fontFace: "Arial",
      fontSize: 11,
      bold: true,
      color: COLORS.cyan,
    }
  );

  cover.addText(payload.title, {
    x: 0.6,
    y: 0.95,
    w: 12.1,
    h: 0.9,
    fontFace: "Arial",
    fontSize: 28,
    bold: true,
    color: COLORS.textPrimary,
    valign: "top",
  });

  const metaLine = [
    `预计学时：${payload.estimatedMinutes} 分钟`,
    `适学对象：${payload.targetAudience.join(" / ") || "全阶段学员"}`,
    `先修依赖：${payload.prerequisiteModuleIds.length > 0 ? payload.prerequisiteModuleIds.join(", ").toUpperCase() : "无"}`,
    auditSummary
      ? `五维质检：${auditSummary.passed ? "通过" : "待修正"} (${auditSummary.scorePct}%)`
      : "导出规范：MIT PptxGenJS 可编辑讲义",
  ].join("   |   ");

  cover.addText(metaLine, {
    x: 0.6,
    y: 1.95,
    w: 12.1,
    h: 0.4,
    fontFace: "Arial",
    fontSize: 11,
    color: COLORS.textSecondary,
  });

  cover.addShape(pptx.ShapeType.rect, {
    x: 0.6,
    y: 2.5,
    w: 7.4,
    h: 3.1,
    fill: { color: COLORS.card },
    line: { color: COLORS.cardBorder, pt: 1 },
  });

  cover.addText("本单元核心学习目标", {
    x: 0.85,
    y: 2.65,
    w: 6.9,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 13,
    bold: true,
    color: COLORS.cyan,
  });

  const objectiveLines = payload.learningObjectives.slice(0, 5).map((obj, idx) => ({
    text: `${idx + 1}. ${obj}`,
    options: { fontSize: 12, color: COLORS.textPrimary, breakLine: true, paraSpaceAfter: 8 },
  }));
  cover.addText(objectiveLines, {
    x: 0.85,
    y: 3.1,
    w: 6.9,
    h: 2.35,
    fontFace: "Arial",
    valign: "top",
  });

  cover.addShape(pptx.ShapeType.rect, {
    x: 8.25,
    y: 2.5,
    w: 4.45,
    h: 3.1,
    fill: { color: COLORS.card },
    line: { color: COLORS.amber, pt: 1 },
  });

  cover.addText("教法主线与诚实边界声明", {
    x: 8.45,
    y: 2.65,
    w: 4.05,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 13,
    bold: true,
    color: COLORS.amber,
  });

  cover.addText(
    `教学策略：${archetypeMeta.slideStrategy}\n\n边界声明：${payload.verificationModeNote}`,
    {
      x: 8.45,
      y: 3.1,
      w: 4.05,
      h: 2.35,
      fontFace: "Arial",
      fontSize: 11,
      color: COLORS.textSecondary,
      valign: "top",
    }
  );

  cover.addText("三态进度原则：幻灯片参与浏览 ≠ 实证掌握达标 ≠ 教师审阅通过", {
    x: 0.6,
    y: 6.65,
    w: 12.1,
    h: 0.35,
    fontFace: "Arial",
    fontSize: 10,
    color: COLORS.textMuted,
  });

  if (includeInstructorNotes) {
    cover.addNotes(
      [
        `[教师总览讲稿 · ${payload.moduleId.toUpperCase()} ${versionLabel}]`,
        `教学原型：${archetypeMeta.label} — ${archetypeMeta.focus}`,
        `授课提示：不要按纯概念页面顺序念完本套 PPT；请结合「课堂时间线中控」随时在 Reveal、沙盘与 Repo Diff 之间切换。`,
      ].join("\n")
    );
  }

  // Slide 2: Classroom Phase Timeline Overview Table
  const timelineSlide = pptx.addSlide();
  timelineSlide.background = { color: COLORS.bg };
  timelineSlide.addText(`${payload.moduleId.toUpperCase()} · 课堂时间线总览（${payload.phases.length} 个环节）`, {
    x: 0.6,
    y: 0.4,
    w: 12.1,
    h: 0.45,
    fontFace: "Arial",
    fontSize: 20,
    bold: true,
    color: COLORS.textPrimary,
  });

  const timelineRows: PptxGenJS.TableRow[] = [
    [
      { text: "序号", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "环节类型", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "标题与时长", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "学员核心动作", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "预期产物", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
    ],
    ...payload.phases.map((p) => [
      { text: `0${p.order}`, options: { color: COLORS.textPrimary, fill: { color: COLORS.card } } },
      {
        text: BLUEPRINT_PHASE_LABELS[p.phaseType],
        options: { color: COLORS.emerald, fill: { color: COLORS.card } },
      },
      {
        text: `${p.title}\n(${p.durationMinutes} min)`,
        options: { color: COLORS.textPrimary, fill: { color: COLORS.card } },
      },
      { text: p.studentAction, options: { color: COLORS.textSecondary, fill: { color: COLORS.card } } },
      { text: p.expectedArtifact, options: { color: COLORS.textSecondary, fill: { color: COLORS.card } } },
    ]),
  ];

  timelineSlide.addTable(timelineRows, {
    x: 0.6,
    y: 1.05,
    w: 12.1,
    colW: [0.8, 1.7, 3.3, 3.7, 2.6],
    border: { type: "solid", color: COLORS.cardBorder, pt: 1 },
    fontFace: "Arial",
    fontSize: 10,
    valign: "middle",
  });

  if (includeInstructorNotes) {
    timelineSlide.addNotes(
      "各环节时长可根据班级节奏调整，但请务必保留第 2 环节「先验错误猜测」的先提交后揭晓步骤。"
    );
  }

  // Slides 3..N: One Editable Slide per BlueprintPhase
  for (const phase of payload.phases) {
    const slide = pptx.addSlide();
    slide.background = { color: COLORS.bg };

    slide.addText(
      `${payload.moduleId.toUpperCase()} · 0${phase.order} ${BLUEPRINT_PHASE_LABELS[phase.phaseType]} · ${phase.durationMinutes} MIN`,
      {
        x: 0.6,
        y: 0.35,
        w: 12.1,
        h: 0.3,
        fontFace: "Arial",
        fontSize: 11,
        bold: true,
        color: COLORS.cyan,
      }
    );

    slide.addText(phase.title, {
      x: 0.6,
      y: 0.7,
      w: 12.1,
      h: 0.55,
      fontFace: "Arial",
      fontSize: 20,
      bold: true,
      color: COLORS.textPrimary,
    });

    // Left Card: Core Slide Bullets & Action / Acceptance
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.6,
      y: 1.38,
      w: 6.1,
      h: 5.35,
      fill: { color: COLORS.card },
      line: { color: COLORS.cardBorder, pt: 1 },
    });

    slide.addText("课堂主干要点与行动目标", {
      x: 0.8,
      y: 1.52,
      w: 5.7,
      h: 0.3,
      fontFace: "Arial",
      fontSize: 12,
      bold: true,
      color: COLORS.emerald,
    });

    const leftBullets = [
      ...phase.slideSummaryBullets.map((b) => `• ${b}`),
      "",
      `学员动作：${phase.studentAction}`,
      `交付产物：${phase.expectedArtifact}`,
      `验收标准：${phase.acceptanceCriteria.join("；")}`,
    ].join("\n");

    slide.addText(leftBullets, {
      x: 0.8,
      y: 1.9,
      w: 5.7,
      h: 4.65,
      fontFace: "Arial",
      fontSize: 11,
      color: COLORS.textSecondary,
      valign: "top",
    });

    // Right Card: Prediction Challenge OR Misconception vs Fix
    slide.addShape(pptx.ShapeType.rect, {
      x: 6.95,
      y: 1.38,
      w: 5.75,
      h: 5.35,
      fill: { color: COLORS.card },
      line: { color: phase.predictionChallenge ? COLORS.cyan : COLORS.amber, pt: 1 },
    });

    if (phase.predictionChallenge) {
      slide.addText("课堂先验猜错挑战（揭晓前全班提交）", {
        x: 7.15,
        y: 1.52,
        w: 5.35,
        h: 0.3,
        fontFace: "Arial",
        fontSize: 12,
        bold: true,
        color: COLORS.cyan,
      });

      slide.addText(phase.predictionChallenge.prompt, {
        x: 7.15,
        y: 1.88,
        w: 5.35,
        h: 0.85,
        fontFace: "Arial",
        fontSize: 11,
        color: COLORS.textPrimary,
        valign: "top",
      });

      slide.addShape(pptx.ShapeType.rect, {
        x: 7.15,
        y: 2.8,
        w: 5.35,
        h: 1.55,
        fill: { color: COLORS.codeBg },
        line: { color: COLORS.cardBorder, pt: 1 },
      });

      slide.addText(phase.predictionChallenge.codeOrScenarioSnippet, {
        x: 7.28,
        y: 2.88,
        w: 5.1,
        h: 1.4,
        fontFace: "Courier New",
        fontSize: 9.5,
        color: COLORS.cyan,
        valign: "top",
      });

      const optionText = phase.predictionChallenge.options
        .map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`)
        .join("\n\n");

      slide.addText(optionText, {
        x: 7.15,
        y: 4.5,
        w: 5.35,
        h: 2.1,
        fontFace: "Arial",
        fontSize: 10.5,
        color: COLORS.textSecondary,
        valign: "top",
      });
    } else {
      slide.addText("高频误区与工程纠正边界", {
        x: 7.15,
        y: 1.52,
        w: 5.35,
        h: 0.3,
        fontFace: "Arial",
        fontSize: 12,
        bold: true,
        color: COLORS.amber,
      });

      slide.addText(`常见误区：\n${phase.commonMistake}\n\n纠正解析：\n${phase.mistakeExplanation}`, {
        x: 7.15,
        y: 1.95,
        w: 5.35,
        h: 3.4,
        fontFace: "Arial",
        fontSize: 11.5,
        color: COLORS.textSecondary,
        valign: "top",
      });

      if (phase.linkedSandboxId) {
        slide.addText(`关联互动沙盘：${phase.linkedSandboxId}`, {
          x: 7.15,
          y: 5.65,
          w: 5.35,
          h: 0.4,
          fontFace: "Courier New",
          fontSize: 10.5,
          bold: true,
          color: COLORS.emerald,
        });
      }
    }

    if (includeInstructorNotes) {
      const noteLines = [
        `[教师引导提示] ${phase.instructorPrompt || "结合现场案例推进。"}`,
        `[讲稿备注] ${phase.speakerNotes || ""}`,
      ];
      if (phase.predictionChallenge) {
        const idx = phase.predictionChallenge.answerIndex;
        const letter = typeof idx === "number" ? String.fromCharCode(65 + idx) : "待定";
        noteLines.push(`[标准答案参考] 选项 ${letter}`);
        if (phase.predictionChallenge.explanation) {
          noteLines.push(`[揭晓解析] ${phase.predictionChallenge.explanation}`);
        }
      }
      slide.addNotes(noteLines.filter(Boolean).join("\n"));
    }
  }

  // Slide N+1: Rubric & 3-State Orthogonal Evidence
  const rubricSlide = pptx.addSlide();
  rubricSlide.background = { color: COLORS.bg };
  rubricSlide.addText(`${payload.moduleId.toUpperCase()} · 评分 Rubric 与三态学习证据规范`, {
    x: 0.6,
    y: 0.4,
    w: 12.1,
    h: 0.45,
    fontFace: "Arial",
    fontSize: 20,
    bold: true,
    color: COLORS.textPrimary,
  });

  const rubricRows: PptxGenJS.TableRow[] = [
    [
      { text: "评估维度", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "达标验收标准", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "权重", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
    ],
    ...payload.rubric.map((r) => [
      { text: r.dimension, options: { bold: true, color: COLORS.textPrimary, fill: { color: COLORS.card } } },
      { text: r.passingStandard, options: { color: COLORS.textSecondary, fill: { color: COLORS.card } } },
      { text: `${r.weightPct}%`, options: { color: COLORS.emerald, fill: { color: COLORS.card } } },
    ]),
  ];

  rubricSlide.addTable(rubricRows, {
    x: 0.6,
    y: 1.05,
    w: 12.1,
    colW: [3.0, 7.7, 1.4],
    border: { type: "solid", color: COLORS.cardBorder, pt: 1 },
    fontFace: "Arial",
    fontSize: 11,
    valign: "middle",
  });

  rubricSlide.addShape(pptx.ShapeType.rect, {
    x: 0.6,
    y: 4.5,
    w: 12.1,
    h: 2.0,
    fill: { color: COLORS.card },
    line: { color: COLORS.emerald, pt: 1 },
  });

  rubricSlide.addText(
    "正交三态进度模型（严禁将幻灯片翻页直接算作章节掌握）：\n" +
      "1. 参与记录 (Participation)：Reveal 幻灯片浏览、单元访问与课堂先验预测提交。\n" +
      "2. 实证掌握 (Mastery Evidence)：静态审计通过、沙盘/Eval 基准达标与服务端测验成绩。\n" +
      "3. 教师评价 (Instructor Verdict)：带教老师审校结论（通过 / 退回修改）与技能凭证签发。",
    {
      x: 0.85,
      y: 4.68,
      w: 11.6,
      h: 1.65,
      fontFace: "Arial",
      fontSize: 11.5,
      color: COLORS.textSecondary,
      valign: "top",
    }
  );

  // Slide N+2: Source Citations & Traceability
  const citationSlide = pptx.addSlide();
  citationSlide.background = { color: COLORS.bg };
  citationSlide.addText(`${payload.moduleId.toUpperCase()} · 绑定信源与参考出处（${payload.sourceCitations.length} 项）`, {
    x: 0.6,
    y: 0.4,
    w: 12.1,
    h: 0.45,
    fontFace: "Arial",
    fontSize: 20,
    bold: true,
    color: COLORS.textPrimary,
  });

  const citationRows: PptxGenJS.TableRow[] = [
    [
      { text: "权威资料/来源", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "章节锚点", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
      { text: "核心支撑主张", options: { bold: true, color: COLORS.cyan, fill: { color: "0F172A" } } },
    ],
    ...payload.sourceCitations.map((c) => [
      { text: `${c.title}\n${c.url}`, options: { color: COLORS.textPrimary, fill: { color: COLORS.card } } },
      { text: c.sectionOrPage, options: { color: COLORS.emerald, fill: { color: COLORS.card } } },
      { text: c.claimSummary, options: { color: COLORS.textSecondary, fill: { color: COLORS.card } } },
    ]),
  ];

  citationSlide.addTable(citationRows, {
    x: 0.6,
    y: 1.05,
    w: 12.1,
    colW: [4.2, 2.5, 5.4],
    border: { type: "solid", color: COLORS.cardBorder, pt: 1 },
    fontFace: "Arial",
    fontSize: 10.5,
    valign: "middle",
  });

  if (includeInstructorNotes) {
    const moduleAnchors = Object.values(SLIDE_ID_REGISTRY).filter(
      (a) => a.moduleId === payload.moduleId.toLowerCase()
    );
    if (moduleAnchors.length > 0) {
      citationSlide.addNotes(
        [
          `[${payload.moduleId.toUpperCase()} 语义 slideId 映射清单]`,
          ...moduleAnchors.map((a) => `- ${a.slideId} -> PPT P${a.slideOffset + 1}: ${a.label}`),
        ].join("\n")
      );
    }
  }

  const raw = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(raw) ? raw : Buffer.from(raw as Uint8Array);
}
