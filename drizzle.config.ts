import type { Config } from "drizzle-kit";

export default {
  schema: "./src/lib/db/admin-schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.ADMIN_DB_PATH || "./data/admin.sqlite",
  },
} satisfies Config;
