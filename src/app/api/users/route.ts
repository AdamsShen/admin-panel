import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { getMainDb } from "@/lib/db/main-db";

export async function GET(request: NextRequest) {
  const result = await requireAdminApi();
  if (result.error) return result.error;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const plan = searchParams.get("plan") || "";
  const status = searchParams.get("status") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = Math.min(parseInt(searchParams.get("limit") || "20", 10), 100);
  const offset = (page - 1) * limit;

  const db = getMainDb();

  try {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (q) {
      conditions.push("(u.email LIKE ? OR u.name LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }
    if (plan) {
      conditions.push("u.plan = ?");
      params.push(plan);
    }
    if (status === "active") {
      conditions.push("s.status = 'active' AND s.current_period_end > unixepoch()");
    } else if (status === "canceled") {
      conditions.push("s.status = 'canceled'");
    } else if (status === "none") {
      conditions.push("s.id IS NULL");
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countRow = db
      .prepare(
        `SELECT COUNT(DISTINCT u.id) as total FROM users u LEFT JOIN subscriptions s ON s.user_id = u.id ${where}`,
      )
      .get(...params) as { total: number };

    const users = db
      .prepare(
        `SELECT DISTINCT u.id, u.email, u.name, u.plan, u.created_at, s.status as sub_status
         FROM users u
         LEFT JOIN subscriptions s ON s.user_id = u.id
         ${where}
         ORDER BY u.created_at DESC
         LIMIT ? OFFSET ?`,
      )
      .all(...params, limit, offset);

    return NextResponse.json({
      users,
      total: countRow.total,
      page,
      limit,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
