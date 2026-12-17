import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db/index.ts";
import {
  blueprintQualityAudits,
  lessonBlueprints,
  lessonBlueprintVersions,
} from "../../db/schema.ts";
import {
  runDeterministicBlueprintQualityAudit,
  type BlueprintVersionStatus,
  type LessonBlueprintPayload,
} from "../../data/lessonBlueprints.ts";
import {
  sanitizeBlueprintForRole,
  SERVER_SEED_LESSON_BLUEPRINTS,
} from "../data/blueprintSeeds.ts";
import { checkAndRunGuardedAiCall } from "./aiService.ts";

let seedPromise: Promise<void> | null = null;

export async function ensureSeededBlueprints(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }
  seedPromise = (async () => {
    const existing = await db.select({ moduleId: lessonBlueprints.moduleId }).from(lessonBlueprints);
    const existingSet = new Set(existing.map((r) => r.moduleId));

    for (const seed of SERVER_SEED_LESSON_BLUEPRINTS) {
      if (existingSet.has(seed.moduleId)) continue;

      const [bp] = await db
        .insert(lessonBlueprints)
        .values({
          moduleId: seed.moduleId,
          archetype: seed.archetype,
          title: seed.title,
        })
        .onConflictDoNothing()
        .returning();

      if (!bp) continue;

      const [ver] = await db
        .insert(lessonBlueprintVersions)
        .values({
          blueprintId: bp.id,
          versionLabel: "v1.0",
          status: "published",
          payloadJson: seed as unknown as Record<string, unknown>,
          lockedSectionsJson: [],
          changeSummary: "初始课程蓝图规范种子发布（v1.0）",
          generationSource: "seed",
          publishedAt: new Date(),
        })
        .returning();

      const audit = runDeterministicBlueprintQualityAudit(seed);
      await db.insert(blueprintQualityAudits).values({
        versionId: ver.id,
        passed: audit.passed,
        scorePct: audit.scorePct,
        checksJson: audit.checks as unknown as Array<Record<string, unknown>>,
        auditorType: "deterministic",
      });

      await db
        .update(lessonBlueprints)
        .set({ publishedVersionId: ver.id, updatedAt: new Date() })
        .where(eq(lessonBlueprints.id, bp.id));
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

export async function listPublishedBlueprints(isInstructorOrAdmin: boolean) {
  try {
    await ensureSeededBlueprints();
    const rows = await db.select().from(lessonBlueprints).orderBy(lessonBlueprints.id);
    const versions = await db
      .select()
      .from(lessonBlueprintVersions)
      .where(eq(lessonBlueprintVersions.status, "published"));

    const versionMap = new Map(versions.map((v) => [v.id, v]));

    return rows.map((bp) => {
      const pubVer = bp.publishedVersionId ? versionMap.get(bp.publishedVersionId) : undefined;
      const rawPayload =
        (pubVer?.payloadJson as unknown as LessonBlueprintPayload | undefined) ??
        SERVER_SEED_LESSON_BLUEPRINTS.find((s) => s.moduleId === bp.moduleId);
      const sanitized = rawPayload ? sanitizeBlueprintForRole(rawPayload, isInstructorOrAdmin) : null;

      return {
        id: bp.id,
        moduleId: bp.moduleId,
        archetype: bp.archetype,
        title: bp.title,
        publishedVersionId: bp.publishedVersionId,
        versionLabel: pubVer?.versionLabel ?? "v1.0",
        publishedAt: pubVer?.publishedAt ?? bp.updatedAt,
        payload: sanitized,
      };
    });
  } catch (err) {
    console.warn("[listPublishedBlueprints] DB unavailable, falling back to static seeds:", err instanceof Error ? err.message : err);
    return SERVER_SEED_LESSON_BLUEPRINTS.map((seed, index) => ({
      id: index + 1,
      moduleId: seed.moduleId,
      archetype: seed.archetype,
      title: seed.title,
      publishedVersionId: index + 1,
      versionLabel: "v1.0",
      publishedAt: null,
      payload: sanitizeBlueprintForRole(seed, isInstructorOrAdmin),
    }));
  }
}

export async function getBlueprintDetailForModule(
  moduleId: string,
  isInstructorOrAdmin: boolean
) {
  try {
    await ensureSeededBlueprints();
  const bpRows = await db
    .select()
    .from(lessonBlueprints)
    .where(eq(lessonBlueprints.moduleId, moduleId))
    .limit(1);

  if (bpRows.length === 0) {
    return null;
  }
  const bp = bpRows[0];

  const versions = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.blueprintId, bp.id))
    .orderBy(desc(lessonBlueprintVersions.id));

  const publishedVer =
    versions.find((v) => v.id === bp.publishedVersionId) ||
    versions.find((v) => v.status === "published") ||
    versions[0];

  const latestAuditRows = publishedVer
    ? await db
        .select()
        .from(blueprintQualityAudits)
        .where(eq(blueprintQualityAudits.versionId, publishedVer.id))
        .orderBy(desc(blueprintQualityAudits.id))
        .limit(1)
    : [];

  if (!isInstructorOrAdmin) {
    const payload = publishedVer
      ? sanitizeBlueprintForRole(
          publishedVer.payloadJson as unknown as LessonBlueprintPayload,
          false
        )
      : null;
    return {
      blueprint: bp,
      publishedVersion: publishedVer
        ? {
            id: publishedVer.id,
            versionLabel: publishedVer.versionLabel,
            status: publishedVer.status,
            publishedAt: publishedVer.publishedAt,
            payload,
          }
        : null,
      latestAudit: latestAuditRows[0] ?? null,
      versions: [],
    };
  }

  // Enrich all versions with their latest audit for instructor authoring workbench
  const enrichedVersions = await Promise.all(
    versions.map(async (v) => {
      const audits = await db
        .select()
        .from(blueprintQualityAudits)
        .where(eq(blueprintQualityAudits.versionId, v.id))
        .orderBy(desc(blueprintQualityAudits.id))
        .limit(1);
      return {
        ...v,
        payload: v.payloadJson as unknown as LessonBlueprintPayload,
        latestAudit: audits[0] ?? null,
      };
    })
  );

    return {
      blueprint: bp,
      publishedVersion: publishedVer
        ? {
            id: publishedVer.id,
            versionLabel: publishedVer.versionLabel,
            status: publishedVer.status,
            publishedAt: publishedVer.publishedAt,
            payload: publishedVer.payloadJson as unknown as LessonBlueprintPayload,
          }
        : null,
      latestAudit: latestAuditRows[0] ?? null,
      versions: enrichedVersions,
    };
  } catch (err) {
    console.warn("[getBlueprintDetailForModule] DB unavailable, falling back to static seed:", err instanceof Error ? err.message : err);
    const seedIndex = SERVER_SEED_LESSON_BLUEPRINTS.findIndex((s) => s.moduleId === moduleId);
    if (seedIndex < 0) {
      return null;
    }
    const seed = SERVER_SEED_LESSON_BLUEPRINTS[seedIndex];
    return {
      blueprint: {
        id: seedIndex + 1,
        moduleId: seed.moduleId,
        archetype: seed.archetype,
        title: seed.title,
        publishedVersionId: seedIndex + 1,
      },
      publishedVersion: {
        id: seedIndex + 1,
        versionLabel: "v1.0",
        status: "published" as const,
        publishedAt: null,
        payload: sanitizeBlueprintForRole(seed, isInstructorOrAdmin),
      },
      latestAudit: null,
      versions: [],
    };
  }
}

export async function createDraftBlueprintVersion(input: {
  moduleId: string;
  userId: number;
  sourceNotes: string;
  targetFocus: string;
  targetPhaseId?: string;
  useAiDraft: boolean;
}) {
  await ensureSeededBlueprints();
  const bpRows = await db
    .select()
    .from(lessonBlueprints)
    .where(eq(lessonBlueprints.moduleId, input.moduleId))
    .limit(1);

  if (bpRows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到对应模块的课程蓝图主记录。" };
  }
  const bp = bpRows[0];

  const existingVersions = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.blueprintId, bp.id))
    .orderBy(desc(lessonBlueprintVersions.id));

  const baseVersion =
    existingVersions.find((v) => v.id === bp.publishedVersionId) || existingVersions[0];
  if (!baseVersion) {
    return { ok: false as const, status: 404, error: "未找到可用基线版本。" };
  }

  const basePayload = structuredClone(
    baseVersion.payloadJson as unknown as LessonBlueprintPayload
  );
  const lockedSet = new Set(baseVersion.lockedSectionsJson || []);

  // Append instructor source citation note if provided
  const trimmedNotes = input.sourceNotes.trim();
  if (trimmedNotes.length > 0) {
    basePayload.sourceCitations = [
      ...basePayload.sourceCitations,
      {
        sourceId: `staff-source-${Date.now()}`,
        title: "教师导入备课资料",
        sectionOrPage: input.targetFocus.trim() || "本轮教研修订增补",
        url: `/course/${bp.moduleId}`,
        claimSummary: trimmedNotes.slice(0, 240),
      },
    ];
  }

  let aiMode: "ai_draft" | "human_edit" = "human_edit";
  let notice = "已基于现有发布版本生成可编辑草案（未覆盖线上正式版本）。";

  if (input.useAiDraft) {
    const targetPhases = input.targetPhaseId
      ? basePayload.phases.filter((p) => p.id === input.targetPhaseId && !lockedSet.has(p.id))
      : basePayload.phases.filter((p) => !lockedSet.has(p.id));

    const aiRes = await checkAndRunGuardedAiCall({
      userId: input.userId,
      endpoint: "/api/blueprints/draft",
      systemInstruction:
        "你是 Coding Everything 课程教研总编。基于已有课程蓝图与教师补充资料，优化未锁定的教学环节（强化先验错误预测、学生可验收动作与教师提醒），不得编造来源出处。请输出 JSON 数组，每项含 phaseId, slideSummaryBullets(string[]), commonMistake, mistakeExplanation, instructorPrompt。",
      prompt: `模块: ${basePayload.title}\n教学聚焦: ${input.targetFocus}\n补充资料: ${trimmedNotes || "无"}\n引用来源: ${JSON.stringify(
        basePayload.sourceCitations.map((c) => `${c.title}(${c.sectionOrPage})`)
      )}\n待修订环节: ${JSON.stringify(
        targetPhases.map((p) => ({ id: p.id, title: p.title, objectiveRef: p.objectiveRef }))
      )}`,
      onEmptyFallbackError: "外部 AI 密钥未启用，已改用结构化规则生成修订草案。",
    });

    if (aiRes.ok && aiRes.text) {
      aiMode = "ai_draft";
      notice = "已由受控 AI 生成新草案版本（已锁定环节保持原样，未覆盖线上正式课程）。";
      try {
        const cleaned = aiRes.text.replace(/```json|```/g, "").trim();
        const updates = JSON.parse(cleaned);
        if (Array.isArray(updates)) {
          const updateMap = new Map<string, Record<string, unknown>>();
          for (const item of updates) {
            if (item && typeof item.phaseId === "string") {
              updateMap.set(item.phaseId, item as Record<string, unknown>);
            }
          }
          basePayload.phases = basePayload.phases.map((p) => {
            if (lockedSet.has(p.id)) return p;
            const patch = updateMap.get(p.id);
            if (!patch) return p;
            return {
              ...p,
              slideSummaryBullets: Array.isArray(patch.slideSummaryBullets)
                ? patch.slideSummaryBullets.filter((s): s is string => typeof s === "string").slice(0, 4)
                : p.slideSummaryBullets,
              commonMistake:
                typeof patch.commonMistake === "string" && patch.commonMistake.trim().length > 4
                  ? patch.commonMistake.trim()
                  : p.commonMistake,
              mistakeExplanation:
                typeof patch.mistakeExplanation === "string" &&
                patch.mistakeExplanation.trim().length > 4
                  ? patch.mistakeExplanation.trim()
                  : p.mistakeExplanation,
              instructorPrompt:
                typeof patch.instructorPrompt === "string" && patch.instructorPrompt.trim().length > 4
                  ? patch.instructorPrompt.trim()
                  : p.instructorPrompt,
            };
          });
        }
      } catch {
        // Fallback to deterministic focus injection on unlocked phases
      }
    } else {
      notice = "当前使用本地结构化教研模板生成草案（已保留人工锁定段落，未覆盖正式课程）。";
    }

    if (input.targetFocus.trim().length > 0) {
      basePayload.phases = basePayload.phases.map((p) => {
        if (lockedSet.has(p.id)) return p;
        if (input.targetPhaseId && p.id !== input.targetPhaseId) return p;
        if (!p.slideSummaryBullets.some((b) => b.includes(input.targetFocus.trim()))) {
          return {
            ...p,
            slideSummaryBullets: [
              ...p.slideSummaryBullets.slice(0, 3),
              `教研聚焦：${input.targetFocus.trim()}`,
            ],
          };
        }
        return p;
      });
    }
  }

  const nextVersionLabel = `v1.${existingVersions.length}-draft`;
  const [createdVer] = await db
    .insert(lessonBlueprintVersions)
    .values({
      blueprintId: bp.id,
      versionLabel: nextVersionLabel,
      status: "draft",
      payloadJson: basePayload as unknown as Record<string, unknown>,
      lockedSectionsJson: Array.from(lockedSet),
      changeSummary:
        input.targetFocus.trim() || "教师新增备课修订草案（待人工审阅与质量门禁）",
      generationSource: aiMode,
      createdByUserId: input.userId,
    })
    .returning();

  const audit = runDeterministicBlueprintQualityAudit(basePayload);
  const [savedAudit] = await db
    .insert(blueprintQualityAudits)
    .values({
      versionId: createdVer.id,
      passed: audit.passed,
      scorePct: audit.scorePct,
      checksJson: audit.checks as unknown as Array<Record<string, unknown>>,
      auditorType: "deterministic",
      auditedByUserId: input.userId,
    })
    .returning();

  return {
    ok: true as const,
    notice,
    version: {
      ...createdVer,
      payload: basePayload,
      latestAudit: savedAudit,
    },
  };
}

