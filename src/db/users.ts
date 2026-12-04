import { eq } from "drizzle-orm";
import { db, withDbRetry } from "./index.ts";
import { userRoles, users } from "./schema.ts";

export async function getOrCreateUser(input: {
  uid: string;
  email: string;
  phone?: string | null;
  displayName?: string;
  avatarUrl?: string;
}) {
  try {
    return await withDbRetry(async () => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const cleanedDisplayName = input.displayName?.trim();
      const setPayload: {
        email: string;
        displayName?: string;
        avatarUrl?: string;
        updatedAt: Date;
        phone?: string | null;
      } = {
        email: normalizedEmail,
        updatedAt: new Date(),
      };
      if (cleanedDisplayName) {
        setPayload.displayName = cleanedDisplayName;
      }
      if (input.avatarUrl) {
        setPayload.avatarUrl = input.avatarUrl;
      }
      if (input.phone !== undefined) {
        setPayload.phone = input.phone;
      }

      const result = await db
        .insert(users)
        .values({
          uid: input.uid,
          email: normalizedEmail,
          phone: input.phone ?? null,
          displayName: cleanedDisplayName || "",
          avatarUrl: input.avatarUrl ?? "",
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: setPayload,
        })
        .returning();

      const user = result[0];

      // Ensure baseline 'learner' role exists
      await db
        .insert(userRoles)
        .values({
          userId: user.id,
          role: "learner",
        })
        .onConflictDoNothing();

      // Auto-elevate configured ADMIN_EMAIL if set in environment (skip synthetic .local placeholders)
      const adminEmails = (process.env.ADMIN_EMAIL || "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (!normalizedEmail.endsWith(".local") && adminEmails.includes(normalizedEmail)) {
        await db
          .insert(userRoles)
          .values({
            userId: user.id,
            role: "admin",
          })
          .onConflictDoNothing();
      }

      return user;
    });
  } catch (error) {
    console.error("Database user upsert failed:", error);
    throw new Error("Failed to resolve user account.", { cause: error });
  }
}

export async function getUserRoles(userId: number): Promise<string[]> {
  try {
    return await withDbRetry(async () => {
      const rows = await db
        .select({ role: userRoles.role })
        .from(userRoles)
        .where(eq(userRoles.userId, userId));
      return rows.map((r) => r.role);
    });
  } catch (error) {
    console.error("Database role lookup failed:", error);
    throw new Error("Failed to read user roles.", { cause: error });
  }
}
