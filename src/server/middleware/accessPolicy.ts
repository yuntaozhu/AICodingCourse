import type { NextFunction, Response } from "express";
import type { AuthContext, AuthedRequest } from "../auth.ts";
import {
  resolveUserEntitlementSnapshot,
  type EvaluatedAccessPolicy,
  type EntitlementPolicyRecord,
} from "../services/entitlementService.ts";

/** Resolved entitlement/access snapshot for the current request's user (or anonymous). */
export type RequestAccessPolicy = EvaluatedAccessPolicy & {
  entitlements: EntitlementPolicyRecord[];
};

/**
 * One resolution per authenticated request: `AuthContext` objects are created per request
 * (see `resolveAuthFromHeader`), so keying a WeakMap on them dedupes concurrent and repeated
 * lookups (e.g. route handler + `hasActiveCourseEntitlement`) without leaking memory.
 */
const policyByAuthContext = new WeakMap<AuthContext, Promise<RequestAccessPolicy>>();

export function getAccessPolicyForAuth(
  authContext: AuthContext | undefined
): Promise<RequestAccessPolicy> {
  if (!authContext) {
    // Anonymous evaluation is pure (no DB access) — nothing worth caching.
    return resolveUserEntitlementSnapshot(undefined);
  }
  let pending = policyByAuthContext.get(authContext);
  if (!pending) {
    pending = resolveUserEntitlementSnapshot(authContext);
    policyByAuthContext.set(authContext, pending);
    // Do not cache failures: allow a retry later in the same request.
    pending.catch(() => {
      if (policyByAuthContext.get(authContext) === pending) {
        policyByAuthContext.delete(authContext);
      }
    });
  }
  return pending;
}

/** Drop the memoized policy — call after mutating entitlements inside a request. */
export function invalidateAccessPolicy(req: AuthedRequest): void {
  if (req.authContext) policyByAuthContext.delete(req.authContext);
  delete req.accessPolicy;
}

/** Lazily resolve (and attach) `req.accessPolicy`. Safe to call many times per request. */
export async function getRequestAccessPolicy(req: AuthedRequest): Promise<RequestAccessPolicy> {
  if (req.accessPolicy) return req.accessPolicy;
  const policy = await getAccessPolicyForAuth(req.authContext);
  req.accessPolicy = policy;
  return policy;
}

/**
 * Eager middleware variant: mount after `optionalAuth` / `requireAuth` on routes that always
 * need entitlements so handlers can read `req.accessPolicy` directly.
 */
export async function attachAccessPolicy(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await getRequestAccessPolicy(req);
    next();
  } catch (err) {
    console.error("[attachAccessPolicy] failed to resolve access policy:", err);
    res.status(500).json({ error: "权益信息解析失败，请稍后重试。" });
  }
}
