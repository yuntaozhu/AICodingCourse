import { cpSync } from "node:fs";
import { execSync } from "node:child_process";
import process from "node:process";
import { build } from "esbuild";

console.log("[vercel-build] Building courses index SSOT...");
execSync("node scripts/build-courses-index.mjs", { stdio: "inherit" });

execSync("npx vite build", { stdio: "inherit" });

console.log("[vercel-build] Copying _source-kb static assets to dist/source-kb for CDN serving...");
cpSync("src/server/data/lectures/_source-kb", "dist/source-kb", { recursive: true });

console.log("[vercel-build] Bundling Express API server for Vercel Functions...");
await build({
  entryPoints: ["src/server/app.ts"],
  outfile: "dist-server/app.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  packages: "external",
  sourcemap: true,
});

const shouldRunDbPush = process.env.RUN_DB_PUSH === "1";
const hasVercelPostgres = Boolean(
  process.env.DATABASE_URL_UNPOOLED ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL ||
    process.env.PGHOST ||
    process.env.PGHOST_UNPOOLED ||
    process.env.POSTGRES_HOST
);
const hasCloudSql = Boolean(process.env.SQL_HOST);

if (shouldRunDbPush && hasVercelPostgres && !hasCloudSql) {
  console.log(
    "[vercel-build] RUN_DB_PUSH=1 detected. Syncing Drizzle schema..."
  );
  execSync(
    "npx drizzle-kit push --config=src/db/drizzle.vercel.config.ts --force",
    {
      stdio: "inherit",
    }
  );
} else {
  console.log(
    "[vercel-build] Skipping automatic drizzle-kit push (set RUN_DB_PUSH=1 to sync schema during build)."
  );
}
