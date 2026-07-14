import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as adminSchema from "./admin-schema";
import path from "path";
import fs from "fs";

const dbPath =
  process.env.ADMIN_DB_PATH || path.join(process.cwd(), "data", "admin.sqlite");

// 确保 data 目录存在
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const adminDb = drizzle(sqlite, { schema: adminSchema });
