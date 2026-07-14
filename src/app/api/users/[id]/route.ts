import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { getMainDb } from "@/lib/db/main-db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await requireAdminApi();
  if (result.error) return result.error;

  const { id } = await params;
  const db = getMainDb();

  try {
    const user = db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as Record<string, unknown> | undefined;

    if (!user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }

    const subs = db
      .prepare("SELECT * FROM subscriptions WHERE user_id = ? ORDER BY created_at DESC")
      .all(id);

    const alipay = db
      .prepare("SELECT * FROM alipay_orders WHERE user_id = ? ORDER BY paid_at DESC")
      .all(id);

    return NextResponse.json({ user, subscriptions: subs, alipayOrders: alipay });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await requireAdminApi();
  if (result.error) return result.error;

  const { id } = await params;
  const body = await request.json();
  const db = getMainDb();

  try {
    if (body.plan !== undefined) {
      db.prepare("UPDATE users SET plan = ? WHERE id = ?").run(body.plan, id);
    }

    if (body.name !== undefined) {
      db.prepare("UPDATE users SET name = ? WHERE id = ?").run(body.name, id);
    }

    if (body.email !== undefined) {
      db.prepare("UPDATE users SET email = ? WHERE id = ?").run(body.email, id);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await requireAdminApi();
  if (result.error) return result.error;

  const { id } = await params;
  const db = getMainDb();
  try {
    db.prepare("DELETE FROM subscriptions WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM alipay_orders WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM accounts WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
