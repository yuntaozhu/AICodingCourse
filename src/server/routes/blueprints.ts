import { Router, type Response } from "express";
import { z } from "zod";
import { type AuthedRequest, optionalAuth, requireAuth } from "../auth.ts";
import { getRequestAccessPolicy } from "../middleware/accessPolicy.ts";
import {
  canViewInstructorMaterials,
  isFreeTrialModule,
  normalizeModuleId,
} from "../services/curriculumService.ts";
import {
  createDraftBlueprintVersion,
  getBlueprintDetailForModule,
  getBlueprintVersionForStaffExport,
  getPublishedBlueprintForStaffExport,
  listPublishedBlueprints,
  publishBlueprintVersion,
  runAndSaveBlueprintQualityAudit,
  updateDraftBlueprintVersion,
} from "../services/blueprintService.ts";
import {
  generateBlueprintPptxBuffer,
  sanitizePptxFilename,
} from "../services/pptxExportService.ts";
import type { LessonBlueprintPayload } from "../../data/lessonBlueprints.ts";

export const blueprintsRouter = Router();

// Unified LessonBlueprint Read Endpoints (role-sanitized: strips instructorPrompt, speakerNotes & answerIndex for learners)
blueprintsRouter.get("/api/blueprints", optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const isStaff = canViewInstructorMaterials(req.authContext);
    const access = await getRequestAccessPolicy(req);
    const items = await listPublishedBlueprints(isStaff);
    const visible = isStaff
      ? items
      : items.filter(
          (bp) => isFreeTrialModule(bp.moduleId) || access.hasModuleAccess(bp.moduleId)
        );
    res.json({ ok: true, blueprints: visible });
  } catch (err) {
    console.error("[/api/blueprints GET] error:", err);
    res.status(500).json({ error: "加载统一课程蓝图列表失败。" });
  }
});

blueprintsRouter.get("/api/blueprints/:moduleId", optionalAuth, async (req: AuthedRequest, res: Response) => {
  const rawModuleId = String(req.params.moduleId || "").trim();
  if (!rawModuleId) {
    res.status(400).json({ error: "缺少模块 ID。" });
    return;
  }
  const moduleId = normalizeModuleId(rawModuleId);
  try {
    const isStaff = canViewInstructorMaterials(req.authContext);
    const access = await getRequestAccessPolicy(req);
    if (!isStaff && !isFreeTrialModule(moduleId) && !access.hasModuleAccess(moduleId)) {
      res.status(403).json({ error: "当前账号未解锁该模块课程蓝图。" });
      return;
    }
    const detail = await getBlueprintDetailForModule(moduleId, isStaff);
    if (!detail) {
      res.status(404).json({ error: "未找到对应模块的课程蓝图。" });
      return;
    }
    res.json({ ok: true, ...detail });
  } catch (err) {
    console.error("[/api/blueprints/:moduleId GET] error:", err);
    res.status(500).json({ error: "加载模块课程蓝图失败。" });
  }
});

// Teacher-Controlled AI Content Production Pipeline (Draft -> Human Review -> 5-Gate Audit -> Publish / Rollback)
const createDraftBlueprintSchema = z.object({
  sourceNotes: z.string().max(4000).optional().default(""),
  targetFocus: z.string().max(300).optional().default(""),
  targetPhaseId: z.string().max(80).optional(),
  useAiDraft: z.boolean().default(true),
});

blueprintsRouter.post(
  "/api/staff/blueprints/:moduleId/draft",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师或教务管理员可创建课程蓝图草案。" });
      return;
    }
    const parsed = createDraftBlueprintSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "草案参数无效。" });
      return;
    }
    try {
      const result = await createDraftBlueprintVersion({
        moduleId: String(req.params.moduleId || "").trim(),
        userId: req.authContext!.user.id,
        ...parsed.data,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.status(201).json(result);
    } catch (err) {
      console.error("[/api/staff/blueprints/:moduleId/draft POST] error:", err);
      res.status(500).json({ error: "创建蓝图草案版本失败。" });
    }
  }
);

const updateDraftBlueprintSchema = z.object({
  payload: z.record(z.string(), z.unknown()).optional(),
  lockedSections: z.array(z.string().max(80)).optional(),
  changeSummary: z.string().max(400).optional(),
  status: z.enum(["draft", "in_review"]).optional(),
});

