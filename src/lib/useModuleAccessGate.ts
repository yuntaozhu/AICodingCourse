import { useAuth } from "@/context/authContextCore";
import { AccessPolicy } from "@/lib/accessPolicy";

/**
 * Shared AccessPolicy gate for learner surfaces that deep-link into modules.
 * Unlocked modules open normally; locked modules open billing (and inquiry for non-M1).
 */
export function useModuleAccessGate(onOpenBilling?: () => void) {
  const { session } = useAuth();
  const accessPolicy = AccessPolicy.from({
    hasPaidAccess: Boolean(session?.hasPaidAccess),
    unlockedModuleIds: session?.unlockedModuleIds,
    accessTier: session?.accessTier,
    isStaff: session?.accessTier === "staff" || Boolean(session?.isAdmin),
  });

  const openBilling = () => {
    if (onOpenBilling) {
      onOpenBilling();
      return;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("app:open-billing"));
    }
  };

  const openInquiry = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("app:navigate-anchor", {
          detail: { page: "home", anchorId: "inquiry" },
        })
      );
      window.dispatchEvent(new CustomEvent("app:open-inquiry"));
    }
  };

  const openModuleOrBilling = (
    moduleId: string,
    openModule: (moduleId: string) => void,
    options?: { alsoOpenInquiry?: boolean }
  ) => {
    if (accessPolicy.canAccessModule(moduleId)) {
      openModule(moduleId);
      return;
    }
    openBilling();
    // Blog soft-gate: optional inquiry for locked non-M1 modules.
    if (options?.alsoOpenInquiry && moduleId.trim().toLowerCase() !== "m1") {
      openInquiry();
    }
  };

  return { accessPolicy, openModuleOrBilling, openBilling, openInquiry };
}