export async function updateDraftBlueprintVersion(input: {
  versionId: number;
  userId: number;
  payload?: LessonBlueprintPayload;
  lockedSections?: string[];
  changeSummary?: string;
  status?: "draft" | "in_review";
}) {
  const rows = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.id, input.versionId))
    .limit(1);

  if (rows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到对应蓝图版本。" };
  }
  const existing = rows[0];
  if (existing.status === "published") {
    return {
      ok: false as const,
      status: 400,
      error: "线上已发布版本不可直接原地覆盖，请先基于它起草新草案版本。",
    };
  }

  const nextPayload = input.payload ?? (existing.payloadJson as unknown as LessonBlueprintPayload);
  const nextLocked = input.lockedSections ?? existing.lockedSectionsJson;
  const nextStatus: BlueprintVersionStatus = input.status ?? (existing.status as BlueprintVersionStatus);

  const [updated] = await db
    .update(lessonBlueprintVersions)
    .set({
      payloadJson: nextPayload as unknown as Record<string, unknown>,
      lockedSectionsJson: nextLocked,
      changeSummary: input.changeSummary ?? existing.changeSummary,
      status: nextStatus,
      reviewedByUserId: nextStatus === "in_review" ? input.userId : existing.reviewedByUserId,
    })
    .where(eq(lessonBlueprintVersions.id, input.versionId))
    .returning();

  const audit = runDeterministicBlueprintQualityAudit(nextPayload);
  const [savedAudit] = await db
    .insert(blueprintQualityAudits)
    .values({
      versionId: updated.id,
      passed: audit.passed,
      scorePct: audit.scorePct,
      checksJson: audit.checks as unknown as Array<Record<string, unknown>>,
      auditorType: "deterministic",
      auditedByUserId: input.userId,
    })
    .returning();

  return {
    ok: true as const,
    version: {
      ...updated,
      payload: nextPayload,
      latestAudit: savedAudit,
    },
  };
}

