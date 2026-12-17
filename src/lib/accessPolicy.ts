export type AccessPolicyInput = {
  hasPaidAccess?: boolean;
  unlockedModuleIds?: string[] | null;
  accessTier?: string | null;
  isStaff?: boolean;
};

export class AccessPolicy {
  constructor(private input: AccessPolicyInput) {}

  static from(input: AccessPolicyInput) {
    return new AccessPolicy(input);
  }

  canAccessModule(moduleId: string): boolean {
    const id = moduleId.toLowerCase();
    if (id === "m1") return true;
    if (this.input.isStaff) return true;
    if (this.input.hasPaidAccess && this.input.accessTier !== "single_course") return true;
    const unlocked = new Set((this.input.unlockedModuleIds || []).map((x) => x.toLowerCase()));
    return unlocked.has(id);
  }

  lockReason(moduleId: string): string {
    if (this.canAccessModule(moduleId)) return "";
    return "该模块需开通对应课程权益后访问。";
  }
}
