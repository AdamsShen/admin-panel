import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { adminDb } from "@/lib/db/admin-db";
import * as adminSchema from "@/lib/db/admin-schema";

export const auth = betterAuth({
  database: drizzleAdapter(adminDb, {
    provider: "sqlite",
    schema: adminSchema,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3002",
  ],
});
