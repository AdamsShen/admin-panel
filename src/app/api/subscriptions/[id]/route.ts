import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { getMainDb } from "@/lib/db/main-db";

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
    if (body.status !== undefined) {
      db.prepare("UPDATE subscriptions SET status = ? WHERE stripe_subscription_id = ?").run(
        body.status,
        id,
      );
    }
    if (body.cancel_at_period_end !== undefined) {
      db.prepare(
        "UPDATE subscriptions SET cancel_at_period_end = ? WHERE stripe_subscription_id = ?",
      ).run(body.cancel_at_period_end ? 1 : 0, id);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
