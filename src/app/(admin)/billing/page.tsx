import { requireAdminAuth } from "@/lib/auth/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { getMainDb } from "@/lib/db/main-db";

function formatDate(ts: number): string {
  if (!ts) return "—";
  return new Date(ts * 1000).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

function formatAmount(amount: number, currency: string): string {
  const symbol = currency === "usd" ? "$" : "¥";
  return `${symbol}${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`;
}

export default async function BillingPage() {
  await requireAdminAuth();

  const db = getMainDb();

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
      `SELECT u.email as user_email, 'stripe' as type, s.amount, s.currency, s.status, s.created_at as date, s.user_id
       FROM subscriptions s
       JOIN users u ON u.id = s.user_id
       UNION ALL
       SELECT u.email, 'alipay' as type, a.amount, 'cny' as currency, a.status, a.paid_at as date, a.user_id
       FROM alipay_orders a
       JOIN users u ON u.id = a.user_id
       WHERE a.status = 'paid'
       ORDER BY date DESC
       LIMIT 50`,
    )
    .all() as Record<string, unknown>[];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">账单概览</h2>
        <p className="text-sm text-neutral-400 mt-1">全局收入与订阅统计</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal text-neutral-400">总用户数</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{totalUsers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal text-neutral-400">有效订阅</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{activeSubs}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal text-neutral-400">本月新增</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{newSubsThisMonth}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal text-neutral-400">当前收入</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">
              {formatAmount(stripeRevenue, "usd")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">近期交易</CardTitle>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-neutral-500">暂无交易记录</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>时间</TableHead>
                  <TableHead>用户</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.map((tx, i) => (
                  <TableRow key={i}>
                    <TableCell className="text-sm text-neutral-400">
                      {formatDate(tx.date as number)}
                    </TableCell>
                    <TableCell>
                      <Link href={`/users/${tx.user_id}`} className="text-white hover:underline">
                        {tx.user_email as string}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tx.type === "stripe" ? "success" : "outline"}>
                        {tx.type as string}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-white">
                      {tx.amount
                        ? formatAmount(tx.amount as number, (tx.currency as string) || "usd")
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{(tx.status as string) || "—"}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
