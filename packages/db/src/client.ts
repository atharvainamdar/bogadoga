import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as schema from "./schema/index";

const here = dirname(fileURLToPath(import.meta.url));

export function defaultDbPath(): string {
  return process.env.BOGADOGA_DB_PATH ?? join(here, "..", "data", "bogadoga.db");
}

export type Db = BetterSQLite3Database<typeof schema>;

let singleton: Db | null = null;

export function getDb(): Db {
  if (singleton) return singleton;
  const path = defaultDbPath();
  mkdirSync(dirname(path), { recursive: true });
  const sqlite = new Database(path);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  singleton = drizzle(sqlite, { schema });
  return singleton;
}

export { schema };
