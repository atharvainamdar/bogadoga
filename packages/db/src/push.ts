import { getDb } from "./client";
import { migrateSQLiteSchema } from "./migrate-sqlite";
import * as schema from "./schema/index";

/**
 * Creates/updates the local SQLite schema from the Drizzle definitions.
 * Falls back to a plain SQLite creator when drizzle-kit push is unavailable
 * or flaky in a local executor environment.
 */
export async function pushDb() {
  const db = getDb();
  try {
    const { pushSQLiteSchema } = await import("drizzle-kit/api");
    const { apply, statementsToExecute } = await pushSQLiteSchema(schema, db as never);
    await apply();
    console.log(`[db:push] applied ${statementsToExecute.length} statement(s).`);
  } catch (err) {
    console.warn("[db:push] drizzle-kit push failed; falling back to local SQLite schema creator.");
    console.warn(err instanceof Error ? err.message : err);
    const count = migrateSQLiteSchema(db);
    console.log(`[db:push] fallback applied ${count} statement(s).`);
  }
}

pushDb().catch((err) => {
  console.error(err);
  process.exit(1);
});