export async function runAndSaveBlueprintQualityAudit(versionId: number, userId: number) {
  const rows = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.id, versionId))
    .limit(1);

  if (rows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到蓝图版本。" };
  }
  const ver = rows[0];
  const payload = ver.payloadJson as unknown as LessonBlueprintPayload;
  const report = runDeterministicBlueprintQualityAudit(payload);

  const [savedAudit] = await db
    .insert(blueprintQualityAudits)
    .values({
      versionId: ver.id,
      passed: report.passed,
      scorePct: report.scorePct,
      checksJson: report.checks as unknown as Array<Record<string, unknown>>,
      auditorType: "deterministic",
      auditedByUserId: userId,
    })
    .returning();

  return { ok: true as const, audit: savedAudit, report };
}

export async function publishBlueprintVersion(versionId: number, userId: number) {
  const rows = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.id, versionId))
    .limit(1);

  if (rows.length === 0) {
    return { ok: false as const, status: 404, error: "未找到待发布蓝图版本。" };
  }
  const target = rows[0];
  const payload = target.payloadJson as unknown as LessonBlueprintPayload;

  // Always run deterministic quality gate immediately before publishing
  const auditReport = runDeterministicBlueprintQualityAudit(payload);
  await db.insert(blueprintQualityAudits).values({
    versionId: target.id,
    passed: auditReport.passed,
    scorePct: auditReport.scorePct,
    checksJson: auditReport.checks as unknown as Array<Record<string, unknown>>,
    auditorType: "deterministic",
    auditedByUserId: userId,
  });

  if (!auditReport.passed) {
    return {
      ok: false as const,
      status: 400,
      error: "五维质量门禁未通过，已拦截发布。请先修复阻塞项后再试。",
      report: auditReport,
    };
  }

  // Archive any currently published versions for this blueprint
  await db
    .update(lessonBlueprintVersions)
    .set({ status: "archived" })
    .where(
      and(
        eq(lessonBlueprintVersions.blueprintId, target.blueprintId),
        eq(lessonBlueprintVersions.status, "published")
      )
    );

  const cleanLabel = target.versionLabel.replace(/-draft$/i, "");
  const [published] = await db
    .update(lessonBlueprintVersions)
    .set({
      versionLabel: cleanLabel,
      status: "published",
      reviewedByUserId: userId,
      publishedAt: new Date(),
    })
    .where(eq(lessonBlueprintVersions.id, target.id))
    .returning();

  await db
    .update(lessonBlueprints)
    .set({
      publishedVersionId: published.id,
      title: payload.title,
      updatedAt: new Date(),
    })
    .where(eq(lessonBlueprints.id, target.blueprintId));

  return {
    ok: true as const,
    publishedVersion: published,
    auditReport,
  };
}

