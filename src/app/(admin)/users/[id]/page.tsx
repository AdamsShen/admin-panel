import { requireAdminAuth } from "@/lib/auth/guard";
import { notFound } from "next/navigation";
import { UserDetailClient } from "./client";
import { getMainDb } from "@/lib/db/main-db";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminAuth();
  const { id } = await params;

  const db = getMainDb();

  const user = db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;

  if (!user) {
    notFound();
  }

  const subs = db
    .prepare("SELECT * FROM subscriptions WHERE user_id = ? ORDER BY created_at DESC")
    .all(id) as Record<string, unknown>[];

  const alipay = db
    .prepare("SELECT * FROM alipay_orders WHERE user_id = ? ORDER BY paid_at DESC")
    .all(id) as Record<string, unknown>[];

  return <UserDetailClient userId={id} user={user} subs={subs} alipay={alipay} />;
}
