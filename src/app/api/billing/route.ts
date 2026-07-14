import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { getMainDb } from "@/lib/db/main-db";

export async function GET() {
  const result = await requireAdminApi();
  if (result.error) return result.error;

  const db = getMainDb();

  try {
    const totalUsers = (
      db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number }
    ).count;

    const activeSubs = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM subscriptions WHERE status IN ('active','trialing') AND current_period_end > unixepoch()",
        )
        .get() as { count: number }
    ).count;

    const monthStart = Math.floor(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() / 1000,
    );

    const newSubsThisMonth = (
      db
        .prepare("SELECT COUNT(*) as count FROM subscriptions WHERE created_at >= ?")
        .get(monthStart) as { count: number }
    ).count;

    const stripeRevenue = (
      db
        .prepare(
          "SELECT COALESCE(SUM(amount), 0) as total FROM subscriptions WHERE status IN ('active','trialing')",
        )
        .get() as { total: number }
    ).total;

    const recentTransactions = db
      .prepare(
        `SELECT u.email as user_email, 'stripe' as type, s.amount, s.currency, s.status, s.created_at as date, s.stripe_subscription_id as ref_id, s.user_id
         FROM subscriptions s
         JOIN users u ON u.id = s.user_id
         UNION ALL
         SELECT u.email, 'alipay' as type, a.amount, 'cny' as currency, a.status, a.paid_at as date, a.out_trade_no as ref_id, a.user_id
         FROM alipay_orders a
         JOIN users u ON u.id = a.user_id
         WHERE a.status = 'paid'
         ORDER BY date DESC
         LIMIT 50`,
      )
      .all();

    return NextResponse.json({
      stats: {
        totalUsers,
        activeSubs,
        newSubsThisMonth,
        stripeRevenue,
      },
      recentTransactions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
