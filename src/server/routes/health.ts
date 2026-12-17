import express, { Router, type Request, type Response } from "express";
import { sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { AI_MODEL_ID } from "../services/aiService.ts";
import { CURRICULUM_VERSION } from "../services/curriculumService.ts";
import { getBlobReadWriteToken } from "../config/blob.ts";
import { CSP_REPORT_PATH } from "../middleware/securityHeaders.ts";

export const healthRouter = Router();

healthRouter.get("/api/health", async (req: Request, res: Response) => {
  let dbOk: boolean | undefined;
  if (req.query.db === "1") {
    try {
      await db.execute(sql`select 1`);
      dbOk = true;
    } catch (err) {
      console.error("[/api/health] DB probe failed:", err);
      dbOk = false;
    }
  }
  const { isSessionSecretConfigured } = await import("../services/tokenService.ts");
  res.json({
    ok: true,
    ...(dbOk !== undefined ? { dbOk } : {}),
    model: AI_MODEL_ID,
    sessionSecretConfigured: isSessionSecretConfigured(),
    blobUploadEnabled: Boolean(getBlobReadWriteToken()),
    curriculumVersion: CURRICULUM_VERSION,
  });
});

// CSP violation sink (browsers POST application/csp-report or application/reports+json).
healthRouter.post(
  CSP_REPORT_PATH,
  express.json({
    type: ["application/csp-report", "application/reports+json", "application/json"],
    limit: "16kb",
  }),
  (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | Array<Record<string, unknown>> | undefined;
    const report = Array.isArray(body) ? body[0]?.body : (body?.["csp-report"] ?? body);
    console.warn("[csp-report]", JSON.stringify(report ?? {}).slice(0, 1000));
    res.status(204).end();
  }
);