blueprintsRouter.patch(
  "/api/staff/blueprint-versions/:versionId",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师或教务管理员可审修蓝图草案。" });
      return;
    }
    const versionId = Number(req.params.versionId);
    const parsed = updateDraftBlueprintSchema.safeParse(req.body);
    if (!Number.isInteger(versionId) || versionId <= 0 || !parsed.success) {
      res.status(400).json({ error: "蓝图版本 ID 或修订参数无效。" });
      return;
    }
    try {
      const result = await updateDraftBlueprintVersion({
        versionId,
        userId: req.authContext!.user.id,
        payload: parsed.data.payload as unknown as LessonBlueprintPayload | undefined,
        lockedSections: parsed.data.lockedSections,
        changeSummary: parsed.data.changeSummary,
        status: parsed.data.status,
      });
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/staff/blueprint-versions/:id PATCH] error:", err);
      res.status(500).json({ error: "保存蓝图修订失败。" });
    }
  }
);

blueprintsRouter.post(
  "/api/staff/blueprint-versions/:versionId/audit",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师或教务管理员可运行蓝图质量门禁。" });
      return;
    }
    const versionId = Number(req.params.versionId);
    if (!Number.isInteger(versionId) || versionId <= 0) {
      res.status(400).json({ error: "蓝图版本 ID 无效。" });
      return;
    }
    try {
      const result = await runAndSaveBlueprintQualityAudit(versionId, req.authContext!.user.id);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/staff/blueprint-versions/:id/audit POST] error:", err);
      res.status(500).json({ error: "执行质量门禁检查失败。" });
    }
  }
);

blueprintsRouter.post(
  "/api/staff/blueprint-versions/:versionId/publish",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师或教务管理员可发布或回滚课程蓝图。" });
      return;
    }
    const versionId = Number(req.params.versionId);
    if (!Number.isInteger(versionId) || versionId <= 0) {
      res.status(400).json({ error: "蓝图版本 ID 无效。" });
      return;
    }
    try {
      const result = await publishBlueprintVersion(versionId, req.authContext!.user.id);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error, report: result.report });
        return;
      }
      res.json(result);
    } catch (err) {
      console.error("[/api/staff/blueprint-versions/:id/publish POST] error:", err);
      res.status(500).json({ error: "发布蓝图版本失败。" });
    }
  }
);

blueprintsRouter.get(
  "/api/staff/blueprint-versions/:versionId/export-pptx",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师或教务管理员可导出课程 PPTX 讲义包。" });
      return;
    }
    const versionId = Number(req.params.versionId);
    if (!Number.isInteger(versionId) || versionId <= 0) {
      res.status(400).json({ error: "蓝图版本 ID 无效。" });
      return;
    }
    try {
      const record = await getBlueprintVersionForStaffExport(versionId);
      if (!record) {
        res.status(404).json({ error: "未找到对应的蓝图版本。" });
        return;
      }
      const buffer = await generateBlueprintPptxBuffer({
        payload: record.payload,
        versionLabel: record.version.versionLabel,
        auditSummary: record.auditSummary,
        includeInstructorNotes: true,
      });
      const filename = sanitizePptxFilename(
        record.payload.moduleId,
        record.version.versionLabel
      );
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
      );
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (err) {
      console.error("[/api/staff/blueprint-versions/:id/export-pptx GET] error:", err);
      res.status(500).json({ error: "导出可编辑 PPTX 失败。" });
    }
  }
);

blueprintsRouter.get(
  "/api/staff/blueprints/:moduleId/export-pptx",
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    if (!canViewInstructorMaterials(req.authContext)) {
      res.status(403).json({ error: "仅授权讲师或教务管理员可导出课程 PPTX 讲义包。" });
      return;
    }
    const moduleId = String(req.params.moduleId || "").trim();
    try {
      const record = await getPublishedBlueprintForStaffExport(moduleId);
      if (!record) {
        res.status(404).json({ error: "未找到对应模块的已发布课程蓝图。" });
        return;
      }
      const buffer = await generateBlueprintPptxBuffer({
        payload: record.payload,
        versionLabel: record.version.versionLabel,
        auditSummary: record.auditSummary,
        includeInstructorNotes: true,
      });
      const filename = sanitizePptxFilename(
        record.payload.moduleId,
        record.version.versionLabel
      );
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
      );
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (err) {
      console.error("[/api/staff/blueprints/:moduleId/export-pptx GET] error:", err);
      res.status(500).json({ error: "导出模块 PPTX 失败。" });
    }
  }
);
