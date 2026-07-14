"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Loader2 } from "lucide-react";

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

const statusVariant: Record<string, "success" | "default" | "secondary" | "outline"> = {
  active: "success",
  trialing: "success",
  past_due: "default",
  canceled: "secondary",
  unpaid: "default",
  paid: "success",
};

interface Props {
  userId: string;
  user: Record<string, unknown>;
  subs: Record<string, unknown>[];
  alipay: Record<string, unknown>[];
}

export function UserDetailClient({ userId, user, subs, alipay }: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState((user.plan as string) || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function savePlan() {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan || null }),
      });
      if (!res.ok) throw new Error("保存失败");
      setMessage("保存成功");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("确认删除此用户及其所有关联数据？此操作不可撤销。")) return;
    try {
      const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("删除失败");
      router.push("/users");
    } catch {
      alert("删除失败");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-bold text-white">用户详情</h2>
      </div>

      {/* 基本信息 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">基本信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">邮箱</span>
              <p className="text-white mt-0.5">{user.email as string}</p>
            </div>
            <div>
              <span className="text-neutral-500">名称</span>
              <p className="text-white mt-0.5">{(user.name as string) || "—"}</p>
            </div>
            <div>
              <span className="text-neutral-500">注册时间</span>
              <p className="text-white mt-0.5">{formatDate(user.created_at as number)}</p>
            </div>
          </div>

          <div className="flex items-end gap-3 border-t border-neutral-800 pt-4">
            <div className="space-y-1">
              <label className="text-xs text-neutral-500">套餐</label>
              <Select value={plan} onChange={(e) => setPlan(e.target.value)} className="w-32">
                <option value="">未选择</option>
                <option value="free">免费</option>
                <option value="pro">Pro</option>
              </Select>
            </div>
            <Button size="sm" onClick={savePlan} disabled={saving}>
              {saving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
              保存
            </Button>
            {message && (
              <span className={`text-xs ${message.includes("失败") ? "text-red-400" : "text-emerald-400"}`}>
                {message}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stripe 订阅 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Stripe 订阅</CardTitle>
        </CardHeader>
        <CardContent>
          {subs.length === 0 ? (
            <p className="text-sm text-neutral-500">暂无订阅记录</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>订阅 ID</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>开始</TableHead>
                  <TableHead>结束</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subs.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-xs text-neutral-400 max-w-[180px] truncate">
                      {s.stripe_subscription_id as string}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[s.status as string] || "secondary"}>
                        {s.status as string}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {s.amount ? formatAmount(s.amount as number, (s.currency as string) || "usd") : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-400">
                      {formatDate(s.current_period_start as number)}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-400">
                      {formatDate(s.current_period_end as number)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 支付宝订单 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">支付宝订单</CardTitle>
        </CardHeader>
        <CardContent>
          {alipay.length === 0 ? (
            <p className="text-sm text-neutral-500">暂无订单记录</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>订单号</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>周期</TableHead>
                  <TableHead>支付时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alipay.map((a, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-xs text-neutral-400 max-w-[180px] truncate">
                      {a.out_trade_no as string}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[a.status as string] || "secondary"}>
                        {a.status as string}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {a.amount ? formatAmount(a.amount as number, "cny") : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-400">
                      {a.interval ? `${a.interval === "year" ? "年" : "月"}付` : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-400">
                      {a.paid_at ? formatDate(a.paid_at as number) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 危险操作 */}
      <Card className="border-red-900/30">
        <CardHeader>
          <CardTitle className="text-base text-red-400">危险操作</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            删除此用户
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
