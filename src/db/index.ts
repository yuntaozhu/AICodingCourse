import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.ts";

declare global {
  var _postgresPool: Pool | undefined;
}

export function resolvePostgresPoolConfig(env: NodeJS.ProcessEnv) {
  if (!env.SQL_HOST) {
    const connectionString =
      env.DATABASE_URL ||
      env.POSTGRES_URL ||
      env.POSTGRES_PRISMA_URL ||
      env.POSTGRES_URL_NON_POOLING;

    if (connectionString) {
      const isRemoteTls =
        !connectionString.includes("localhost") &&
        !connectionString.includes("127.0.0.1") &&
        !connectionString.includes("socket");

      return {
        connectionString,
        ...(isRemoteTls ? { ssl: { rejectUnauthorized: true } } : {}),
        max: isRemoteTls ? 5 : 10,
        connectionTimeoutMillis: 15000,
      };
    }
  }

  const host = env.SQL_HOST || env.PGHOST || env.POSTGRES_HOST;
  const user = env.SQL_USER || env.PGUSER || env.POSTGRES_USER;
  const password = env.SQL_PASSWORD || env.PGPASSWORD || env.POSTGRES_PASSWORD;
  const database =
    env.SQL_DB_NAME || env.PGDATABASE || env.POSTGRES_DATABASE;

  const isRemoteTlsHost = Boolean(
    host &&
      !host.startsWith("/") &&
      host !== "localhost" &&
      host !== "127.0.0.1"
  );

  return {
    host,
    user,
    password,
    database,
    ...(isRemoteTlsHost ? { ssl: { rejectUnauthorized: true } } : {}),
    max: isRemoteTlsHost ? 5 : 10,
    connectionTimeoutMillis: 15000,
  };
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      ...resolvePostgresPoolConfig(process.env),
      idleTimeoutMillis: 15000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
      allowExitOnIdle: false,
    });

    global._postgresPool.on("error", (err) => {
      if (isTransientPgConnectionError(err)) {
        console.warn("[db] Idle SQL pool client closed by upstream; pool will reconnect on next query.");
        return;
      }
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};

export function isTransientPgConnectionError(err: unknown): boolean {
  let current: unknown = err;
  for (let depth = 0; depth < 4 && current; depth++) {
    if (typeof current === "object") {
      const rec = current as { message?: unknown; code?: unknown; cause?: unknown };
      const code = typeof rec.code === "string" ? rec.code : "";
      const msg = typeof rec.message === "string" ? rec.message : "";
      if (
        code === "ECONNRESET" ||
        code === "EPIPE" ||
        code === "ETIMEDOUT" ||
        code === "ECONNREFUSED" ||
        code === "57P01" ||
        code === "57P02" ||
        code === "57P03" ||
        code === "08000" ||
        code === "08003" ||
        code === "08006" ||
        /Connection terminated unexpectedly|Client has encountered a connection error|terminating connection due to administrator command|ECONNRESET|socket hang up/i.test(
          msg
        )
      ) {
        return true;
      }
      current = rec.cause;
    } else {
      break;
    }
  }
  return false;
}

export async function withDbRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (attempt >= maxRetries || !isTransientPgConnectionError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)));
    }
  }
  throw lastError;
}

const pool = createPool();

export const db = drizzle(pool, { schema });
