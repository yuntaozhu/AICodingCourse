import { createHash } from "node:crypto";
import type { Request, Response } from "express";

function etagMatches(ifNoneMatch: string | undefined, etag: string): boolean {
  if (!ifNoneMatch) return false;
  if (ifNoneMatch.trim() === "*") return true;
  const weak = (v: string) => v.trim().replace(/^W\//, "");
  return ifNoneMatch.split(",").some((candidate) => weak(candidate) === weak(etag));
}

/**
 * Send a JSON body with a content-derived ETag and a Cache-Control policy, replying 304
 * when the client's `If-None-Match` still matches.
 */
export function sendJsonWithEtag(
  req: Request,
  res: Response,
  body: unknown,
  options: { cacheControl: string; vary?: string }
): void {
  const payload = JSON.stringify(body);
  const etag = `"${createHash("sha1").update(payload).digest("base64url")}"`;
  res.setHeader("ETag", etag);
  res.setHeader("Cache-Control", options.cacheControl);
  if (options.vary) res.vary(options.vary);
  if (etagMatches(req.headers["if-none-match"], etag)) {
    res.status(304).end();
    return;
  }
  res.type("application/json").send(payload);
}