export async function getBlueprintVersionForStaffExport(versionId: number) {
  await ensureSeededBlueprints();
  const rows = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.id, versionId))
    .limit(1);

  if (rows.length === 0) {
    return null;
  }
  const version = rows[0];
  const audits = await db
    .select()
    .from(blueprintQualityAudits)
    .where(eq(blueprintQualityAudits.versionId, version.id))
    .orderBy(desc(blueprintQualityAudits.id))
    .limit(1);

  return {
    version,
    payload: version.payloadJson as unknown as LessonBlueprintPayload,
    auditSummary: audits[0]
      ? { passed: audits[0].passed, scorePct: audits[0].scorePct }
      : null,
  };
}

export async function getPublishedBlueprintForStaffExport(moduleId: string) {
  await ensureSeededBlueprints();
  const bps = await db
    .select()
    .from(lessonBlueprints)
    .where(eq(lessonBlueprints.moduleId, moduleId))
    .limit(1);

  if (bps.length === 0) {
    return null;
  }
  const bp = bps[0];
  if (bp.publishedVersionId) {
    const byId = await getBlueprintVersionForStaffExport(bp.publishedVersionId);
    if (byId) return byId;
  }

  const versions = await db
    .select()
    .from(lessonBlueprintVersions)
    .where(eq(lessonBlueprintVersions.blueprintId, bp.id))
    .orderBy(desc(lessonBlueprintVersions.id))
    .limit(1);

  if (versions.length === 0) return null;
  return getBlueprintVersionForStaffExport(versions[0].id);
}

