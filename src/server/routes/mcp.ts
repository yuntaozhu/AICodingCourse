import { Router, type Response } from "express";
import { type AuthedRequest, optionalAuth } from "../auth.ts";
import { getRequestAccessPolicy } from "../middleware/accessPolicy.ts";
import {
  canViewInstructorMaterials,
  isFreeTrialModule,
  normalizeModuleId,
} from "../services/curriculumService.ts";
import { getCoursewareMcpCatalog } from "../services/lectureMdService.ts";

export const mcpRouter = Router();

mcpRouter.all("/api/mcp/courseware", optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const rawModuleId =
      typeof req.query.moduleId === "string"
        ? req.query.moduleId
        : typeof req.body?.moduleId === "string"
        ? req.body.moduleId
        : undefined;
    const moduleId = rawModuleId ? normalizeModuleId(rawModuleId) : undefined;
    const access = await getRequestAccessPolicy(req);
    const isStaff = canViewInstructorMaterials(req.authContext);
    if (moduleId) {
      if (!isFreeTrialModule(moduleId) && !access.hasModuleAccess(moduleId) && !isStaff) {
        res.status(403).json({ error: "当前账号未解锁该模块 MCP 规则契约。" });
        return;
      }
      const payload = getCoursewareMcpCatalog(moduleId);
      if (!payload) {
        res.status(404).json({ error: "未找到目标模块 MCP 契约。" });
        return;
      }
      res.json({ ok: true, mode: "read_only_anti_injection", ...payload });
      return;
    }
    // Catalog listing requires login; anonymous callers must request a free-trial moduleId.
    if (!req.authContext && !isStaff) {
      res.status(401).json({
        error: "列出 MCP 契约目录需先登录；未登录时可指定免费试学 moduleId 查询单模块契约。",
      });
      return;
    }
    const allModules = getCoursewareMcpCatalog() as Array<{ moduleId?: string }>;
    const visible = isStaff
      ? allModules
      : allModules.filter((m) => {
          const id = String(m.moduleId || "").toLowerCase();
          return isFreeTrialModule(id) || access.hasModuleAccess(id);
        });
    res.json({
      ok: true,
      mode: "read_only_anti_injection",
      modules: visible,
    });
  } catch (err) {
    console.error("[/api/mcp/courseware] error:", err);
    res.status(500).json({ error: "读取只读防注入 MCP 契约失败。" });
  }
});
