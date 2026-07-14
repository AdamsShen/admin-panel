import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dbPath =
  process.env.MAIN_DB_PATH ||
  path.join(process.cwd(), "..", "ai-comic-builder", "data", "aicomic.db");

let _sqlite: Database.Database | null = null;

export function getMainDb(): Database.Database {
  if (!_sqlite) {
    const resolved = path.resolve(dbPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Main database not found at ${resolved}`);
    }
    _sqlite = new Database(resolved);
    _sqlite.pragma("journal_mode = WAL");
    _sqlite.pragma("foreign_keys = ON");
  }
  return _sqlite;
}
