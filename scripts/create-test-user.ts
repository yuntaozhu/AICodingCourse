import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, pool } from "../src/db/index.ts";
import { userRoles } from "../src/db/schema.ts";
import { registerWithPassword } from "../src/server/services/passwordAuthService.ts";

async function main() {
  const args = process.argv.slice(2);
  const isAdmin = args.includes("--admin");
  const positional = args.filter((a) => !a.startsWith("--"));

  const username = positional[0];
  const password = positional[1];
  const displayName = positional[2] || username;

  if (!username || !password) {
    console.error("Usage: npx tsx scripts/create-test-user.ts <username> <password> [displayName] [--admin]");
    process.exit(1);
  }

  const res = await registerWithPassword({ username, password, displayName });
  if (res.ok === false) {
    console.error(`Failed (${res.status}): ${res.error}`);
    process.exit(1);
  }

  if (isAdmin) {
    const existingRole = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.userId, res.user.id))
      .limit(1);
    if (existingRole.length === 0) {
      await db.insert(userRoles).values({
        userId: res.user.id,
        role: "admin",
      });
    }
  }

  console.log(
    `Created test user: id=${res.user.id} username=${username} role=${isAdmin ? "admin" : "learner"}`
  );
  await pool?.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
