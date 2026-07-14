"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Search } from "lucide-react";

interface User {
  id: string;
  email: string;
  name: string | null;
  plan: string | null;
  created_at: number;
  sub_status: string | null;
}

const statusVariant: Record<string, "success" | "default" | "secondary" | "outline"> = {
  active: "success",
  trialing: "success",
  past_due: "default",
  canceled: "secondary",
  unpaid: "default",
};

function formatDate(ts: number): string {
  if (!ts) return "—";
  return new Date(ts * 1000).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (q) params.set("q", q);
      if (plan) params.set("plan", plan);
      if (status) params.set("status", status);

      const res = await fetch(`/api/users?${params}`);
      if (!res.ok) throw new Error("加载失败");
      const data = await res.json();
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [page, q, plan, status]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  function handleSearch(val: string) {
    setQ(val);
    setPage(1);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">用户管理</h2>
        <p className="text-sm text-neutral-400 mt-1">
          共 {total} 个用户
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <Input
            placeholder="搜索邮箱或名称…"
            value={q}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={plan} onChange={(e) => { setPlan(e.target.value); setPage(1); }} className="w-28">
          <option value="">全部套餐</option>
          <option value="free">免费</option>
          <option value="pro">Pro</option>
        </Select>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-32">
          <option value="">全部状态</option>
          <option value="active">有效</option>
          <option value="canceled">已取消</option>
          <option value="none">无订阅</option>
        </Select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-500/5 px-4 py-3 text-sm text-red-400">
          {error}
          <button className="ml-2 underline" onClick={fetchUsers}>重试</button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-neutral-500" />
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
          <p className="text-sm">暂无用户</p>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>用户</TableHead>
                  <TableHead>套餐</TableHead>
                  <TableHead>订阅状态</TableHead>
                  <TableHead>注册时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow
                    key={u.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/users/${u.id}`)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-white">{u.email}</p>
                        {u.name && <p className="text-xs text-neutral-500">{u.name}</p>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.plan === "pro" ? "success" : "outline"}>
                        {u.plan || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {u.sub_status ? (
                        <Badge variant={statusVariant[u.sub_status] || "secondary"}>
                          {u.sub_status}
                        </Badge>
                      ) : (
                        <span className="text-xs text-neutral-500">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-neutral-400">
                      {formatDate(u.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                上一页
              </Button>
              <span className="text-sm text-neutral-400">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                下一页
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
